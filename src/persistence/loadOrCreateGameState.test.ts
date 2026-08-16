import { describe, expect, it, vi } from 'vitest';

import { createInitialGameState } from '../domain/services/createInitialGameState';
import type { SaveRepository } from './SaveRepository';
import { loadOrCreateGameState } from './loadOrCreateGameState';

describe('loadOrCreateGameState', () => {
  it('creates and immediately persists the initial state when no save exists', () => {
    const repository: SaveRepository = {
      load: vi.fn(() => null),
      save: vi.fn(),
      clear: vi.fn(),
    };

    const state = loadOrCreateGameState(repository);

    expect(state.schemaVersion).toBe(1);
    expect(repository.save).toHaveBeenCalledOnce();
    expect(repository.save).toHaveBeenCalledWith(state);
  });

  it('uses an existing save without replacing it', () => {
    const savedState = createInitialGameState();
    savedState.inventory.trainingTickets = 2;
    const repository: SaveRepository = {
      load: vi.fn(() => savedState),
      save: vi.fn(),
      clear: vi.fn(),
    };

    const state = loadOrCreateGameState(repository);

    expect(state).toBe(savedState);
    expect(repository.save).not.toHaveBeenCalled();
  });
});
