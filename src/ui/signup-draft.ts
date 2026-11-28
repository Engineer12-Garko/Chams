import type { Role } from '../domain/types';

export type SignUpDraft = {
  role: Role;
  phone: string;
  password: string;
  confirm: string;
  acceptedTerms: boolean;
};

/**
 * Kept in module memory so a trip to Terms does not drop the form, and so the
 * password is not written to sessionStorage. A refresh clears it on purpose.
 */
let draft: SignUpDraft | null = null;

export const signupDraft = {
  read(): SignUpDraft | null {
    return draft;
  },
  write(value: SignUpDraft): void {
    draft = value;
  },
  clear(): void {
    draft = null;
  },
};
