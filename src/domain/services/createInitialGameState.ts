import teams from '../../data/teams.json';
import { GAME_STATE_SCHEMA_VERSION, type GameState } from '../models/GameState';

export function createInitialGameState(): GameState {
  const initialTeam = teams.find((team) => team.isPlayerTeam);

  if (!initialTeam) {
    throw new Error('The fixture data must define one player team.');
  }

  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    profile: {
      displayName: 'Joueur',
      schoolLevel: 'CM2',
    },
    team: {
      teamId: initialTeam.id,
      featuredPlayerId: initialTeam.featuredPlayerId,
      formationId: initialTeam.formationId,
      startingPlayerIds: [...initialTeam.startingPlayerIds],
      substitutePlayerIds: [...initialTeam.substitutePlayerIds],
    },
    competition: {
      divisionName: initialTeam.divisionName,
      divisionPoints: 0,
    },
    inventory: {
      coins: 500,
      trainingTickets: 0,
    },
    quiz: {
      learnedQuestionIds: [],
      reviewQuestionIds: [],
      currentStreak: 0,
    },
    settings: {
      soundEnabled: true,
    },
  };
}
