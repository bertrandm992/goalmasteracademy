import Phaser from 'phaser';

import type { Player } from '../../domain/models/Player';
import { createTextButton } from '../../ui/components/createTextButton';
import {
  createPreMatchViewModel,
  type PreMatchViewModel,
} from '../../ui/presentation/preMatchViewModel';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { getGameState } from '../state/gameRegistry';
import { markCurrentScene, markPreMatchContext } from './sceneMarker';

export class PreMatchScene extends Phaser.Scene {
  public constructor() {
    super('PreMatch');
  }

  public create(): void {
    const viewModel = createPreMatchViewModel(getGameState(this));

    markCurrentScene('PreMatch');
    markPreMatchContext(
      viewModel.weather,
      viewModel.stadium,
      viewModel.opponentTeamName,
    );
    this.drawBackground();
    this.drawContext(viewModel);
    this.drawTeams(viewModel);
    this.drawPitch();
    this.drawLineup(viewModel);
    this.drawBench(viewModel.substitutePlayers);

    createTextButton(this, {
      x: 640,
      y: 248,
      width: 480,
      height: 68,
      label: '⚽  COMMENCER LE MATCH',
      fillColor: 0x3b9d21,
      hoverColor: 0x51b82f,
      fontSize: 25,
      onPress: () => this.scene.start('Match'),
    });

    createTextButton(this, {
      x: 1125,
      y: 665,
      width: 240,
      height: 54,
      label: '←  MON ÉQUIPE',
      fillColor: UI_COLORS.panel,
      hoverColor: UI_COLORS.panelLight,
      fontSize: 18,
      onPress: () => this.scene.start('Squad'),
    });
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    const graphics = this.add.graphics();
    graphics.fillStyle(UI_COLORS.backgroundSecondary, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(UI_COLORS.blue, 0.12);
    graphics.fillCircle(70, 390, 300);
    graphics.fillStyle(UI_COLORS.gold, 0.06);
    graphics.fillCircle(1210, 260, 320);
  }

  private drawContext(viewModel: PreMatchViewModel): void {
    this.add
      .rectangle(640, 44, 1230, 66, UI_COLORS.panel, 0.98)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1);
    this.add.text(
      55,
      27,
      `☂  ${viewModel.weather}  ${viewModel.temperatureC}°C`,
      {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '23px',
        fontStyle: 'bold',
      },
    );
    this.add
      .text(640, 44, `★  ${viewModel.stadium}`, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '23px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(1215, 44, 'DIVISION 2', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '19px',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);
  }

  private drawTeams(viewModel: PreMatchViewModel): void {
    this.drawTeamBadge(260, 148, 'MON ÉQUIPE', viewModel.playerTeamName, true);
    this.drawTeamBadge(
      1020,
      148,
      'ADVERSAIRE',
      viewModel.opponentTeamName,
      false,
    );
    this.add
      .text(640, 148, 'VS', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '64px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  private drawTeamBadge(
    x: number,
    y: number,
    label: string,
    name: string,
    playerTeam: boolean,
  ): void {
    const color = playerTeam ? UI_COLORS.gold : UI_COLORS.blue;
    this.add.circle(x - 110, y, 42, color, 1);
    this.add
      .text(x - 110, y, playerTeam ? '★' : 'R', {
        color: playerTeam ? '#081526' : '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '30px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add.text(x - 45, y - 34, label, {
      color: '#9fb1c6',
      fontFamily: UI_FONT,
      fontSize: '16px',
      fontStyle: 'bold',
    });
    this.add.text(x - 45, y - 6, name.toUpperCase(), {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '24px',
      fontStyle: 'bold',
    });
    this.add.text(x - 45, y + 28, playerTeam ? '★★★☆☆' : '★★☆☆☆', {
      color: '#f8c43a',
      fontFamily: UI_FONT,
      fontSize: '18px',
    });
  }

  private drawPitch(): void {
    const x = 24;
    const y = 300;
    const width = 850;
    const height = 390;
    const pitch = this.add.graphics();
    pitch.fillStyle(0x2b7439, 1);
    pitch.fillRoundedRect(x, y, width, height, 18);

    for (let index = 0; index < 8; index += 1) {
      pitch.fillStyle(index % 2 === 0 ? 0x2f7c3e : 0x398747, 1);
      pitch.fillRect(x + index * (width / 8), y, width / 8, height);
    }

    pitch.lineStyle(3, 0xd9f0d6, 0.65);
    pitch.strokeRoundedRect(x + 10, y + 10, width - 20, height - 20, 12);
    pitch.lineBetween(x + 10, y + height / 2, x + width - 10, y + height / 2);
    pitch.strokeCircle(x + width / 2, y + height / 2, 48);
  }

  private drawLineup(viewModel: PreMatchViewModel): void {
    viewModel.startingPlayers.forEach((player, index) => {
      const slot = viewModel.formation.slots[index];

      if (!slot) {
        return;
      }

      this.drawPlayerCard(
        player,
        24 + (slot.x / 100) * 850,
        300 + (slot.y / 100) * 390,
        92,
        56,
      );
    });
  }

  private drawBench(players: readonly Player[]): void {
    this.add
      .rectangle(1065, 472, 370, 338, UI_COLORS.panel, 0.98)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1);
    this.add
      .text(1065, 326, 'REMPLAÇANTS', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '21px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    players.forEach((player, index) => {
      this.drawPlayerCard(player, 1065, 375 + index * 54, 290, 44);
    });

    this.add
      .text(1065, 628, 'Modifie la composition dans Mon équipe', {
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '14px',
      })
      .setOrigin(0.5);
  }

  private drawPlayerCard(
    player: Player,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const borderColor = this.positionColor(player.position);
    this.add
      .rectangle(x, y, width, height, UI_COLORS.background, 0.98)
      .setStrokeStyle(2, borderColor, 1);
    this.add
      .text(x - width / 2 + 7, y - height / 2 + 5, String(player.overall), {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: height > 45 ? '15px' : '17px',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);
    this.add
      .text(x + width / 2 - 7, y - height / 2 + 6, player.position, {
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '11px',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);
    this.add
      .text(x, y + height / 2 - 7, player.name.toUpperCase(), {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: height > 45 ? '11px' : '14px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 1);
  }

  private positionColor(position: string): number {
    if (position === 'G') return 0xf59c26;
    if (['DG', 'DC', 'DD'].includes(position)) return 0x4eabf5;
    if (['MG', 'MC', 'MOC', 'MD'].includes(position)) return 0x72d654;
    return 0xff6b5f;
  }
}
