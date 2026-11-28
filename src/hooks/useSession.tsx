import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { SnapshotRepository, emptySnapshot } from '../data/snapshot-repository';
import { browserStore, StorageError } from '../data/storage';
import type { CharmsRepository } from '../data/repository';
import { AppError } from '../domain/errors';
import type { Account, AppSnapshot, BuyerProfile, FarmerProfile } from '../domain/types';
import {
  beginPasswordReset,
  beginSignUp,
  confirmCode,
  finishPasswordReset,
  login,
  logout,
} from '../services/auth-service';
import { saveBuyerDetails } from '../services/buyer-service';
import {
  reviewFarmer,
  saveFarmerDetails,
  submitFarmer,
  type FarmerSubmission,
} from '../services/farmer-service';
import type { BuyerDetailsInput, FarmerDetailsInput, SignUpInput } from '../domain/schemas';

type SessionValue = {
  ready: boolean;
  warning: string | null;
  snapshot: AppSnapshot;
  account: Account | null;
  farmer: FarmerProfile | null;
  buyer: BuyerProfile | null;
  signUp: (input: SignUpInput) => Promise<void>;
  confirm: (code: string) => string;
  signIn: (phone: string, password: string) => Promise<string>;
  signOut: () => void;
  startReset: (phone: string) => void;
  completeReset: (password: string) => Promise<string>;
  saveFarmer: (input: FarmerDetailsInput) => void;
  submitDocuments: (submission: FarmerSubmission) => void;
  saveBuyer: (input: BuyerDetailsInput) => void;
  review: (accountId: string, decision: 'verified' | 'rejected', reason: string) => void;
  resetDemo: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Holds the repository snapshot in React state. Services stay pure; this
 * provider is the only place that writes through `CharmsRepository`.
 */
export function SessionProvider({
  children,
  repository,
}: {
  children: ReactNode;
  repository?: CharmsRepository;
}) {
  const repoRef = useRef<CharmsRepository | null>(null);
  repoRef.current ??= repository ?? new SnapshotRepository(browserStore());
  const repo = repoRef.current;

  const [snapshot, setSnapshot] = useState<AppSnapshot>(emptySnapshot);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  useEffect(() => {
    try {
      const loaded = repo.load();
      snapshotRef.current = loaded;
      setSnapshot(loaded);
    } catch (error) {
      setWarning(error instanceof StorageError ? error.message : 'Saved data could not be read.');
    } finally {
      setReady(true);
    }
  }, [repo]);

  const commit = useCallback(
    (next: AppSnapshot) => {
      snapshotRef.current = next;
      setSnapshot(next);
      try {
        repo.save(next);
        setWarning(null);
      } catch (error) {
        setWarning(
          error instanceof StorageError ? error.message : 'Could not save on this browser.',
        );
      }
    },
    [repo],
  );

  const value = useMemo<SessionValue>(() => {
    const session = snapshot.session;
    const account = session
      ? (snapshot.accounts.find((item) => item.id === session.accountId) ?? null)
      : null;
    const farmer = account
      ? (snapshot.farmers.find((item) => item.accountId === account.id) ?? null)
      : null;
    const buyer = account
      ? (snapshot.buyers.find((item) => item.accountId === account.id) ?? null)
      : null;

    return {
      ready,
      warning,
      snapshot,
      account,
      farmer,
      buyer,
      async signUp(input) {
        commit(await beginSignUp(snapshotRef.current, input));
      },
      confirm(code) {
        const result = confirmCode(snapshotRef.current, code);
        commit(result.snapshot);
        return result.path;
      },
      async signIn(phone, password) {
        const result = await login(snapshotRef.current, phone, password);
        commit(result.snapshot);
        return result.path;
      },
      signOut() {
        commit(logout(snapshotRef.current));
      },
      startReset(phone) {
        commit(beginPasswordReset(snapshotRef.current, phone));
      },
      async completeReset(password) {
        const result = await finishPasswordReset(snapshotRef.current, password);
        commit(result.snapshot);
        return result.path;
      },
      saveFarmer(input) {
        commit(saveFarmerDetails(snapshotRef.current, input));
      },
      submitDocuments(submission) {
        commit(submitFarmer(snapshotRef.current, submission));
      },
      saveBuyer(input) {
        commit(saveBuyerDetails(snapshotRef.current, input));
      },
      review(accountId, decision, reason) {
        commit(reviewFarmer(snapshotRef.current, accountId, decision, reason));
      },
      resetDemo() {
        try {
          repo.reset();
        } catch (error) {
          // Leave the in-memory snapshot alone. Clearing it while storage still
          // holds the old document would make the next reload look like a failed wipe.
          setWarning(error instanceof StorageError ? error.message : 'Could not reset saved data.');
          return;
        }
        const blank = emptySnapshot();
        snapshotRef.current = blank;
        setSnapshot(blank);
        setWarning(null);
      },
    };
  }, [commit, ready, repo, snapshot, warning]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new AppError('Session is only available inside the app.');
  }
  return value;
}
