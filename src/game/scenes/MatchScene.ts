import Phaser from 'phaser';

import matchConfig from '../../data/matchConfig.json';
import playersData from '../../data/players.json';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import type { MoveVector } from '../input/InputActionMap';
import { MatchEngine, MATCH_FIELD } from '../match/MatchEngine';
import { PlayerController } from '../match/PlayerController';
import { PlayerSelection } from '../match/PlayerSelection';
import { TeamController } from '../match/TeamController';
import { getGameState } from '../state/gameRegistry';
import {
  markCurrentScene,
  markMatchAi,
  markMatchControl,
  markMatchHud,
  markMatchScore,
  markMatchWorld,
} from './sceneMarker';

interface ControlKeys {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  sprint: Phaser.Input.Keyboard.Key;
  change: Phaser.Input.Keyboard.Key;
  pass: Phaser.Input.Keyboard.Key;
  shoot: Phaser.Input.Keyboard.Key;
}

export class MatchScene extends Phaser.Scene {
  private engine?: MatchEngine;
  private ballSprite?: Phaser.GameObjects.Arc;
  private selection?: PlayerSelection;
  private readonly controller = new PlayerController();
  private readonly teamController = new TeamController();
  private readonly playerSprites = new Map<
    string,
    Phaser.GameObjects.Container
  >();
  private keys?: ControlKeys;
  private virtualMove: MoveVector = { x: 0, y: 0 };
  private virtualSprint = false;
  private joystickPointerId: number | null = null;
  private joystickKnob?: Phaser.GameObjects.Arc;
  private lastDirection: MoveVector = { x: 1, y: 0 };
  private scoreText?: Phaser.GameObjects.Text;
  private clockText?: Phaser.GameObjects.Text;
  private homeScorersText?: Phaser.GameObjects.Text;
  private awayScorersText?: Phaser.GameObjects.Text;
  private fatigueText?: Phaser.GameObjects.Text;
  private fatigueBar?: Phaser.GameObjects.Graphics;
  private resultsStarted = false;
  private readonly finishMatchHandler = (): void => {
    this.engine?.finishMatch();
  };

  public constructor() {
    super('Match');
  }

  public create(): void {
    this.resultsStarted = false;
    this.engine = new MatchEngine(getGameState(this));
    const state = this.engine.getState();
    this.selection = new PlayerSelection(state);

    markCurrentScene('Match');
    markMatchWorld(state.players.length, true, true);
    this.drawBackground();
    this.createScoreboard();
    this.createMatchHud();
    this.drawPitch();
    this.drawPlayers();
    this.createControls();
    this.createKeyboard();
    this.ballSprite = this.add
      .circle(state.ball.x, state.ball.y, 10, 0xffffff, 1)
      .setStrokeStyle(3, 0x101820, 1)
      .setDepth(5);
    this.cameras.main.startFollow(this.ballSprite, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1280, 720);
    this.refreshSelection();
    markMatchAi(true, true);
    window.addEventListener('gma:test-finish-match', this.finishMatchHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      window.removeEventListener(
        'gma:test-finish-match',
        this.finishMatchHandler,
      ),
    );
  }

