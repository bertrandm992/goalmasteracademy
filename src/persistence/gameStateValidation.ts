import {
  GAME_STATE_SCHEMA_VERSION,
  type GameState,
} from '../domain/models/GameState';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0;
}

export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value) || value.schemaVersion !== GAME_STATE_SCHEMA_VERSION) {
    return false;
  }

  const { profile, team, competition, inventory, quiz, settings } = value;

  return (
    isRecord(profile) &&
    typeof profile.displayName === 'string' &&
    typeof profile.schoolLevel === 'string' &&
    isRecord(team) &&
    typeof team.teamId === 'string' &&
    typeof team.featuredPlayerId === 'string' &&
    typeof team.formationId === 'string' &&
    isStringArray(team.startingPlayerIds) &&
    isStringArray(team.substitutePlayerIds) &&
    isRecord(competition) &&
    typeof competition.divisionName === 'string' &&
    isNonNegativeInteger(competition.divisionPoints) &&
    isRecord(inventory) &&
    isNonNegativeInteger(inventory.coins) &&
    isNonNegativeInteger(inventory.trainingTickets) &&
    isRecord(quiz) &&
    isStringArray(quiz.learnedQuestionIds) &&
    isStringArray(quiz.reviewQuestionIds) &&
    isNonNegativeInteger(quiz.currentStreak) &&
    isRecord(settings) &&
    typeof settings.soundEnabled === 'boolean'
  );
}
