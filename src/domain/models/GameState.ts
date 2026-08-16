export const GAME_STATE_SCHEMA_VERSION = 1 as const;

export interface PlayerProfileState {
  displayName: string;
  schoolLevel: string;
}

export interface TeamState {
  teamId: string;
  featuredPlayerId: string;
  formationId: string;
  startingPlayerIds: string[];
  substitutePlayerIds: string[];
}

export interface CompetitionState {
  divisionName: string;
  divisionPoints: number;
}

export interface InventoryState {
  coins: number;
  trainingTickets: number;
}

export interface QuizProgressState {
  learnedQuestionIds: string[];
  reviewQuestionIds: string[];
  currentStreak: number;
}

export interface SettingsState {
  soundEnabled: boolean;
}

export interface GameState {
  schemaVersion: typeof GAME_STATE_SCHEMA_VERSION;
  profile: PlayerProfileState;
  team: TeamState;
  competition: CompetitionState;
  inventory: InventoryState;
  quiz: QuizProgressState;
  settings: SettingsState;
}
