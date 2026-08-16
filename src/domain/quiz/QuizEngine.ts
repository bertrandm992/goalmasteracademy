import rewards from '../../data/rewards.json';
import type { QuizQuestion } from './QuizQuestion';

export type QuizStatus = 'answering' | 'feedback' | 'complete';

export interface QuizFeedback {
  chosenChoice: number;
  correctChoice: number;
  correct: boolean;
  explanation: string;
  coinsEarned: number;
  ticketEarned: boolean;
}

export interface QuizSummary {
  correctAnswers: number;
  totalQuestions: number;
  coinsEarned: number;
  ticketsEarned: number;
  finalStreak: number;
  learnedQuestionIds: string[];
  reviewQuestionIds: string[];
}

export class QuizEngine {
  private index = 0;
  private status: QuizStatus = 'answering';
  private feedback: QuizFeedback | null = null;
  private correctAnswers = 0;
  private coinsEarned = 0;
  private ticketsEarned = 0;
  private streak: number;
  private readonly learnedQuestionIds = new Set<string>();
  private readonly reviewQuestionIds = new Set<string>();

  public constructor(
    private readonly questions: readonly QuizQuestion[],
    initialStreak = 0,
  ) {
    if (questions.length !== 10) {
      throw new Error('A Build 1 quiz must contain exactly 10 questions.');
    }
    this.streak = initialStreak;
  }

  public getStatus(): QuizStatus {
    return this.status;
  }

  public getQuestionIndex(): number {
    return this.index;
  }

  public getCurrentQuestion(): QuizQuestion | null {
    return this.questions[this.index] ?? null;
  }

  public getFeedback(): QuizFeedback | null {
    return this.feedback;
  }

  public getStreak(): number {
    return this.streak;
  }

  public answer(choiceIndex: number): QuizFeedback {
    if (this.status !== 'answering') {
      throw new Error('The current question is not accepting an answer.');
    }
    const question = this.getCurrentQuestion();
    if (
      !question ||
      choiceIndex < 0 ||
      choiceIndex >= question.choices.length
    ) {
      throw new Error('Invalid quiz answer.');
    }

    const correct = choiceIndex === question.correctChoice;
    let coinsEarned = 0;
    let ticketEarned = false;
    if (correct) {
      coinsEarned = rewards.quizCoins[question.difficulty];
      this.coinsEarned += coinsEarned;
      this.correctAnswers += 1;
      this.streak += 1;
      this.learnedQuestionIds.add(question.id);
      this.reviewQuestionIds.delete(question.id);
      if (this.streak >= rewards.correctAnswerStreakForTicket) {
        this.ticketsEarned += 1;
        ticketEarned = true;
        this.streak = 0;
      }
    } else {
      this.streak = 0;
      this.reviewQuestionIds.add(question.id);
    }

    this.feedback = {
      chosenChoice: choiceIndex,
      correctChoice: question.correctChoice,
      correct,
      explanation: question.explanation,
      coinsEarned,
      ticketEarned,
    };
    this.status = 'feedback';
    return this.feedback;
  }

  public acknowledgeFeedback(): void {
    if (this.status !== 'feedback') {
      throw new Error('There is no feedback to acknowledge.');
    }
    this.feedback = null;
    this.index += 1;
    this.status =
      this.index >= this.questions.length ? 'complete' : 'answering';
  }

  public getSummary(): QuizSummary {
    return {
      correctAnswers: this.correctAnswers,
      totalQuestions: this.questions.length,
      coinsEarned: this.coinsEarned,
      ticketsEarned: this.ticketsEarned,
      finalStreak: this.streak,
      learnedQuestionIds: [...this.learnedQuestionIds],
      reviewQuestionIds: [...this.reviewQuestionIds],
    };
  }
}
