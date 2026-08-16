import Phaser from 'phaser';

import { JsonQuestionRepository } from '../../domain/quiz/QuestionRepository';
import { QuizEngine, type QuizFeedback } from '../../domain/quiz/QuizEngine';
import type { QuizQuestion } from '../../domain/quiz/QuizQuestion';
import { createTextButton } from '../../ui/components/createTextButton';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { getGameState } from '../state/gameRegistry';
import {
  markCurrentScene,
  markQuizComplete,
  markQuizState,
} from './sceneMarker';

const ANSWER_Y = [250, 328, 406, 484] as const;

export class QuizScene extends Phaser.Scene {
  private engine!: QuizEngine;

  public constructor() {
    super('Quiz');
  }

  public create(): void {
    markCurrentScene('Quiz');
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    const questions = new JsonQuestionRepository().findChallenge(
      'mathématiques',
      getGameState(this).profile.schoolLevel,
      10,
    );
    this.engine = new QuizEngine(
      questions,
      getGameState(this).quiz.currentStreak,
    );
    this.renderCurrentState();
  }

  private renderCurrentState(): void {
    this.children.removeAll(true);
    this.add.rectangle(640, 360, 1280, 720, UI_COLORS.backgroundSecondary);

    if (this.engine.getStatus() === 'complete') {
      this.renderCompletion();
      return;
    }

    const question = this.engine.getCurrentQuestion();
    if (!question) return;
    const feedback = this.engine.getFeedback();
    markQuizState(
      this.engine.getQuestionIndex(),
      this.engine.getStatus(),
      this.engine.getStreak(),
      question.correctChoice,
    );
    this.renderHeader(question);
    this.renderAnswers(question, feedback);
    if (feedback) this.renderFeedback(feedback);
  }

  private renderHeader(question: QuizQuestion): void {
    this.add
      .text(640, 36, 'DÉFI MATHÉMATIQUES · CM2', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '25px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(100, 36, `QUESTION ${this.engine.getQuestionIndex() + 1}/10`, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '18px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.drawStreak();
    this.add
      .text(640, 130, question.prompt, {
        align: 'center',
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '31px',
        fontStyle: 'bold',
        wordWrap: { width: 1030 },
      })
      .setOrigin(0.5);
  }

  private drawStreak(): void {
    const streak = this.engine.getStreak();
    this.add
      .text(1000, 36, 'SÉRIE', {
        color: '#cbd8e6',
        fontFamily: UI_FONT,
        fontSize: '16px',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);
    for (let index = 0; index < 5; index += 1) {
      this.add
        .rectangle(
          1022 + index * 38,
          36,
          28,
          14,
          index < streak ? UI_COLORS.gold : UI_COLORS.disabled,
        )
        .setStrokeStyle(1, UI_COLORS.white, 0.45);
    }
  }

  private renderAnswers(
    question: QuizQuestion,
    feedback: QuizFeedback | null,
  ): void {
    question.choices.forEach((choice, index) => {
      const isCorrect = feedback?.correctChoice === index;
      const isWrongChoice = feedback?.chosenChoice === index && !isCorrect;
      createTextButton(this, {
        x: 640,
        y: ANSWER_Y[index],
        width: 900,
        height: 60,
        label: `${String.fromCharCode(65 + index)}.  ${choice}`,
        enabled: feedback === null,
        fillColor: isCorrect
          ? UI_COLORS.green
          : isWrongChoice
            ? 0xb83a45
            : UI_COLORS.panelLight,
        hoverColor: UI_COLORS.blueBright,
        fontSize: 22,
        onPress: () => {
          this.engine.answer(index);
          this.renderCurrentState();
        },
      });
    });
  }

  private renderFeedback(feedback: QuizFeedback): void {
    const message = feedback.correct
      ? `BRAVO !  +${feedback.coinsEarned} PIÈCES${feedback.ticketEarned ? '  ·  +1 TICKET' : ''}`
      : `PAS ENCORE — ${feedback.explanation}`;
    this.add
      .text(640, 552, message, {
        align: 'center',
        color: feedback.correct ? '#8ff0b3' : '#ffd7da',
        fontFamily: UI_FONT,
        fontSize: '19px',
        fontStyle: 'bold',
        wordWrap: { width: 1020 },
      })
      .setOrigin(0.5);
    createTextButton(this, {
      x: 640,
      y: 650,
      width: 370,
      height: 62,
      label: feedback.correct ? 'QUESTION SUIVANTE  →' : 'J’AI COMPRIS  →',
      fillColor: UI_COLORS.goldDark,
      hoverColor: UI_COLORS.gold,
      textColor: '#081526',
      fontSize: 20,
      onPress: () => {
        this.engine.acknowledgeFeedback();
        this.renderCurrentState();
      },
    });
  }

  private renderCompletion(): void {
    const summary = this.engine.getSummary();
    markQuizComplete(
      summary.correctAnswers,
      summary.totalQuestions,
      summary.coinsEarned,
      summary.ticketsEarned,
    );
    this.add
      .text(640, 115, 'DÉFI TERMINÉ !', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '42px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(640, 285, `${summary.correctAnswers} / ${summary.totalQuestions}`, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '104px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(
        640,
        430,
        `+${summary.coinsEarned} PIÈCES   ·   +${summary.ticketsEarned} TICKET${summary.ticketsEarned > 1 ? 'S' : ''}`,
        {
          color: '#8ff0b3',
          fontFamily: UI_FONT,
          fontSize: '28px',
          fontStyle: 'bold',
        },
      )
      .setOrigin(0.5);
    createTextButton(this, {
      x: 640,
      y: 590,
      width: 380,
      height: 70,
      label: 'VOIR MES RÉCOMPENSES  →',
      fillColor: UI_COLORS.goldDark,
      hoverColor: UI_COLORS.gold,
      textColor: '#081526',
      fontSize: 20,
      onPress: () => this.scene.start('Rewards', { summary }),
    });
  }
}
