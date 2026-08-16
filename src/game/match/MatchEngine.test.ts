import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../../domain/services/createInitialGameState';
import {
  BALL_RECOVERY_DISTANCE,
  BALL_STEAL_DISTANCE,
  MatchEngine,
  MATCH_FIELD,
} from './MatchEngine';

describe('MatchEngine', () => {
  it('creates two complete teams and a valid free ball', () => {
    const state = new MatchEngine(createInitialGameState()).getState();

    expect(state.players).toHaveLength(22);
    expect(state.players.filter(({ team }) => team === 'home')).toHaveLength(
      11,
    );
    expect(state.players.filter(({ team }) => team === 'away')).toHaveLength(
      11,
    );
    expect(state.ball).toEqual({
      x: MATCH_FIELD.x + MATCH_FIELD.width / 2,
      y: MATCH_FIELD.y + MATCH_FIELD.height / 2,
      ownerId: null,
      velocityX: 0,
      velocityY: 0,
    });
    expect(state.score).toEqual({ home: 0, away: 0 });
    expect(state.status).toBe('playing');
    expect(state.goalEvents).toEqual([]);
  });

  it('lets a nearby player recover and carry the ball', () => {
    const engine = new MatchEngine(createInitialGameState());
    const state = engine.getState();
    const nearest = [...state.players].sort(
      (left, right) =>
        Math.hypot(left.x - state.ball.x, left.y - state.ball.y) -
        Math.hypot(right.x - state.ball.x, right.y - state.ball.y),
    )[0];

    expect(nearest).toBeDefined();
    expect(engine.tryClaimBall(nearest!.id, BALL_RECOVERY_DISTANCE * 2)).toBe(
      true,
    );
    expect(state.ball.ownerId).toBe(nearest!.id);
    expect(state.ball.x).toBe(nearest!.x);
    expect(state.ball.y).toBe(nearest!.y);
  });

  it('protects a new possession before allowing a close opponent to steal', () => {
    const engine = new MatchEngine(createInitialGameState());
    const state = engine.getState();
    const home = state.players.find(({ team }) => team === 'home')!;
    const away = state.players.find(({ team }) => team === 'away')!;
    engine.releaseBall(home.x, home.y);
    away.x = home.x;
    away.y = home.y;

    expect(engine.tryClaimBall(home.id)).toBe(true);
    expect(engine.tryClaimBall(away.id)).toBe(false);
    expect(state.ball.ownerId).toBe(home.id);

    engine.update(600);
    expect(engine.tryClaimBall(away.id, BALL_STEAL_DISTANCE)).toBe(true);
    expect(state.ball.ownerId).toBe(away.id);
  });

  it('keeps a finite and complete state during a smoke run', () => {
    const engine = new MatchEngine(createInitialGameState());

    for (let index = 0; index < 1_000; index += 1) {
      const state = engine.getState();
      expect(Number.isFinite(state.ball.x)).toBe(true);
      expect(Number.isFinite(state.ball.y)).toBe(true);
      expect(state.players).toHaveLength(22);
    }
  });

  it('moves a player while keeping it inside the pitch', () => {
    const engine = new MatchEngine(createInitialGameState());
    const player = engine.getState().players[0]!;

    engine.movePlayer(player.id, -10_000, 10_000);

    expect(player.x).toBe(MATCH_FIELD.x + 20);
    expect(player.y).toBe(MATCH_FIELD.y + MATCH_FIELD.height - 20);
  });

  it('passes, shoots and increments the score when the ball enters a goal', () => {
    const engine = new MatchEngine(createInitialGameState());
    const state = engine.getState();
    const player = state.players.find(({ team }) => team === 'home')!;
    engine.releaseBall(player.x, player.y);
    expect(engine.tryClaimBall(player.id)).toBe(true);
    expect(engine.pass(player.id, 1, 0)).toBe(true);
    expect(state.ball.velocityX).toBeGreaterThan(0);

    engine.releaseBall(
      MATCH_FIELD.x + MATCH_FIELD.width - 2,
      MATCH_FIELD.y + MATCH_FIELD.height / 2,
    );
    expect(engine.tryClaimBall(player.id, 2_000)).toBe(true);
    state.ball.x = MATCH_FIELD.x + MATCH_FIELD.width - 2;
    state.ball.y = MATCH_FIELD.y + MATCH_FIELD.height / 2;
    expect(engine.shoot(player.id, 1, 0)).toBe(true);
    engine.update(100);

    expect(state.score.home).toBe(1);
    expect(state.goalEvents).toHaveLength(1);
    expect(state.goalEvents[0]).toMatchObject({
      team: 'home',
      playerId: player.id,
    });
  });

  it('finishes when the configurable match clock reaches zero', () => {
    const engine = new MatchEngine(createInitialGameState());
    engine.update(engine.getState().remainingMs);
    expect(engine.getState().remainingMs).toBe(0);
    expect(engine.getState().status).toBe('finished');
  });

  it('decreases fatigue without going below zero', () => {
    const engine = new MatchEngine(createInitialGameState());
    const player = engine.getState().players[0]!;
    engine.consumeFatigue(player.id, 7.5);
    expect(player.fatigue).toBe(92.5);
    engine.consumeFatigue(player.id, 200);
    expect(player.fatigue).toBe(0);
  });
});
