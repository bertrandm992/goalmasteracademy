import type { GameState } from '../models/GameState';
import type { QuizSummary } from '../quiz/QuizEngine';

export function applyQuizRewards(
  state: GameState,
  summary: QuizSummary,
): GameState {
  return {
    ...state,
    inventory: {
      coins: state.inventory.coins + summary.coinsEarned,
      trainingTickets: state.inventory.trainingTickets + summary.ticketsEarned,
    },
    quiz: {
      learnedQuestionIds: mergeUnique(
        state.quiz.learnedQuestionIds,
        summary.learnedQuestionIds,
      ),
      reviewQuestionIds: mergeUnique(
        state.quiz.reviewQuestionIds.filter(
          (id) => !summary.learnedQuestionIds.includes(id),
        ),
        summary.reviewQuestionIds,
      ),
      currentStreak: summary.finalStreak,
    },
  };
}

function mergeUnique(
  current: readonly string[],
  added: readonly string[],
): string[] {
  return [...new Set([...current, ...added])];
}
