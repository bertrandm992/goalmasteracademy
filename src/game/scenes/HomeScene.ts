import Phaser from 'phaser';

import { getGameState } from '../state/gameRegistry';
import { createTextButton } from '../../ui/components/createTextButton';
import {
  createHomeViewModel,
  type HomePlayerViewModel,
  type HomeViewModel,
} from '../../ui/presentation/homeViewModel';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { markCurrentScene, markMenuSelection } from './sceneMarker';

export class HomeScene extends Phaser.Scene {
  public constructor() {
    super('Home');
  }

  public create(): void {
    markCurrentScene('Home');
    markMenuSelection(null);

    const viewModel = createHomeViewModel(getGameState(this));

    this.drawBackground();
    this.drawHeader(viewModel);
    this.drawPlayerCard(viewModel.player);
    this.drawClubPanel(viewModel);

    createTextButton(this, {
      x: 1125,
      y: 625,
      width: 220,
      height: 76,
      label: '☰  MENU',
      fillColor: UI_COLORS.goldDark,
      hoverColor: UI_COLORS.gold,
      textColor: '#081526',
      fontSize: 28,
      onPress: () => this.scene.start('Menu'),
    });
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.background);

    const graphics = this.add.graphics();
    graphics.fillStyle(UI_COLORS.backgroundSecondary, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(UI_COLORS.blue, 0.12);
    graphics.fillCircle(1120, 170, 310);
    graphics.fillStyle(UI_COLORS.gold, 0.08);
    graphics.fillCircle(90, 680, 250);
  }

  private drawHeader(viewModel: HomeViewModel): void {
    const header = this.add.graphics();
    header.fillStyle(UI_COLORS.background, 0.96);
    header.fillRoundedRect(24, 18, 1232, 92, 22);
    header.lineStyle(2, UI_COLORS.panelLight, 1);
    header.strokeRoundedRect(24, 18, 1232, 92, 22);

    header.fillStyle(UI_COLORS.gold, 1);
    header.fillCircle(75, 64, 31);
    header.fillStyle(UI_COLORS.background, 1);
    header.fillCircle(75, 64, 23);

    this.add
      .text(75, 64, '★', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '26px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add.text(120, 37, 'GOAL MASTER', {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '32px',
      fontStyle: 'bold',
    });
    this.add.text(122, 73, 'ACADEMY', {
      color: '#f8c43a',
      fontFamily: UI_FONT,
      fontSize: '17px',
      fontStyle: 'bold',
      letterSpacing: 8,
    });

