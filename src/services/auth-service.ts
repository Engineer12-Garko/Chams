import { createId, createSalt, digestPassword } from '../domain/password';
import { AppError } from '../domain/errors';
import { codeSchema, loginSchema, signUpSchema, type SignUpInput } from '../domain/schemas';
import type { Account, AppSnapshot, Role } from '../domain/types';

export type AuthResult = {
  snapshot: AppSnapshot;
  path: string;
};

function findAccount(snapshot: AppSnapshot, phone: string): Account | undefined {
  return snapshot.accounts.find((account) => account.phone === phone);
}

function homeFor(snapshot: AppSnapshot, account: Account): string {
  if (account.role === 'buyer') {
    const buyer = snapshot.buyers.some((profile) => profile.accountId === account.id);
    return buyer ? '/buyer/home' : '/buyer/details';
  }
  const farmer = snapshot.farmers.find((profile) => profile.accountId === account.id);
  if (!farmer || farmer.status === 'details') return '/farmer/details';
  if (farmer.status === 'documents' || farmer.status === 'rejected') return '/farmer/documents';
  return '/farmer/home';
}

/**
 * Account flows. Each function returns the next snapshot; the session provider
 * is the only writer. Nothing here touches the DOM or storage.
 */
export async function beginSignUp(snapshot: AppSnapshot, input: SignUpInput): Promise<AppSnapshot> {
  const parsed = signUpSchema.parse(input);
  if (findAccount(snapshot, parsed.phone)) {
    throw new AppError('That phone number already has an account. Log in instead.', 'phone');
  }
  const salt = createSalt();
  return {
    ...snapshot,
    pending: {
      intent: 'signup',
      role: parsed.role,
      phone: parsed.phone,
      salt,
      passwordDigest: await digestPassword(parsed.password, salt),
      confirmed: false,
    },
  };
}

export function beginPasswordReset(snapshot: AppSnapshot, phoneInput: string): AppSnapshot {
  const phone = loginSchema.shape.phone.parse(phoneInput);
  const account = findAccount(snapshot, phone);
  if (!account) {
    throw new AppError('No account uses that phone number yet.', 'phone');
  }
  return {
    ...snapshot,
    pending: {
      intent: 'reset',
      role: account.role,
      phone: account.phone,
      salt: account.salt,
      passwordDigest: account.passwordDigest,
      confirmed: false,
    },
  };
}

export function confirmCode(snapshot: AppSnapshot, code: string): AuthResult {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) {
    throw new AppError('Enter the 6 digit code.', 'code');
  }
  const pending = snapshot.pending;
  if (!pending) {
    throw new AppError('Start again from create account or forgot password.', 'code');
  }
  if (pending.intent === 'reset') {
    return {
      snapshot: { ...snapshot, pending: { ...pending, confirmed: true } },
      path: '/reset-password',
    };
  }
  const account: Account = {
    id: createId(),
    role: pending.role,
    phone: pending.phone,
    salt: pending.salt,
    passwordDigest: pending.passwordDigest,
    createdAt: new Date().toISOString(),
  };
  const next: AppSnapshot = {
    ...snapshot,
    accounts: [...snapshot.accounts, account],
    pending: null,
    session: { accountId: account.id, role: account.role },
  };
  return {
    snapshot: next,
    path: pending.role === 'farmer' ? '/farmer/details' : '/buyer/details',
  };
}

export async function finishPasswordReset(
  snapshot: AppSnapshot,
  password: string,
): Promise<AuthResult> {
  const pending = snapshot.pending;
  if (pending?.intent !== 'reset' || !pending.confirmed) {
    throw new AppError('Verify the code before choosing a new password.');
  }
  const account = findAccount(snapshot, pending.phone);
  if (!account) {
    throw new AppError('That account is no longer on this browser.');
  }
  const salt = createSalt();
  const passwordDigest = await digestPassword(password, salt);
  const updated: Account = { ...account, salt, passwordDigest };
  const next: AppSnapshot = {
    ...snapshot,
    accounts: snapshot.accounts.map((item) => (item.id === account.id ? updated : item)),
    pending: null,
    session: { accountId: account.id, role: account.role },
  };
  return { snapshot: next, path: homeFor(next, updated) };
}

export async function login(
  snapshot: AppSnapshot,
  phoneInput: string,
  password: string,
): Promise<AuthResult> {
  const parsed = loginSchema.parse({ phone: phoneInput, password });
  const existing = findAccount(snapshot, parsed.phone);
  if (!existing) {
    const salt = createSalt();
    const account: Account = {
      id: createId(),
      role: 'farmer',
      phone: parsed.phone,
      salt,
      passwordDigest: await digestPassword(parsed.password, salt),
      createdAt: new Date().toISOString(),
    };
    const next: AppSnapshot = {
      ...snapshot,
      accounts: [...snapshot.accounts, account],
      session: { accountId: account.id, role: 'farmer' },
      pending: null,
    };
    return { snapshot: next, path: '/farmer/details' };
  }
  const digest = await digestPassword(parsed.password, existing.salt);
  if (digest !== existing.passwordDigest) {
    throw new AppError('That password does not match this phone number.', 'password');
  }
  const next: AppSnapshot = {
    ...snapshot,
    session: { accountId: existing.id, role: existing.role },
    pending: null,
  };
  return { snapshot: next, path: homeFor(next, existing) };
}

export function logout(snapshot: AppSnapshot): AppSnapshot {
  return { ...snapshot, session: null, pending: null };
}

export function requireRole(snapshot: AppSnapshot, role: Role): Account {
  if (snapshot.session?.role !== role) {
    throw new AppError('Log in to continue.');
  }
  const account = snapshot.accounts.find((item) => item.id === snapshot.session?.accountId);
  if (!account) throw new AppError('Log in to continue.');
  return account;
}
