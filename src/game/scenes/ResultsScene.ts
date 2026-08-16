import Phaser from 'phaser';

import playersData from '../../data/players.json';
import type { MatchGoalEvent, MatchScoreState } from '../match/MatchEngine';
import { createTextButton } from '../../ui/components/createTextButton';
import { UI_COLORS, UI_FONT } from '../../ui/theme';
import { markCurrentScene, markResults } from './sceneMarker';

export interface ResultsSceneData {
  score: MatchScoreState;
  goalEvents: MatchGoalEvent[];
}

export class ResultsScene extends Phaser.Scene {
  public constructor() {
    super('Results');
  }

  public create(data: ResultsSceneData): void {
    const score = data.score ?? { home: 0, away: 0 };
    const events = data.goalEvents ?? [];
    markCurrentScene('Results');
    markResults(score.home, score.away, events.length);
    this.cameras.main.setBackgroundColor(UI_COLORS.backgroundSecondary);
    this.add.rectangle(640, 360, 1280, 720, UI_COLORS.backgroundSecondary, 1);
    this.add
      .text(640, 85, 'COUP DE SIFFLET FINAL', {
        color: '#f8c43a',
        fontFamily: UI_FONT,
        fontSize: '28px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(640, 230, `${score.home}  -  ${score.away}`, {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '124px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(360, 350, 'GOAL MASTER ACADEMY', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '22px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(920, 350, 'RIVAUX FC', {
        color: '#ffffff',
        fontFamily: UI_FONT,
        fontSize: '22px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.drawScorers(events, 'home', 360);
    this.drawScorers(events, 'away', 920);

    createTextButton(this, {
      x: 640,
      y: 610,
      width: 380,
      height: 70,
      label: 'CONTINUER VERS LE QUIZ  →',
      fillColor: UI_COLORS.goldDark,
      hoverColor: UI_COLORS.gold,
      textColor: '#081526',
      fontSize: 21,
      onPress: () => this.scene.start('Quiz'),
    });
  }

  private drawScorers(
    events: readonly MatchGoalEvent[],
    team: 'home' | 'away',
    x: number,
  ): void {
    const labels = events
      .filter((event) => event.team === team)
      .map((event) => {
        const player = playersData.find(({ id }) => id === event.playerId);
        return `⚽ ${player?.name ?? 'But'}  ${event.elapsedSeconds}’`;
      });
    this.add
      .text(x, 405, labels.length > 0 ? labels.join('\n') : 'Aucun but', {
        align: 'center',
        color: labels.length > 0 ? '#cbd8e6' : '#72859a',
        fontFamily: UI_FONT,
        fontSize: '18px',
        lineSpacing: 10,
      })
      .setOrigin(0.5, 0);
  }
}
