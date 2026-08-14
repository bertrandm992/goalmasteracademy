import Phaser from 'phaser';

import { createGameConfig } from './game/config/gameConfig';
import './styles.css';

const game = new Phaser.Game(createGameConfig());

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game.destroy(true);
  });
}
