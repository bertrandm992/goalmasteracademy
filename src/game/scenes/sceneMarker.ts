import { GAME_PARENT_ID } from '../config/gameViewport';

export function markCurrentScene(sceneKey: string): void {
  document.getElementById(GAME_PARENT_ID)?.setAttribute('data-scene', sceneKey);
}

export function markMenuSelection(destinationId: string | null): void {
  const gameRoot = document.getElementById(GAME_PARENT_ID);

  if (destinationId === null) {
    gameRoot?.removeAttribute('data-menu-selection');
    return;
  }

  gameRoot?.setAttribute('data-menu-selection', destinationId);
}
