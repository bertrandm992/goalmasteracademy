import { describe, expect, it } from 'vitest';

import { createInitialGameState } from '../../domain/services/createInitialGameState';
import { MatchEngine } from './MatchEngine';
import { PlayerSelection } from './PlayerSelection';

describe('PlayerSelection', () => {
  it('selects the closest home player and cycles only through teammates', () => {
    const state = new MatchEngine(createInitialGameState()).getState();
    const selection = new PlayerSelection(state);
    const initialId = selection.getSelectedPlayerId();
    const nextId = selection.selectNext(state);

    expect(state.players.find(({ id }) => id === initialId)?.team).toBe('home');
    expect(nextId).not.toBe(initialId);
    expect(state.players.find(({ id }) => id === nextId)?.team).toBe('home');
    expect(selection.selectBest(state)).toBe(initialId);
  });
});
