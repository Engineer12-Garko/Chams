import type { AppSnapshot } from '../domain/types';

/**
 * Persistence for the demo. A future API client can implement this same
 * interface; screens and services should not grow a second data path.
 */
export type CharmsRepository = {
  load(): AppSnapshot;
  save(snapshot: AppSnapshot): void;
  reset(): void;
};