    this.drawHeaderBadge(
      830,
      64,
      205,
      'PIÈCES',
      this.formatNumber(viewModel.coins),
      '●',
    );
    this.drawHeaderBadge(
      1085,
      64,
      265,
      viewModel.divisionName.toUpperCase(),
      `${this.formatNumber(viewModel.divisionPoints)} PTS`,
      '★',
    );
  }

  private drawHeaderBadge(
    x: number,
    y: number,
    width: number,
    label: string,
    value: string,
    symbol: string,
  ): void {
    this.add
      .rectangle(x, y, width, 62, UI_COLORS.panel, 1)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1);
    this.add
      .text(x - width / 2 + 30, y, symbol, {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '27px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add.text(x - width / 2 + 55, y - 21, label, {
      color: '#9fb1c6',
      fontFamily: UI_FONT,
      fontSize: '13px',
      fontStyle: 'bold',
    });
    this.add.text(x - width / 2 + 55, y - 1, value, {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '22px',
      fontStyle: 'bold',
    });
  }

  private drawPlayerCard(player: HomePlayerViewModel): void {
    const x = 62;
    const y = 132;
    const width = 620;
    const height = 554;
    const graphics = this.add.graphics();

    graphics.fillStyle(0xeaf2f8, 1);
    graphics.fillRoundedRect(x, y, width, height, 28);
    graphics.lineStyle(5, UI_COLORS.gold, 1);
    graphics.strokeRoundedRect(x, y, width, height, 28);
    graphics.lineStyle(2, UI_COLORS.ink, 0.5);
    graphics.strokeRoundedRect(x + 12, y + 12, width - 24, height - 24, 22);

    this.add.text(x + 36, y + 28, String(player.overall), {
      color: '#081526',
      fontFamily: UI_FONT,
      fontSize: '58px',
      fontStyle: 'bold',
    });
    this.add.text(x + 40, y + 92, 'GLOBAL', {
      color: '#32455a',
      fontFamily: UI_FONT,
      fontSize: '18px',
      fontStyle: 'bold',
    });
    this.add.text(x + 42, y + 132, player.position, {
      color: '#081526',
      fontFamily: UI_FONT,
      fontSize: '35px',
      fontStyle: 'bold',
    });

    graphics.fillStyle(0xd4a77b, 1);
    graphics.fillCircle(x + 390, y + 135, 58);
    graphics.fillStyle(0x17283b, 1);
    graphics.fillEllipse(x + 390, y + 96, 122, 64);
    graphics.fillStyle(UI_COLORS.blue, 1);
    graphics.fillRoundedRect(x + 280, y + 190, 220, 135, 38);
    graphics.fillStyle(UI_COLORS.gold, 1);
    graphics.fillRect(x + 374, y + 190, 32, 135);
    graphics.lineStyle(5, UI_COLORS.white, 1);
    graphics.strokeRoundedRect(x + 280, y + 190, 220, 135, 38);

    graphics.fillStyle(UI_COLORS.ink, 0.96);
    graphics.fillRect(x + 18, y + 334, width - 36, 66);
    this.add
      .text(x + width / 2, y + 367, player.name.toUpperCase(), {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '34px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const stats = [
      ['VITESSE', player.speed],
      ['TIR', player.shooting],
      ['PASSE', player.passing],
      ['DRIBBLE', player.dribbling],
      ['DÉFENSE', player.defense],
      ['PHYSIQUE', player.physical],
    ] as const;

    stats.forEach(([label, value], index) => {
      const column = index < 3 ? 0 : 1;
      const row = index % 3;
      const statX = x + 48 + column * 300;
      const statY = y + 430 + row * 42;

      this.add.text(statX, statY, label, {
        color: '#32455a',
        fontFamily: UI_FONT,
        fontSize: '15px',
        fontStyle: 'bold',
      });
      this.add.text(statX + 225, statY - 2, String(value), {
        color: '#081526',
        fontFamily: UI_FONT,
        fontSize: '20px',
        fontStyle: 'bold',
      });
      graphics.fillStyle(0xc3ced8, 1);
      graphics.fillRoundedRect(statX, statY + 24, 250, 7, 4);
      graphics.fillStyle(UI_COLORS.blue, 1);
      graphics.fillRoundedRect(statX, statY + 24, value * 2.5, 7, 4);
    });
  }

  private drawClubPanel(viewModel: HomeViewModel): void {
    const x = 720;
    const y = 150;
    const width = 520;
    const panel = this.add.graphics();
    panel.fillStyle(UI_COLORS.panel, 0.98);
    panel.fillRoundedRect(x, y, width, 398, 24);
    panel.lineStyle(2, UI_COLORS.panelLight, 1);
    panel.strokeRoundedRect(x, y, width, 398, 24);

    this.add.text(x + 34, y + 30, 'TON CLUB', {
      color: '#f8c43a',
      fontFamily: UI_FONT,
      fontSize: '22px',
      fontStyle: 'bold',
    });
    this.add.text(x + 34, y + 69, 'GOAL MASTER ACADEMY', {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '32px',
      fontStyle: 'bold',
    });
    this.add.text(
      x + 34,
      y + 122,
      'Prépare ton équipe, joue un match et\nrelève le défi scolaire après le coup de sifflet.',
      {
        color: '#cbd8e6',
        fontFamily: UI_FONT,
        fontSize: '22px',
        lineSpacing: 10,
      },
    );

    panel.fillStyle(UI_COLORS.background, 0.75);
    panel.fillRoundedRect(x + 30, y + 235, width - 60, 126, 18);
    this.add.text(x + 58, y + 258, viewModel.divisionName.toUpperCase(), {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '24px',
      fontStyle: 'bold',
    });
    this.add.text(
      x + 58,
      y + 301,
      `${this.formatNumber(viewModel.divisionPoints)} points`,
      {
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '20px',
      },
    );
    this.add
      .text(x + width - 58, y + 282, '★', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '52px',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);
  }

  private formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value);
  }
}
