import matchConfig from '../../data/matchConfig.json';
import { normalizeMoveVector, type MoveVector } from '../input/InputActionMap';
import type { MatchEngine } from './MatchEngine';

export class PlayerController {
  public update(
    engine: MatchEngine,
    playerId: string,
    move: MoveVector,
    sprint: boolean,
    deltaMs: number,
  ): void {
    const direction = normalizeMoveVector(move);
    const speed =
      matchConfig.playerSpeed * (sprint ? matchConfig.sprintMultiplier : 1);
    engine.movePlayer(
      playerId,
      direction.x * speed * (deltaMs / 1_000),
      direction.y * speed * (deltaMs / 1_000),
    );
  }
}