  public update(_time: number, delta: number): void {
    if (!this.engine || !this.ballSprite || !this.selection) return;
    const move = this.readMoveVector();
    const sprint = this.virtualSprint || Boolean(this.keys?.sprint.isDown);
    const selectedId = this.selection.getSelectedPlayerId();

    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.change)) {
      this.selection.selectNext(this.engine.getState());
      this.refreshSelection();
    }

    if (move.x !== 0 || move.y !== 0) this.lastDirection = move;
    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.pass)) {
      this.engine.pass(selectedId, this.lastDirection.x, this.lastDirection.y);
    }
    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.shoot)) {
      this.engine.shoot(selectedId, this.lastDirection.x, this.lastDirection.y);
    }

    this.controller.update(this.engine, selectedId, move, sprint, delta);
    if (move.x !== 0 || move.y !== 0) {
      const fatigueRate =
        matchConfig.movementFatiguePerSecond +
        (sprint ? matchConfig.sprintFatiguePerSecond : 0);
      this.engine.consumeFatigue(selectedId, fatigueRate * (delta / 1_000));
    }
    this.engine.tryClaimBall(selectedId);
    this.teamController.update(this.engine, selectedId, delta);
    this.engine.update(delta);
    const { ball } = this.engine.getState();
    this.ballSprite.setPosition(ball.x, ball.y);
    this.refreshPlayerPositions();
    this.refreshScoreboard();
    this.refreshMatchHud();

    const state = this.engine.getState();
    if (state.status === 'finished' && !this.resultsStarted) {
      this.resultsStarted = true;
      this.scene.start('Results', {
        score: { ...state.score },
        goalEvents: [...state.goalEvents],
      });
      return;
    }

    if (move.x !== 0 || move.y !== 0) {
      const player = this.engine
        .getState()
        .players.find(({ id }) => id === selectedId);
      if (player) markMatchControl(selectedId, player.x, player.y, sprint);
    }
  }

  private drawBackground(): void {
    this.cameras.main.setBackgroundColor(0x071525);
    this.add.rectangle(640, 360, 1280, 720, 0x071525, 1);
    this.add
      .text(70, 24, 'GOAL MASTER ACADEMY  ·  MATCH', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '17px',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);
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

  private createScoreboard(): void {
    this.add
      .rectangle(640, 46, 320, 64, UI_COLORS.panel, 0.96)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1)
      .setDepth(10);
    this.scoreText = this.add
      .text(640, 40, 'GMA  0 - 0  RFC', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '22px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.clockText = this.add
      .text(640, 64, '01:30', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(11);
  }

  private createMatchHud(): void {
    this.homeScorersText = this.add
      .text(70, 62, '', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        wordWrap: { width: 350 },
      })
      .setDepth(11);
    this.awayScorersText = this.add
      .text(1210, 62, '', {
        align: 'right',
        color: '#7bbdff',
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        wordWrap: { width: 350 },
      })
      .setOrigin(1, 0)
      .setDepth(11);
    this.add
      .rectangle(480, 648, 500, 56, UI_COLORS.panel, 0.96)
      .setStrokeStyle(2, UI_COLORS.panelLight, 1)
      .setDepth(10);
    this.fatigueText = this.add
      .text(245, 632, '', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'bold',
      })
      .setDepth(11);
    this.fatigueBar = this.add.graphics().setDepth(11);
  }

  private drawPlayers(): void {
    this.engine?.getState().players.forEach((entity) => {
      const player = playersData.find(({ id }) => id === entity.id);
      const color = entity.team === 'home' ? UI_COLORS.gold : UI_COLORS.blue;
      const container = this.add.container(entity.x, entity.y).setDepth(3);
      const body = this.add
        .circle(0, 0, 18, color, 1)
        .setStrokeStyle(3, 0xffffff, 0.9)
        .setDepth(3);
      const role = this.add
        .text(0, 0, entity.role, {
          color: entity.team === 'home' ? '#081526' : '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '10px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth(4);
      const name = this.add
        .text(0, 26, player?.name ?? entity.id, {
          color: '#ffffff',
          fontFamily: UI_FONT,
          fontSize: '10px',
          fontStyle: 'bold',
          backgroundColor: '#071525aa',
          padding: { x: 3, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(4);
      container.add([body, role, name]);
      this.playerSprites.set(entity.id, container);
    });
  }

  private createKeyboard(): void {
    if (!this.input.keyboard) return;
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      sprint: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      change: Phaser.Input.Keyboard.KeyCodes.SPACE,
      pass: Phaser.Input.Keyboard.KeyCodes.A,
      shoot: Phaser.Input.Keyboard.KeyCodes.S,
    }) as ControlKeys;
  }

  private createControls(): void {
    const baseX = 110;
    const baseY = 635;
    this.add
      .circle(baseX, baseY, 55, 0x071525, 0.82)
      .setStrokeStyle(3, 0xffffff, 0.7)
      .setDepth(8);
    this.joystickKnob = this.add
      .circle(baseX, baseY, 24, 0xffffff, 0.38)
      .setDepth(9);
    this.add
      .text(baseX, 704, 'DÉPLACEMENT', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(9);

    const sprint = this.add
      .circle(1170, 640, 50, UI_COLORS.goldDark, 0.95)
      .setStrokeStyle(3, UI_COLORS.gold, 1)
      .setInteractive()
      .setDepth(8);
    this.add
      .text(1170, 640, 'SPRINT', {
        color: '#081526',
        fontFamily: UI_FONT,
        fontSize: '17px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(9);
    sprint.on('pointerdown', () => (this.virtualSprint = true));
    sprint.on('pointerup', () => (this.virtualSprint = false));
    sprint.on('pointerout', () => (this.virtualSprint = false));
    sprint.on('pointerupoutside', () => (this.virtualSprint = false));

    const change = this.add
      .circle(960, 640, 44, UI_COLORS.blue, 0.96)
      .setStrokeStyle(3, 0xffffff, 0.8)
      .setInteractive()
      .setDepth(8);
    this.add
      .text(960, 640, 'CHANGER', {
        align: 'center',
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(9);
    change.on('pointerup', () => {
      if (!this.engine || !this.selection) return;
      this.selection.selectNext(this.engine.getState());
      this.refreshSelection();
    });

    this.createActionButton(860, 640, 44, 'PASSE', UI_COLORS.blue, () => {
      if (!this.engine || !this.selection) return;
      this.engine.pass(
        this.selection.getSelectedPlayerId(),
        this.lastDirection.x,
        this.lastDirection.y,
      );
    });
    this.createActionButton(1060, 640, 48, 'TIR', 0xd9483b, () => {
      if (!this.engine || !this.selection) return;
      this.engine.shoot(
        this.selection.getSelectedPlayerId(),
        this.lastDirection.x,
        this.lastDirection.y,
      );
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (
        Phaser.Math.Distance.Between(pointer.x, pointer.y, baseX, baseY) <= 62
      ) {
        this.joystickPointerId = pointer.id;
        this.updateVirtualMove(pointer.x, pointer.y, baseX, baseY);
      }
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joystickPointerId)
        this.updateVirtualMove(pointer.x, pointer.y, baseX, baseY);
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joystickPointerId) {
        this.resetVirtualMove(baseX, baseY);
      }
    });
    this.input.on('pointerupoutside', (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joystickPointerId) {
        this.resetVirtualMove(baseX, baseY);
      }
    });
    this.input.on('gameout', () => this.resetVirtualMove(baseX, baseY));
  }

  private createActionButton(
    x: number,
    y: number,
    radius: number,
    label: string,
    color: number,
    onPress: () => void,
  ): void {
    const button = this.add
      .circle(x, y, radius, color, 0.96)
      .setStrokeStyle(3, 0xffffff, 0.8)
      .setInteractive()
      .setDepth(8);
    this.add
      .text(x, y, label, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(9);
    button.on('pointerup', onPress);
  }

  private updateVirtualMove(
    x: number,
    y: number,
    baseX: number,
    baseY: number,
  ): void {
    const deltaX = x - baseX;
    const deltaY = y - baseY;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 4) {
      this.virtualMove = { x: 0, y: 0 };
      this.joystickKnob?.setPosition(baseX, baseY);
      return;
    }
    const directionX = deltaX / distance;
    const directionY = deltaY / distance;
    const knobDistance = Math.min(distance, 38);
    this.virtualMove = { x: directionX, y: directionY };
    this.joystickKnob?.setPosition(
      baseX + directionX * knobDistance,
      baseY + directionY * knobDistance,
    );
  }

  private resetVirtualMove(baseX: number, baseY: number): void {
    this.joystickPointerId = null;
    this.virtualMove = { x: 0, y: 0 };
    this.joystickKnob?.setPosition(baseX, baseY);
  }

  private readMoveVector(): MoveVector {
    const keyboardMove = {
      x:
        Number(Boolean(this.keys?.right.isDown)) -
        Number(Boolean(this.keys?.left.isDown)),
      y:
        Number(Boolean(this.keys?.down.isDown)) -
        Number(Boolean(this.keys?.up.isDown)),
    };
    return keyboardMove.x !== 0 || keyboardMove.y !== 0
      ? keyboardMove
      : this.virtualMove;
  }

  private refreshPlayerPositions(): void {
    this.engine
      ?.getState()
      .players.forEach((player) =>
        this.playerSprites.get(player.id)?.setPosition(player.x, player.y),
      );
  }

  private refreshSelection(): void {
    const selectedId = this.selection?.getSelectedPlayerId();
    this.playerSprites.forEach((sprite, id) =>
      sprite.setScale(id === selectedId ? 1.28 : 1),
    );
    if (selectedId)
      markMatchControl(
        selectedId,
        this.playerSprites.get(selectedId)?.x ?? 0,
        this.playerSprites.get(selectedId)?.y ?? 0,
        false,
      );
  }

  private refreshScoreboard(): void {
    const state = this.engine?.getState();
    if (!state) return;
    this.scoreText?.setText(
      `GMA  ${state.score.home} - ${state.score.away}  RFC`,
    );
    const totalSeconds = Math.ceil(state.remainingMs / 1_000);
    const minutes = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    this.clockText?.setText(`${minutes}:${seconds}`);
    markMatchScore(
      state.score.home,
      state.score.away,
      totalSeconds,
      state.status,
    );
  }

  private refreshMatchHud(): void {
    const state = this.engine?.getState();
    const selectedId = this.selection?.getSelectedPlayerId();
    if (!state || !selectedId) return;
    const selected = state.players.find(({ id }) => id === selectedId);
    const selectedPlayer = playersData.find(({ id }) => id === selectedId);
    if (!selected) return;

    const scorerLabels = state.goalEvents.map((event) => {
      const player = playersData.find(({ id }) => id === event.playerId);
      return {
        team: event.team,
        label: `${player?.name ?? 'But'} ${event.elapsedSeconds}’`,
      };
    });
    this.homeScorersText?.setText(
      scorerLabels
        .filter(({ team }) => team === 'home')
        .map(({ label }) => label)
        .join('  ·  '),
    );
    this.awayScorersText?.setText(
      scorerLabels
        .filter(({ team }) => team === 'away')
        .map(({ label }) => label)
        .join('  ·  '),
    );
    this.fatigueText?.setText(
      `${selectedPlayer?.name ?? selectedId}  FATIGUE ${Math.round(selected.fatigue)}%`,
    );
    this.fatigueBar?.clear();
    this.fatigueBar?.fillStyle(0x24374b, 1);
    this.fatigueBar?.fillRoundedRect(245, 664, 470, 8, 4);
    this.fatigueBar?.fillStyle(
      selected.fatigue < 25 ? 0xe44c3a : UI_COLORS.gold,
      1,
    );
    this.fatigueBar?.fillRoundedRect(245, 664, 4.7 * selected.fatigue, 8, 4);
    markMatchHud(
      selectedId,
      Math.round(selected.fatigue),
      state.goalEvents.length,
      state.ball.ownerId,
    );
  }
}
