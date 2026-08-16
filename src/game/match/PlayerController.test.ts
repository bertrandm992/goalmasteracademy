import { describe, expect, it } from 'vitest';

import matchConfig from '../../data/matchConfig.json';
import { createInitialGameState } from '../../domain/services/createInitialGameState';
import { MatchEngine } from './MatchEngine';
import { PlayerController } from './PlayerController';

describe('PlayerController', () => {
  it('moves faster while sprinting', () => {
    const normalEngine = new MatchEngine(createInitialGameState());
    const sprintEngine = new MatchEngine(createInitialGameState());
    const playerId = normalEngine.getState().players[0]!.id;
    const normalStart = normalEngine.getState().players[0]!.x;
    const sprintStart = sprintEngine.getState().players[0]!.x;
    const controller = new PlayerController();

    controller.update(normalEngine, playerId, { x: 1, y: 0 }, false, 100);
    controller.update(sprintEngine, playerId, { x: 1, y: 0 }, true, 100);

    const normalDistance = normalEngine.getState().players[0]!.x - normalStart;
    const sprintDistance = sprintEngine.getState().players[0]!.x - sprintStart;
    expect(normalDistance).toBeCloseTo(matchConfig.playerSpeed / 10);
    expect(sprintDistance).toBeCloseTo(
      (matchConfig.playerSpeed * matchConfig.sprintMultiplier) / 10,
    );
    expect(sprintDistance).toBeGreaterThan(normalDistance);
  });
});
