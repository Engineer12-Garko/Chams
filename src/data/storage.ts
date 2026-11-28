/**
 * The only storage port in the app. `localStorage` can throw (private mode,
 * quota). Callers catch `StorageError` and keep the in-memory snapshot.
 */
export type KeyValueStore = {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
};

export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageError';
  }
}

export function browserStore(): KeyValueStore {
  return {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        throw new StorageError('This browser blocked saved data. You can still look around.');
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        throw new StorageError(
          'There is not enough room to save this demo. You can continue, but a reload will forget it.',
        );
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        throw new StorageError('This browser blocked saved data.');
      }
    },
  };
}

export function memoryStore(seed: Record<string, string> = {}): KeyValueStore {
  const values = new Map(Object.entries(seed));
  return {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => {
      values.set(key, value);
    },
    remove: (key) => {
      values.delete(key);
    },
  };
}
