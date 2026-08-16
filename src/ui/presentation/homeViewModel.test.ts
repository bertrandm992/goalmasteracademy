import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../../domain/services/createInitialGameState';
import { createHomeViewModel } from './homeViewModel';

describe('createHomeViewModel', () => {
  it('maps the saved economy, division and featured player', () => {
    const state = createInitialGameState();
    state.inventory.coins = 725;
    state.competition.divisionPoints = 12;

    const viewModel = createHomeViewModel(state);

    expect(viewModel).toMatchObject({
      coins: 725,
      divisionName: 'Division 2',
      divisionPoints: 12,
      player: {
        name: 'Stanislas',
        position: 'BU',
      },
    });
  });

  it('rejects an unknown featured player', () => {
    const state = createInitialGameState();
    state.team.featuredPlayerId = 'missing-player';

    expect(() => createHomeViewModel(state)).toThrow(
      'Unknown featured player: missing-player',
    );
  });
});
