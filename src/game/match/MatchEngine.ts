import formationsData from '../../data/formations.json';
import teamsData from '../../data/teams.json';
import type { Formation } from '../../domain/models/Formation';
import type { GameState } from '../../domain/models/GameState';

export type MatchTeamSide = 'home' | 'away';

export interface MatchPlayerEntity {
  id: string;
  team: MatchTeamSide;
  role: string;
  x: number;
  y: number;
}

export interface MatchBallState {
  x: number;
  y: number;
  ownerId: string | null;
}

export interface MatchSimulationState {
  players: MatchPlayerEntity[];
  ball: MatchBallState;
}

export const MATCH_FIELD = Object.freeze({
  x: 70,
  y: 82,
  width: 1140,
  height: 570,
});

export const BALL_RECOVERY_DISTANCE = 115;

export class MatchEngine {
  private state: MatchSimulationState;

  public constructor(gameState: GameState) {
    this.state = createMatchSimulation(gameState);
  }

  public getState(): Readonly<MatchSimulationState> {
    return this.state;
  }

  public tryClaimBall(
    playerId: string,
    maximumDistance = BALL_RECOVERY_DISTANCE,
  ): boolean {
    const player = this.state.players.find(({ id }) => id === playerId);

    if (!player) return false;

    const distance = Math.hypot(
      player.x - this.state.ball.x,
      player.y - this.state.ball.y,
    );
    if (distance > maximumDistance) return false;

    this.state.ball.ownerId = player.id;
    this.state.ball.x = player.x;
    this.state.ball.y = player.y;
    return true;
  }

  public releaseBall(x: number, y: number): void {
    this.state = { ...this.state, ball: { x, y, ownerId: null } };
  }

  public movePlayer(playerId: string, deltaX: number, deltaY: number): void {
    const player = this.state.players.find(({ id }) => id === playerId);
    if (!player) return;

    player.x = clamp(
      player.x + deltaX,
      MATCH_FIELD.x + 20,
      MATCH_FIELD.x + MATCH_FIELD.width - 20,
    );
    player.y = clamp(
      player.y + deltaY,
      MATCH_FIELD.y + 20,
      MATCH_FIELD.y + MATCH_FIELD.height - 20,
    );

    if (this.state.ball.ownerId === playerId) {
      this.state.ball.x = player.x;
      this.state.ball.y = player.y;
    }
  }
}

export function createMatchSimulation(
  gameState: GameState,
): MatchSimulationState {
  const opponent = teamsData.find(({ isPlayerTeam }) => !isPlayerTeam);
  if (!opponent)
    throw new Error('The match fixtures must include an opponent.');

  const homePlayers = createTeamEntities(
    gameState.team.startingPlayerIds,
    getFormation(gameState.team.formationId),
    'home',
  );
  const awayPlayers = createTeamEntities(
    opponent.startingPlayerIds,
    getFormation(opponent.formationId),
    'away',
  );

  return {
    players: [...homePlayers, ...awayPlayers],
    ball: {
      x: MATCH_FIELD.x + MATCH_FIELD.width / 2,
      y: MATCH_FIELD.y + MATCH_FIELD.height / 2,
      ownerId: null,
    },
  };
}

function createTeamEntities(
  playerIds: readonly string[],
  formation: Formation,
  team: MatchTeamSide,
): MatchPlayerEntity[] {
  return playerIds.map((id, index) => {
    const slot = formation.slots[index];
    if (!slot)
      throw new Error('Every match player must have a formation slot.');

    const depth = (100 - slot.y) / 100;
    const homeX = MATCH_FIELD.x + 70 + depth * (MATCH_FIELD.width * 0.42);

    return {
      id,
      team,
      role: slot.role,
      x:
        team === 'home'
          ? homeX
          : MATCH_FIELD.x + MATCH_FIELD.width - (homeX - MATCH_FIELD.x),
      y: MATCH_FIELD.y + 30 + (slot.x / 100) * (MATCH_FIELD.height - 60),
    };
  });
}

function getFormation(formationId: string): Formation {
  const formation = formationsData.find(({ id }) => id === formationId);
  if (!formation) throw new Error(`Unknown formation: ${formationId}`);
  return formation;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
