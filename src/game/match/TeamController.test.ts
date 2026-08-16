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

  it('makes an AI ball carrier shoot when it reaches scoring range', () => {
    const engine = new MatchEngine(createInitialGameState());
    const controller = new TeamController();
    const attacker = engine
      .getState()
      .players.find(({ team, role }) => team === 'away' && role !== 'G')!;
    attacker.x = MATCH_FIELD.x + 220;
    attacker.y = MATCH_FIELD.y + MATCH_FIELD.height / 2;
    engine.releaseBall(attacker.x, attacker.y);
    expect(engine.tryClaimBall(attacker.id)).toBe(true);

    controller.update(engine, '__no_controlled_player__', 16);

    expect(engine.getState().ball.ownerId).toBeNull();
    expect(engine.getState().ball.velocityX).toBeLessThan(0);
  });

  it('makes a goalkeeper release the ball instead of holding it forever', () => {
    const engine = new MatchEngine(createInitialGameState());
    const controller = new TeamController();
    const goalkeeper = engine
      .getState()
      .players.find(({ team, role }) => team === 'home' && role === 'G')!;
    engine.releaseBall(goalkeeper.x, goalkeeper.y);
    expect(engine.tryClaimBall(goalkeeper.id)).toBe(true);

    controller.update(engine, '__no_controlled_player__', 16);

    expect(engine.getState().ball.ownerId).toBeNull();
    expect(engine.getState().ball.velocityX).toBeGreaterThan(0);
  });

  it('finishes several natural matches with an idle player and coherent goals', () => {
    for (const deltaMs of [14, 16, 17, 20, 25]) {
      const engine = new MatchEngine(createInitialGameState());
      const controller = new TeamController();
      const controlledId = engine
        .getState()
        .players.filter(({ team }) => team === 'home')
        .sort(
          (left, right) =>
            Math.hypot(
              left.x - engine.getState().ball.x,
              left.y - engine.getState().ball.y,
            ) -
            Math.hypot(
              right.x - engine.getState().ball.x,
              right.y - engine.getState().ball.y,
            ),
        )[0]!.id;

      while (engine.getState().status === 'playing') {
        engine.tryClaimBall(controlledId);
        controller.update(engine, controlledId, deltaMs);
        engine.update(deltaMs);
      }

      const state = engine.getState();
      expect(
        state.score.home + state.score.away,
        `natural idle-player match with ${deltaMs} ms steps`,
      ).toBeGreaterThan(0);
      expect(state.score.home + state.score.away).toBeLessThanOrEqual(10);
      expect(state.goalEvents).toHaveLength(
        state.score.home + state.score.away,
      );
      expect(state.goalEvents.every(({ playerId }) => playerId !== null)).toBe(
        true,
      );
    }
  });
});
