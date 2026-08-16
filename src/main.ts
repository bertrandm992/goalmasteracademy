import Phaser from 'phaser';

import { createGameConfig } from './game/config/gameConfig';
import { registerGameServices } from './game/state/gameRegistry';
import { LocalStorageSaveRepository } from './persistence/LocalStorageSaveRepository';
import { loadOrCreateGameState } from './persistence/loadOrCreateGameState';
import './styles.css';

const saveRepository = new LocalStorageSaveRepository(window.localStorage);
const gameState = loadOrCreateGameState(saveRepository);
const game = new Phaser.Game(createGameConfig());

registerGameServices(game, gameState, saveRepository);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game.destroy(true);
  });
}
