import { describe, expect, it } from 'vitest';

import formationsData from '../../data/formations.json';
import playersData from '../../data/players.json';
import { createInitialGameState } from './createInitialGameState';
import {
  calculateSquadRatings,
  changeFormation,
  swapSubstituteWithStarter,
} from './SquadService';

describe('SquadService', () => {
  it('swaps one substitute with one starter without mutating the state', () => {
    const team = createInitialGameState().team;
    const updated = swapSubstituteWithStarter(team, 'gma-12', 'gma-01');

    expect(updated.startingPlayerIds[0]).toBe('gma-12');
    expect(updated.substitutePlayerIds[0]).toBe('gma-01');
    expect(team.startingPlayerIds[0]).toBe('gma-01');
    expect(
      new Set([...updated.startingPlayerIds, ...updated.substitutePlayerIds])
        .size,
    ).toBe(16);
  });

  it('rejects a player who is not in the expected squad list', () => {
    const team = createInitialGameState().team;

    expect(() => swapSubstituteWithStarter(team, 'rfc-01', 'gma-01')).toThrow();
  });

  it('changes to one of the three configured formations', () => {
    const team = createInitialGameState().team;
    const updated = changeFormation(team, '4-4-2', formationsData);

    expect(formationsData).toHaveLength(3);
    expect(updated.formationId).toBe('4-4-2');
  });

  it('calculates the four sectors and the simple general average', () => {
    const team = createInitialGameState().team;
    const formation = formationsData.find(({ id }) => id === team.formationId);

    expect(formation).toBeDefined();
    const ratings = calculateSquadRatings(team, playersData, formation!);

    expect(ratings).toEqual({
      attack: 49,
      midfield: 48,
      defense: 48,
      goalkeeper: 50,
      overall: 49,
    });
  });

  it('applies the configured penalty when a player is out of position', () => {
    const team = createInitialGameState().team;
    const formation = formationsData.find(({ id }) => id === team.formationId)!;
    const baseline = calculateSquadRatings(team, playersData, formation);
    const swapped = swapSubstituteWithStarter(team, 'gma-12', 'gma-10');
    const penalized = calculateSquadRatings(swapped, playersData, formation);

    expect(penalized.attack).toBeLessThan(baseline.attack);
  });
});
