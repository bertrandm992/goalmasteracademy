import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../domain/services/createInitialGameState';
import {
  GAME_STATE_STORAGE_KEY,
  InvalidSaveDataError,
  LocalStorageSaveRepository,
} from './LocalStorageSaveRepository';
import type { KeyValueStorage } from './SaveRepository';

class MemoryStorage implements KeyValueStorage {
  public readonly values = new Map<string, string>();

  public getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  public removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe('LocalStorageSaveRepository', () => {
  it('returns null when no saved game exists', () => {
    const repository = new LocalStorageSaveRepository(new MemoryStorage());

    expect(repository.load()).toBeNull();
  });

  it('saves and loads a complete versioned state', () => {
    const storage = new MemoryStorage();
    const repository = new LocalStorageSaveRepository(storage);
    const state = createInitialGameState();
    state.inventory.coins = 725;

    repository.save(state);

    expect(repository.load()).toEqual(state);
    expect(
      JSON.parse(storage.values.get(GAME_STATE_STORAGE_KEY) ?? '{}'),
    ).toMatchObject({
      schemaVersion: 1,
      inventory: { coins: 725 },
    });
  });

  it('clears the saved game', () => {
    const repository = new LocalStorageSaveRepository(new MemoryStorage());
    repository.save(createInitialGameState());

    repository.clear();

    expect(repository.load()).toBeNull();
  });

  it('rejects malformed JSON', () => {
    const storage = new MemoryStorage();
    storage.values.set(GAME_STATE_STORAGE_KEY, '{not-json');
    const repository = new LocalStorageSaveRepository(storage);

    expect(() => repository.load()).toThrow(InvalidSaveDataError);
  });

  it('rejects an unsupported schema version', () => {
    const storage = new MemoryStorage();
    const state = { ...createInitialGameState(), schemaVersion: 99 };
    storage.values.set(GAME_STATE_STORAGE_KEY, JSON.stringify(state));
    const repository = new LocalStorageSaveRepository(storage);

    expect(() => repository.load()).toThrow(
      'The saved game has an invalid or unsupported schema.',
    );
  });
});
