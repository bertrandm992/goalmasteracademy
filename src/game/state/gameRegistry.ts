import type Phaser from 'phaser';

import type { GameState } from '../../domain/models/GameState';
import { isGameState } from '../../persistence/gameStateValidation';
import type { SaveRepository } from '../../persistence/SaveRepository';

export const GAME_REGISTRY_KEYS = Object.freeze({
  gameState: 'gameState',
  saveRepository: 'saveRepository',
});

export function getGameState(scene: Phaser.Scene): GameState {
  const state: unknown = scene.registry.get(GAME_REGISTRY_KEYS.gameState);

  if (!isGameState(state)) {
    throw new Error(
      'A valid GameState must be registered before scenes start.',
    );
  }

  return state;
}

export function getSaveRepository(scene: Phaser.Scene): SaveRepository {
  const repository: unknown = scene.registry.get(
    GAME_REGISTRY_KEYS.saveRepository,
  );

  if (!isSaveRepository(repository)) {
    throw new Error(
      'A valid SaveRepository must be registered before scenes start.',
    );
  }

  return repository;
}

export function setGameState(scene: Phaser.Scene, state: GameState): void {
  scene.registry.set(GAME_REGISTRY_KEYS.gameState, state);
}

export function registerGameServices(
  game: Phaser.Game,
  gameState: GameState,
  saveRepository: SaveRepository,
): void {
  game.registry.set(GAME_REGISTRY_KEYS.gameState, gameState);
  game.registry.set(GAME_REGISTRY_KEYS.saveRepository, saveRepository);
}

function isSaveRepository(value: unknown): value is SaveRepository {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<SaveRepository>;
  return (
    typeof candidate.load === 'function' &&
    typeof candidate.save === 'function' &&
    typeof candidate.clear === 'function'
  );
}
