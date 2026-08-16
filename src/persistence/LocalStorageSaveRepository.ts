import type { GameState } from '../domain/models/GameState';
import { isGameState } from './gameStateValidation';
import type { KeyValueStorage, SaveRepository } from './SaveRepository';

export const GAME_STATE_STORAGE_KEY = 'goal-master-academy.save';

export class InvalidSaveDataError extends Error {
  public constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'InvalidSaveDataError';
  }
}

export class LocalStorageSaveRepository implements SaveRepository {
  public constructor(
    private readonly storage: KeyValueStorage,
    private readonly storageKey = GAME_STATE_STORAGE_KEY,
  ) {}

  public load(): GameState | null {
    const serializedState = this.storage.getItem(this.storageKey);

    if (serializedState === null) {
      return null;
    }

    let parsedState: unknown;

    try {
      parsedState = JSON.parse(serializedState) as unknown;
    } catch (error) {
      throw new InvalidSaveDataError('The saved game is not valid JSON.', {
        cause: error,
      });
    }

    if (!isGameState(parsedState)) {
      throw new InvalidSaveDataError(
        'The saved game has an invalid or unsupported schema.',
      );
    }

    return parsedState;
  }

  public save(state: GameState): void {
    this.storage.setItem(this.storageKey, JSON.stringify(state));
  }

  public clear(): void {
    this.storage.removeItem(this.storageKey);
  }
}
