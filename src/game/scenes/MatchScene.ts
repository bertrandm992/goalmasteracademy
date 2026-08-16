import Phaser from 'phaser';

import { createTextButton } from '../../ui/components/createTextButton';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { markCurrentScene } from './sceneMarker';

export class MatchScene extends Phaser.Scene {
  public constructor() {
    super('Match');
  }

  public create(): void {
    markCurrentScene('Match');
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    this.add
      .text(640, 270, 'LE MATCH VA COMMENCER', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '42px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(640, 330, 'Le terrain jouable arrive avec B1-05', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '22px',
      })
      .setOrigin(0.5);
    createTextButton(this, {
      x: 640,
      y: 420,
      width: 310,
      height: 60,
      label: '←  AVANT-MATCH',
      fillColor: UI_COLORS.panel,
      hoverColor: UI_COLORS.panelLight,
      fontSize: 20,
      onPress: () => this.scene.start('PreMatch'),
    });
  }
}
