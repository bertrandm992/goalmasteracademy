import Phaser from 'phaser';

import { BootScene } from '../scenes/BootScene';
import { HomeScene } from '../scenes/HomeScene';
import { MenuScene } from '../scenes/MenuScene';
import { MatchScene } from '../scenes/MatchScene';
import { PreMatchScene } from '../scenes/PreMatchScene';
import { QuizScene } from '../scenes/QuizScene';
import { RewardsScene } from '../scenes/RewardsScene';
import { ResultsScene } from '../scenes/ResultsScene';
import { SquadScene } from '../scenes/SquadScene';
import { GAME_PARENT_ID, GAME_VIEWPORT } from './gameViewport';

export function createGameConfig(): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: GAME_PARENT_ID,
    width: GAME_VIEWPORT.width,
    height: GAME_VIEWPORT.height,
    backgroundColor: '#061426',
    scene: [
      BootScene,
      HomeScene,
      MenuScene,
      SquadScene,
      PreMatchScene,
      MatchScene,
      ResultsScene,
      QuizScene,
      RewardsScene,
    ],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_VIEWPORT.width,
      height: GAME_VIEWPORT.height,
    },
    render: {
      antialias: true,
      pixelArt: false,
    },
    input: {
      activePointers: 3,
    },
  };
}
