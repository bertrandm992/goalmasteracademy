import type { GameState } from '../domain/models/GameState';
import { createInitialGameState } from '../domain/services/createInitialGameState';
import type { SaveRepository } from './SaveRepository';

export function loadOrCreateGameState(repository: SaveRepository): GameState {
  const savedState = repository.load();

  if (savedState !== null) {
    return savedState;
  }

  const initialState = createInitialGameState();
  repository.save(initialState);

  return initialState;
}
