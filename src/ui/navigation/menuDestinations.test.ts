import { describe, expect, it } from 'vitest';

import { MENU_DESTINATIONS } from './menuDestinations';

describe('MENU_DESTINATIONS', () => {
  it('keeps the eight destinations in the validated UX order', () => {
    expect(MENU_DESTINATIONS.map((destination) => destination.id)).toEqual([
      'match',
      'training',
      'squad',
      'competitions',
      'market',
      'packs',
      'club',
      'trophies',
    ]);
  });

  it('only enables Match and Équipe during B1-02', () => {
    expect(
      MENU_DESTINATIONS.filter((destination) => destination.enabled).map(
        (destination) => destination.id,
      ),
    ).toEqual(['match', 'squad']);
    expect(MENU_DESTINATIONS[1]?.id).toBe('training');
  });
});
