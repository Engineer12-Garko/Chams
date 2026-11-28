import { describe, expect, it, vi } from 'vitest';

import { emptySnapshot, SNAPSHOT_KEY, SnapshotRepository } from './snapshot-repository';
import { browserStore, memoryStore, StorageError } from './storage';

describe('browser storage', () => {
  it('round-trips a value and removes it', () => {
    const store = browserStore();
    store.set('charms-test', 'ok');
    expect(store.get('charms-test')).toBe('ok');
    store.remove('charms-test');
    expect(store.get('charms-test')).toBeNull();
  });

  it('turns a blocked browser into StorageError', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const store = browserStore();
    expect(() => store.get('x')).toThrow(StorageError);
    expect(() => store.set('x', 'y')).toThrow(/not enough room/);
    expect(() => store.remove('x')).toThrow(/blocked saved data/);
    vi.restoreAllMocks();
  });
});

describe('snapshot repository', () => {
  it('drops corrupt JSON and a document that does not match the schema', () => {
    const broken = new SnapshotRepository(memoryStore({ [SNAPSHOT_KEY]: '{' }));
    expect(broken.load()).toEqual(emptySnapshot());
    const wrong = new SnapshotRepository(memoryStore({ [SNAPSHOT_KEY]: '{"accounts":"nope"}' }));
    expect(wrong.load().accounts).toEqual([]);
  });

  it('names the storage error', () => {
    expect(new StorageError('full').name).toBe('StorageError');
  });
});
