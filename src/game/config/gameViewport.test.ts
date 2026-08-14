import { describe, expect, it } from 'vitest';

import { GAME_PARENT_ID, GAME_VIEWPORT } from './gameViewport';

describe('game viewport', () => {
  it('uses a 16:9 logical canvas and the configured host element', () => {
    expect(GAME_PARENT_ID).toBe('game-root');
    expect(GAME_VIEWPORT.width / GAME_VIEWPORT.height).toBeCloseTo(16 / 9);
  });
});
