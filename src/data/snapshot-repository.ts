import { snapshotSchema } from '../domain/schemas';
import type { AppSnapshot } from '../domain/types';
import type { CharmsRepository } from './repository';
import type { KeyValueStore } from './storage';

/** Bump the suffix if the document shape changes in a way old browsers cannot read. */
export const SNAPSHOT_KEY = 'charms.v1';

export function emptySnapshot(): AppSnapshot {
  return { accounts: [], farmers: [], buyers: [], session: null, pending: null };
}

/**
 * One JSON document. Corrupt or tampered payloads are dropped rather than thrown,
 * so a bad write cannot trap the visitor on a blank screen.
 */
export class SnapshotRepository implements CharmsRepository {
  constructor(private readonly store: KeyValueStore) {}

  load(): AppSnapshot {
    const raw = this.store.get(SNAPSHOT_KEY);
    if (!raw) return emptySnapshot();
    try {
      const parsed: unknown = JSON.parse(raw);
      const result = snapshotSchema.safeParse(parsed);
      return result.success ? result.data : emptySnapshot();
    } catch {
      return emptySnapshot();
    }
  }

  save(snapshot: AppSnapshot): void {
    this.store.set(SNAPSHOT_KEY, JSON.stringify(snapshot));
  }

  reset(): void {
    this.store.remove(SNAPSHOT_KEY);
  }
}
