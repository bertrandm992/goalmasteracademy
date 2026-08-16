import { describe, expect, it } from 'vitest';

import { GAME_STATE_SCHEMA_VERSION } from '../models/GameState';
import { createInitialGameState } from './createInitialGameState';

describe('createInitialGameState', () => {
  it('creates the versioned Build 1 default state', () => {
    const state = createInitialGameState();

    expect(state.schemaVersion).toBe(GAME_STATE_SCHEMA_VERSION);
    expect(state.team.startingPlayerIds).toHaveLength(11);
    expect(state.team.substitutePlayerIds).toHaveLength(5);
    expect(state.inventory).toEqual({ coins: 500, trainingTickets: 0 });
  });

  it('returns fresh mutable collections for every new game', () => {
    const firstState = createInitialGameState();
    const secondState = createInitialGameState();

    firstState.team.startingPlayerIds.pop();
    firstState.quiz.reviewQuestionIds.push('question-id');

    expect(secondState.team.startingPlayerIds).toHaveLength(11);
    expect(secondState.quiz.reviewQuestionIds).toEqual([]);
  });
});
