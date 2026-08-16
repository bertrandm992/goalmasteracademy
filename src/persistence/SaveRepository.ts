import type { GameState } from '../domain/models/GameState';

export interface SaveRepository {
  load(): GameState | null;
  save(state: GameState): void;
  clear(): void;
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
