import Phaser from 'phaser';

import formationsData from '../../data/formations.json';
import playersData from '../../data/players.json';
import type { Formation } from '../../domain/models/Formation';
import type { Player } from '../../domain/models/Player';
import {
  calculateSquadRatings,
  changeFormation,
  swapSubstituteWithStarter,
  type SquadRatings,
} from '../../domain/services/SquadService';
import { createTextButton } from '../../ui/components/createTextButton';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { getGameState, getSaveRepository } from '../state/gameRegistry';
import {
  markCurrentScene,
  markSquadFormation,
  markSquadSelection,
  markSquadSwap,
} from './sceneMarker';

const PLAYERS: readonly Player[] = playersData;
const FORMATIONS: readonly Formation[] = formationsData;

export class SquadScene extends Phaser.Scene {
  private selectedSubstituteId: string | null = null;

  public constructor() {
    super('Squad');
  }

  public create(): void {
    const state = getGameState(this);
    const formation = this.getFormation(state.team.formationId);
    const ratings = calculateSquadRatings(state.team, PLAYERS, formation);

    markCurrentScene('Squad');
    markSquadFormation(formation.id);
    markSquadSelection(this.selectedSubstituteId);
    this.drawBackground();
    this.drawHeader();
    this.drawRatings(ratings);
    this.drawPitch();
    this.drawStartingLineup(state.team.startingPlayerIds, formation);
    this.drawFormationPanel(formation.id);
    this.drawSubstitutes(state.team.substitutePlayerIds);

    createTextButton(this, {
      x: 1065,
      y: 600,
      width: 370,
      height: 56,
      label: 'AVANT-MATCH  →',
      fillColor: 0x3b9d21,
      hoverColor: 0x51b82f,
      fontSize: 20,
      onPress: () => this.scene.start('PreMatch'),
    });

    createTextButton(this, {
      x: 1135,
      y: 672,
      width: 230,
      height: 46,
      label: '←  RETOUR MENU',
      fillColor: UI_COLORS.panel,
      hoverColor: UI_COLORS.panelLight,
      fontSize: 17,
      onPress: () => this.scene.start('Menu'),
    });
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    const graphics = this.add.graphics();
    graphics.fillStyle(UI_COLORS.backgroundSecondary, 1);
    graphics.fillRect(0, 0, 1280, 720);
    graphics.fillStyle(UI_COLORS.blue, 0.08);
    graphics.fillCircle(1240, 80, 260);
  }

  private drawHeader(): void {
    this.add.text(28, 21, 'MON ÉQUIPE', {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '34px',
      fontStyle: 'bold',
    });
    this.add.text(270, 31, 'Compose ton onze avant le match', {
      color: '#9fb1c6',
      fontFamily: UI_FONT,
      fontSize: '17px',
    });
    this.add.rectangle(640, 67, 1224, 2, UI_COLORS.panelLight, 1);
  }

