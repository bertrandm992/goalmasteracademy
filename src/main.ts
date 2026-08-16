import Phaser from 'phaser';

import { createGameConfig } from './game/config/gameConfig';
import { LocalStorageSaveRepository } from './persistence/LocalStorageSaveRepository';
import { loadOrCreateGameState } from './persistence/loadOrCreateGameState';
import './styles.css';

const saveRepository = new LocalStorageSaveRepository(window.localStorage);
const gameState = loadOrCreateGameState(saveRepository);
const game = new Phaser.Game(createGameConfig());

game.registry.set('gameState', gameState);
game.registry.set('saveRepository', saveRepository);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game.destroy(true);
  });
}
