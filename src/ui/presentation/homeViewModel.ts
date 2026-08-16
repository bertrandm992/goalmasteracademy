import players from '../../data/players.json';
import type { GameState } from '../../domain/models/GameState';

export interface HomePlayerViewModel {
  name: string;
  position: string;
  overall: number;
  speed: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defense: number;
  physical: number;
}

export interface HomeViewModel {
  coins: number;
  divisionName: string;
  divisionPoints: number;
  player: HomePlayerViewModel;
}

export function createHomeViewModel(state: GameState): HomeViewModel {
  const player = players.find(
    (candidate) => candidate.id === state.team.featuredPlayerId,
  );

  if (!player) {
    throw new Error(`Unknown featured player: ${state.team.featuredPlayerId}`);
  }

  return {
    coins: state.inventory.coins,
    divisionName: state.competition.divisionName,
    divisionPoints: state.competition.divisionPoints,
    player: {
      name: player.name,
      position: player.position,
      overall: player.overall,
      speed: player.speed,
      shooting: player.shooting,
      passing: player.passing,
      dribbling: player.dribbling,
      defense: player.defense,
      physical: player.physical,
    },
  };
}
