import { describe, expect, it } from 'vitest';

import { JsonQuestionRepository } from './QuestionRepository';
import { QuizEngine } from './QuizEngine';

function createEngine(initialStreak = 0): QuizEngine {
  const questions = new JsonQuestionRepository().findChallenge(
    'mathématiques',
    'CM2',
    10,
  );
  return new QuizEngine(questions, initialStreak);
}

describe('QuizEngine', () => {
  it('awards the 2/5/15 coin scale across ten correct answers', () => {
    const engine = createEngine();
    let expectedCoins = 0;

    for (let index = 0; index < 10; index += 1) {
      const question = engine.getCurrentQuestion()!;
      const feedback = engine.answer(question.correctChoice);
      expectedCoins += feedback.coinsEarned;
      engine.acknowledgeFeedback();
    }

    expect(engine.getStatus()).toBe('complete');
    expect(engine.getSummary()).toMatchObject({
      correctAnswers: 10,
      totalQuestions: 10,
      coinsEarned: expectedCoins,
      ticketsEarned: 2,
    });
  });

  it('returns the correct answer and explanation after an error', () => {
    const engine = createEngine(4);
    const question = engine.getCurrentQuestion()!;
    const wrongChoice = (question.correctChoice + 1) % 4;
    const feedback = engine.answer(wrongChoice);

    expect(feedback).toMatchObject({
      correct: false,
      correctChoice: question.correctChoice,
      coinsEarned: 0,
      ticketEarned: false,
    });
    expect(feedback.explanation.length).toBeGreaterThan(0);
    expect(engine.getStreak()).toBe(0);
    expect(engine.getSummary().reviewQuestionIds).toContain(question.id);
  });

  it('awards a ticket at five consecutive correct answers', () => {
    const engine = createEngine(4);
    const question = engine.getCurrentQuestion()!;
    const feedback = engine.answer(question.correctChoice);

    expect(feedback.ticketEarned).toBe(true);
    expect(engine.getSummary().ticketsEarned).toBe(1);
    expect(engine.getStreak()).toBe(0);
  });
});
