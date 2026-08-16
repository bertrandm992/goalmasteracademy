import Phaser from 'phaser';

import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { markCurrentScene } from './sceneMarker';

export class QuizScene extends Phaser.Scene {
  public constructor() {
    super('Quiz');
  }

  public create(): void {
    markCurrentScene('Quiz');
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    this.add
      .text(640, 300, 'PLACE AU DÉFI SCOLAIRE !', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '42px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(640, 365, 'Le quiz complet arrive avec B1-11', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '22px',
      })
      .setOrigin(0.5);
  }
}
