import { describe, expect, it } from 'vitest';

import { applyQuizRewards } from './applyQuizRewards';
import { createInitialGameState } from './createInitialGameState';

describe('applyQuizRewards', () => {
  it('adds rewards and stores quiz progress without mutating the input', () => {
    const state = createInitialGameState();
    state.quiz.reviewQuestionIds = ['old-review', 'learned-now'];

    const updated = applyQuizRewards(state, {
      correctAnswers: 8,
      totalQuestions: 10,
      coinsEarned: 42,
      ticketsEarned: 1,
      finalStreak: 3,
      learnedQuestionIds: ['learned-now'],
      reviewQuestionIds: ['review-now'],
    });

    expect(updated.inventory).toEqual({
      coins: 542,
      trainingTickets: 1,
    });
    expect(updated.quiz).toEqual({
      learnedQuestionIds: ['learned-now'],
      reviewQuestionIds: ['old-review', 'review-now'],
      currentStreak: 3,
    });
    expect(state.inventory.coins).toBe(500);
  });
});
