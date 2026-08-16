import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../../domain/services/createInitialGameState';
import { createPreMatchViewModel } from './preMatchViewModel';

describe('createPreMatchViewModel', () => {
  it('resolves the configured context and the saved squad', () => {
    const state = createInitialGameState();
    state.team.formationId = '4-4-2';
    const viewModel = createPreMatchViewModel(state);

    expect(viewModel.weather).toBe('Pluie');
    expect(viewModel.stadium).toBe('Stade Marcel-Dupont');
    expect(viewModel.opponentTeamName).toBe('Rivaux FC');
    expect(viewModel.formation.id).toBe('4-4-2');
    expect(viewModel.startingPlayers).toHaveLength(11);
    expect(viewModel.substitutePlayers).toHaveLength(5);
  });
});