  private drawRatings(ratings: SquadRatings): void {
    const items = [
      ['ATTAQUE', ratings.attack, '#ff6b5f'],
      ['MILIEU', ratings.midfield, '#72d654'],
      ['DÉFENSE', ratings.defense, '#4eabf5'],
      ['GARDIEN', ratings.goalkeeper, '#f59c26'],
      ['GÉNÉRAL', ratings.overall, '#f8c43a'],
    ] as const;

    items.forEach(([label, value, color], index) => {
      const x = 85 + index * 167;
      this.add
        .rectangle(x, 112, 148, 70, UI_COLORS.panel, 0.95)
        .setStrokeStyle(1, UI_COLORS.panelLight, 1);
      this.add
        .text(x, 94, label, {
          color,
          fontFamily: UI_FONT,
          fontSize: '14px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      this.add
        .text(x, 124, String(value), {
          color: '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '28px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
    });
  }

  private drawPitch(): void {
    const x = 20;
    const y = 160;
    const width = 850;
    const height = 400;
    const pitch = this.add.graphics();
    pitch.fillStyle(0x276d35, 1);
    pitch.fillRoundedRect(x, y, width, height, 18);

    for (let index = 0; index < 8; index += 1) {
      pitch.fillStyle(index % 2 === 0 ? 0x2f7c3e : 0x337f42, 1);
      pitch.fillRect(x + index * (width / 8), y, width / 8, height);
    }

    pitch.lineStyle(3, 0xd9f0d6, 0.65);
    pitch.strokeRoundedRect(x + 10, y + 10, width - 20, height - 20, 12);
    pitch.lineBetween(x + 10, y + height / 2, x + width - 10, y + height / 2);
    pitch.strokeCircle(x + width / 2, y + height / 2, 54);
    pitch.strokeRect(x + 275, y + 10, 300, 66);
    pitch.strokeRect(x + 275, y + height - 76, 300, 66);
  }

  private drawStartingLineup(
    playerIds: readonly string[],
    formation: Formation,
  ): void {
    playerIds.forEach((playerId, index) => {
      const player = this.getPlayer(playerId);
      const slot = formation.slots[index];

      if (!slot) {
        return;
      }

      const x = 20 + (slot.x / 100) * 850;
      const y = 160 + (slot.y / 100) * 400;
      this.createPlayerCard(player, x, y, true, () =>
        this.trySwapWithStarter(player.id),
      );
    });
  }

  private drawFormationPanel(activeFormationId: string): void {
    this.add
      .rectangle(1065, 315, 370, 490, UI_COLORS.panel, 0.97)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1);
    this.add
      .text(1065, 105, 'FORMATION', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '20px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(1065, 137, 'Choisis l’un des 3 dispositifs', {
        color: '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: '15px',
      })
      .setOrigin(0.5);

    FORMATIONS.forEach((formation, index) => {
      const active = formation.id === activeFormationId;
      createTextButton(this, {
        x: 1065,
        y: 190 + index * 68,
        width: 292,
        height: 52,
        label: active ? `✓  ${formation.name}` : formation.name,
        fillColor: active ? UI_COLORS.goldDark : UI_COLORS.background,
        hoverColor: active ? UI_COLORS.gold : UI_COLORS.panelLight,
        textColor: active ? '#081526' : '#ffffff',
        fontSize: 21,
        onPress: () => this.selectFormation(formation.id),
      });
    });

    this.add
      .text(
        1065,
        420,
        'Un joueur peut jouer hors-poste,\nmais sa note de secteur baisse.',
        {
          align: 'center',
          color: '#cbd8e6',
          fontFamily: UI_FONT,
          fontSize: '17px',
          lineSpacing: 7,
        },
      )
      .setOrigin(0.5);
    this.add
      .text(
        1065,
        505,
        this.selectedSubstituteId
          ? 'Remplaçant sélectionné\nTouche maintenant un titulaire'
          : '1. Touche un remplaçant\n2. Touche un titulaire',
        {
          align: 'center',
          color: this.selectedSubstituteId ? '#f8c43a' : '#9fb1c6',
          fontFamily: UI_FONT,
          fontSize: '18px',
          fontStyle: 'bold',
          lineSpacing: 7,
        },
      )
      .setOrigin(0.5);
  }

  private drawSubstitutes(playerIds: readonly string[]): void {
    this.add.text(25, 580, 'REMPLAÇANTS', {
      color: '#ffffff',
      fontFamily: UI_FONT,
      fontSize: '20px',
      fontStyle: 'bold',
    });

    playerIds.forEach((playerId, index) => {
      const player = this.getPlayer(playerId);
      const selected = player.id === this.selectedSubstituteId;
      this.createPlayerCard(
        player,
        255 + index * 138,
        selected ? 632 : 642,
        false,
        () => this.selectSubstitute(player.id),
        selected,
      );
    });
  }

  private createPlayerCard(
    player: Player,
    x: number,
    y: number,
    starter: boolean,
    onPress: () => void,
    selected = false,
  ): void {
    const width = starter ? 96 : 122;
    const height = starter ? 58 : 78;
    const container = this.add.container(x, y);
    const fillColor = selected ? UI_COLORS.goldDark : UI_COLORS.background;
    const borderColor = selected
      ? UI_COLORS.gold
      : this.positionColor(player.position);
    const background = this.add
      .rectangle(0, 0, width, height, fillColor, 0.98)
      .setStrokeStyle(selected ? 4 : 2, borderColor, 1);
    const rating = this.add
      .text(-width / 2 + 8, -height / 2 + 5, String(player.overall), {
        color: selected ? '#081526' : '#ffffff',
        fontFamily: UI_FONT,
        fontSize: starter ? '16px' : '20px',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0);
    const role = this.add
      .text(width / 2 - 7, -height / 2 + 7, player.position, {
        color: selected ? '#081526' : '#9fb1c6',
        fontFamily: UI_FONT,
        fontSize: starter ? '11px' : '13px',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);
    const name = this.add
      .text(0, height / 2 - 9, player.name.toUpperCase(), {
        color: selected ? '#081526' : '#ffffff',
        fontFamily: UI_FONT,
        fontSize: starter ? '12px' : '14px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 1);

    container.add([background, rating, role, name]);
    container.setSize(width, height);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerover', () =>
      background.setFillStyle(UI_COLORS.panelLight),
    );
    container.on('pointerout', () => {
      background.setFillStyle(fillColor);
      container.setScale(1);
    });
    container.on('pointerupoutside', () => container.setScale(1));
    container.on('pointerdown', () => container.setScale(0.96));
    container.on('pointerup', () => {
      container.setScale(1);
      onPress();
    });
  }

  private selectSubstitute(playerId: string): void {
    this.selectedSubstituteId =
      this.selectedSubstituteId === playerId ? null : playerId;
    markSquadSelection(this.selectedSubstituteId);
    this.scene.restart();
  }

  private trySwapWithStarter(startingPlayerId: string): void {
    if (!this.selectedSubstituteId) {
      return;
    }

    const state = getGameState(this);
    const substitutePlayerId = this.selectedSubstituteId;
    state.team = swapSubstituteWithStarter(
      state.team,
      substitutePlayerId,
      startingPlayerId,
    );
    getSaveRepository(this).save(state);
    this.selectedSubstituteId = null;
    markSquadSwap(`${substitutePlayerId}:${startingPlayerId}`);
    this.scene.restart();
  }

  private selectFormation(formationId: string): void {
    const state = getGameState(this);

    if (state.team.formationId === formationId) {
      return;
    }

    state.team = changeFormation(state.team, formationId, FORMATIONS);
    getSaveRepository(this).save(state);
    markSquadFormation(formationId);
    this.scene.restart();
  }

  private getFormation(formationId: string): Formation {
    const formation = FORMATIONS.find(({ id }) => id === formationId);

    if (!formation) {
      throw new Error(`Unknown formation: ${formationId}`);
    }

    return formation;
  }

  private getPlayer(playerId: string): Player {
    const player = PLAYERS.find(({ id }) => id === playerId);

    if (!player) {
      throw new Error(`Unknown player: ${playerId}`);
    }

    return player;
  }

  private positionColor(position: string): number {
    if (position === 'G') {
      return 0xf59c26;
    }
    if (['DG', 'DC', 'DD'].includes(position)) {
      return 0x4eabf5;
    }
    if (['MG', 'MC', 'MOC', 'MD'].includes(position)) {
      return 0x72d654;
    }
    return 0xff6b5f;
  }
}
