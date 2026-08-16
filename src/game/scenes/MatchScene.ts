import Phaser from 'phaser';

import playersData from '../../data/players.json';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { MatchEngine, MATCH_FIELD } from '../match/MatchEngine';
import { getGameState } from '../state/gameRegistry';
import { markCurrentScene, markMatchWorld } from './sceneMarker';

export class MatchScene extends Phaser.Scene {
  private engine?: MatchEngine;
  private ballSprite?: Phaser.GameObjects.Arc;

  public constructor() {
    super('Match');
  }

  public create(): void {
    this.engine = new MatchEngine(getGameState(this));
    const state = this.engine.getState();

    markCurrentScene('Match');
    markMatchWorld(state.players.length, true, true);
    this.drawBackground();
    this.drawPitch();
    this.drawPlayers();
    this.ballSprite = this.add
      .circle(state.ball.x, state.ball.y, 10, 0xffffff, 1)
      .setStrokeStyle(3, 0x101820, 1)
      .setDepth(5);
    this.cameras.main.startFollow(this.ballSprite, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1280, 720);
  }

  public update(): void {
    if (!this.engine || !this.ballSprite) return;
    const { ball } = this.engine.getState();
    this.ballSprite.setPosition(ball.x, ball.y);
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(0x071525);
    this.add.rectangle(640, 360, 1280, 720, 0x071525, 1);
    this.add
      .text(640, 22, 'GOAL MASTER ACADEMY  ·  MATCH', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '20px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  private drawPitch(): void {
    const pitch = this.add.graphics();
    pitch.fillStyle(0x2b7439, 1);
    pitch.fillRoundedRect(
      MATCH_FIELD.x,
      MATCH_FIELD.y,
      MATCH_FIELD.width,
      MATCH_FIELD.height,
      16,
    );

    for (let index = 0; index < 10; index += 1) {
      pitch.fillStyle(index % 2 === 0 ? 0x2f7c3e : 0x388646, 1);
      pitch.fillRect(
        MATCH_FIELD.x + index * (MATCH_FIELD.width / 10),
        MATCH_FIELD.y,
        MATCH_FIELD.width / 10,
        MATCH_FIELD.height,
      );
    }

    pitch.lineStyle(3, 0xe6f4e3, 0.72);
    pitch.strokeRoundedRect(
      MATCH_FIELD.x + 10,
      MATCH_FIELD.y + 10,
      MATCH_FIELD.width - 20,
      MATCH_FIELD.height - 20,
      10,
    );
    const centerX = MATCH_FIELD.x + MATCH_FIELD.width / 2;
    const centerY = MATCH_FIELD.y + MATCH_FIELD.height / 2;
    pitch.lineBetween(
      centerX,
      MATCH_FIELD.y + 10,
      centerX,
      MATCH_FIELD.y + MATCH_FIELD.height - 10,
    );
    pitch.strokeCircle(centerX, centerY, 64);
    pitch.strokeRect(MATCH_FIELD.x + 10, centerY - 130, 150, 260);
    pitch.strokeRect(
      MATCH_FIELD.x + MATCH_FIELD.width - 160,
      centerY - 130,
      150,
      260,
    );
  }

  private drawPlayers(): void {
    this.engine?.getState().players.forEach((entity) => {
      const player = playersData.find(({ id }) => id === entity.id);
      const color = entity.team === 'home' ? UI_COLORS.gold : UI_COLORS.blue;
      this.add
        .circle(entity.x, entity.y, 18, color, 1)
        .setStrokeStyle(3, 0xffffff, 0.9)
        .setDepth(3);
      this.add
        .text(entity.x, entity.y, entity.role, {
          color: entity.team === 'home' ? '#081526' : '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '10px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(4);
      this.add
        .text(entity.x, entity.y + 26, player?.name ?? entity.id, {
          color: '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '10px',
          fontStyle: 'bold',
          backgroundColor: '#071525aa',
          padding: { x: 3, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(4);
    });
  }
}
