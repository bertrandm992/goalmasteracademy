import Phaser from 'phaser';

import { createTextButton } from '../../ui/components/createTextButton';
import {
  MENU_DESTINATIONS,
  type MenuDestination,
  type MenuDestinationId,
} from '../../ui/navigation/menuDestinations';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { markCurrentScene, markMenuSelection } from './sceneMarker';

export class MenuScene extends Phaser.Scene {
  private noticeText?: Phaser.GameObjects.Text;

  public constructor() {
    super('Menu');
  }

  public create(): void {
    markCurrentScene('Menu');
    markMenuSelection(null);
    this.drawBackground();
    this.drawHeader();
    this.drawDestinations();

    this.noticeText = this.add
      .text(640, 565, 'Choisis une destination', {
        align: 'center',
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '18px',
      })
      .setOrigin(0.5);

    createTextButton(this, {
      x: 640,
      y: 650,
      width: 330,
      height: 62,
      label: '←  RETOUR À L’ACCUEIL',
      fillColor: UI_COLORS.panel,
      hoverColor: UI_COLORS.panelLight,
      fontSize: 21,
      onPress: () => this.scene.start('Home'),
    });
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);
    const graphics = this.add.graphics();
    graphics.fillStyle(UI_COLORS.backgroundSecondary, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(UI_COLORS.blue, 0.1);
    graphics.fillCircle(120, 620, 280);
    graphics.fillStyle(UI_COLORS.gold, 0.07);
    graphics.fillCircle(1170, 100, 260);
  }

  private drawHeader(): void {
    this.add
      .text(640, 45, 'MENU', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '43px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add.rectangle(640, 91, 820, 2, UI_COLORS.panelLight, 1);
    this.add
      .text(640, 91, '★', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '22px',
      })
      .setOrigin(0.5);
  }

  private drawDestinations(): void {
    const positions = [
      [170, 210],
      [483, 210],
      [796, 210],
      [1109, 210],
      [170, 430],
      [483, 430],
      [796, 430],
      [1109, 430],
    ] as const;

    MENU_DESTINATIONS.forEach((destination, index) => {
      const position = positions[index];

      if (position) {
        this.createDestinationCard(destination, position[0], position[1]);
      }
    });
  }

  private createDestinationCard(
    destination: MenuDestination,
    x: number,
    y: number,
  ): void {
    const width = 278;
    const height = 178;
    const container = this.add.container(x, y);
    const background = this.add
      .rectangle(
        0,
        0,
        width,
        height,
        destination.enabled ? UI_COLORS.panel : UI_COLORS.disabled,
        destination.enabled ? 1 : 0.62,
      )
      .setStrokeStyle(
        2,
        destination.enabled ? UI_COLORS.gold : UI_COLORS.muted,
        destination.enabled ? 0.9 : 0.35,
      );
    const symbolDisc = this.add.circle(
      0,
      -42,
      37,
      destination.enabled ? UI_COLORS.blue : UI_COLORS.background,
      destination.enabled ? 1 : 0.6,
    );
    const symbol = this.add
      .text(0, -42, destination.shortLabel, {
        color: destination.enabled ? '#ffffff' : '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: destination.shortLabel.length > 1 ? '20px' : '27px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const label = this.add
      .text(0, 28, destination.label, {
        align: 'center',
        color: destination.enabled ? '#ffffff' : '#aab8c7',
        fontFamily: UI_FONT,
        fontSize: '20px',
        fontStyle: 'bold',
        lineSpacing: 4,
        wordWrap: { width: width - 30 },
      })
      .setOrigin(0.5);

    container.add([background, symbolDisc, symbol, label]);

    if (!destination.enabled) {
      const later = this.add
        .text(0, 72, 'PLUS TARD', {
          color: '#9fb1c6',
          fontFamily: UI_FONT,
          fontSize: '11px',
          fontStyle: 'bold',
          letterSpacing: 2,
        })
        .setOrigin(0.5);
      container.add(later);
      return;
    }

    container.setSize(width, height);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerover', () =>
      background.setFillStyle(UI_COLORS.panelLight),
    );
    container.on('pointerout', () => {
      background.setFillStyle(UI_COLORS.panel);
      container.setScale(1);
    });
    container.on('pointerupoutside', () => container.setScale(1));
    container.on('pointerdown', () => container.setScale(0.97));
    container.on('pointerup', () => {
      container.setScale(1);
      this.selectDestination(destination.id, destination.buildTicket);
    });
  }

  private selectDestination(
    destinationId: MenuDestinationId,
    buildTicket?: string,
  ): void {
    markMenuSelection(destinationId);

    if (destinationId === 'squad') {
      this.scene.start('Squad');
      return;
    }

    if (destinationId === 'match') {
      this.scene.start('PreMatch');
      return;
    }

    const destinationLabel = destinationId.toUpperCase();
    this.noticeText?.setText(
      `${destinationLabel} sélectionné · écran livré avec ${buildTicket ?? 'un prochain ticket'}`,
    );
    this.noticeText?.setColor('#f8c43a');
  }
}
