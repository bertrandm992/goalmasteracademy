import Phaser from 'phaser';

import type { QuizSummary } from '../../domain/quiz/QuizEngine';
import { applyQuizRewards } from '../../domain/services/applyQuizRewards';
import { createTextButton } from '../../ui/components/createTextButton';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import {
  getGameState,
  getSaveRepository,
  setGameState,
} from '../state/gameRegistry';
import { markCurrentScene, markRewards } from './sceneMarker';

export interface RewardsSceneData {
  summary: QuizSummary;
}

export class RewardsScene extends Phaser.Scene {
  public constructor() {
    super('Rewards');
  }

  public create(data: RewardsSceneData): void {
    if (!data.summary) {
      throw new Error('RewardsScene requires a quiz summary.');
    }
    const updatedState = applyQuizRewards(getGameState(this), data.summary);
    setGameState(this, updatedState);
    getSaveRepository(this).save(updatedState);

    markCurrentScene('Rewards');
    markRewards(
      data.summary.correctAnswers,
      data.summary.totalQuestions,
      data.summary.coinsEarned,
      data.summary.ticketsEarned,
      updatedState.inventory.coins,
    );
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    this.add.rectangle(640, 360, 1280, 720, UI_COLORS.backgroundSecondary);
    this.add
      .text(640, 82, 'RÉCOMPENSES', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '38px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(
        640,
        205,
        `${data.summary.correctAnswers} / ${data.summary.totalQuestions}`,
        {
          color: '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '88px',
          fontStyle: 'bold',
        },
      )
      .setOrigin(0.5);
    this.drawRewardCard(425, '●', `+${data.summary.coinsEarned}`, 'PIÈCES');
    this.drawRewardCard(
      855,
      '★',
      `+${data.summary.ticketsEarned}`,
      'TICKETS D’ENTRAÎNEMENT',
    );
    this.add
      .text(640, 505, 'Tes récompenses sont enregistrées !', {
        color: '#8ff0b3',
        fontFamily: UI_FONT,
        fontSize: '22px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    createTextButton(this, {
      x: 640,
      y: 620,
      width: 380,
      height: 70,
      label: 'RETOUR À L’ACCUEIL  →',
      fillColor: UI_COLORS.goldDark,
      hoverColor: UI_COLORS.gold,
      textColor: '#081526',
      fontSize: 21,
      onPress: () => this.scene.start('Home'),
    });
  }

  private drawRewardCard(
    x: number,
    symbol: string,
    amount: string,
    label: string,
  ): void {
    this.add
      .rectangle(x, 385, 340, 160, UI_COLORS.panel, 1)
      .setStrokeStyle(3, UI_COLORS.gold, 0.9);
    this.add
      .text(x - 105, 375, symbol, {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '48px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(x + 25, 360, amount, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '45px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(x + 25, 420, label, {
        align: 'center',
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '15px',
        fontStyle: 'bold',
        wordWrap: { width: 210 },
      })
      .setOrigin(0.5);
  }
}
