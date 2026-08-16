import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../../domain/services/createInitialGameState';
import { MatchEngine, MATCH_FIELD } from './MatchEngine';
import { TeamController } from './TeamController';

describe('TeamController', () => {
  it('keeps formation players finite across 100 deterministic simulations', () => {
    for (let simulation = 0; simulation < 100; simulation += 1) {
      const engine = new MatchEngine(createInitialGameState());
      const controller = new TeamController();
      const controlledId = engine
        .getState()
        .players.find(({ team, role }) => team === 'home' && role !== 'G')!.id;

      for (let step = 0; step < 300; step += 1) {
        controller.update(engine, controlledId, 16);
        engine.update(16);
      }

      const state = engine.getState();
      expect(state.players).toHaveLength(22);
      expect(
        state.players.every(
          ({ x, y }) =>
            Number.isFinite(x) &&
            Number.isFinite(y) &&
            x >= MATCH_FIELD.x &&
            x <= MATCH_FIELD.x + MATCH_FIELD.width &&
            y >= MATCH_FIELD.y &&
            y <= MATCH_FIELD.y + MATCH_FIELD.height,
        ),
      ).toBe(true);
      expect(Number.isFinite(state.ball.x)).toBe(true);
      expect(Number.isFinite(state.ball.y)).toBe(true);
    }
  });

  it('moves the automatic goalkeeper toward the ball while protecting its goal', () => {
    const engine = new MatchEngine(createInitialGameState());
    const controller = new TeamController();
    const goalkeeper = engine
      .getState()
      .players.find(({ team, role }) => team === 'away' && role === 'G')!;
    const initialY = goalkeeper.y;
    engine.releaseBall(MATCH_FIELD.x + MATCH_FIELD.width - 80, initialY + 80);

    controller.update(engine, 'gma-10', 500);

    expect(goalkeeper.y).toBeGreaterThan(initialY);
    expect(goalkeeper.x).toBe(goalkeeper.anchorX);
  });
});
