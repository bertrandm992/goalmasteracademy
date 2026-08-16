import formationsData from '../../data/formations.json';
import playersData from '../../data/players.json';
import preMatchData from '../../data/preMatch.json';
import teamsData from '../../data/teams.json';
import type { Formation } from '../../domain/models/Formation';
import type { Player } from '../../domain/models/Player';
import type { GameState } from '../../domain/models/GameState';

export interface PreMatchViewModel {
  weather: string;
  temperatureC: number;
  stadium: string;
  playerTeamName: string;
  opponentTeamName: string;
  formation: Formation;
  startingPlayers: Player[];
  substitutePlayers: Player[];
}

export function createPreMatchViewModel(state: GameState): PreMatchViewModel {
  const playerTeam = teamsData.find(({ id }) => id === state.team.teamId);
  const opponentTeam = teamsData.find(
    ({ id }) => id === preMatchData.opponentTeamId,
  );
  const formation = formationsData.find(
    ({ id }) => id === state.team.formationId,
  );

  if (!playerTeam || !opponentTeam || !formation) {
    throw new Error('Pre-match fixture data is incomplete.');
  }

  return {
    weather: preMatchData.weather,
    temperatureC: preMatchData.temperatureC,
    stadium: preMatchData.stadium,
    playerTeamName: playerTeam.name,
    opponentTeamName: opponentTeam.name,
    formation,
    startingPlayers: resolvePlayers(state.team.startingPlayerIds),
    substitutePlayers: resolvePlayers(state.team.substitutePlayerIds),
  };
}

function resolvePlayers(playerIds: readonly string[]): Player[] {
  return playerIds.map((playerId) => {
    const player = playersData.find(({ id }) => id === playerId);

    if (!player) {
      throw new Error(`Unknown player in pre-match lineup: ${playerId}`);
    }

    return player;
  });
}
