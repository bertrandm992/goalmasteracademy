import formationsData from '../../data/formations.json';
import matchConfig from '../../data/matchConfig.json';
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
  anchorX: number;
  anchorY: number;
  fatigue: number;
}

export interface MatchBallState {
  x: number;
  y: number;
  ownerId: string | null;
  velocityX: number;
  velocityY: number;
}

export interface MatchScoreState {
  home: number;
  away: number;
}

export type MatchStatus = 'playing' | 'finished';

export interface MatchGoalEvent {
  team: MatchTeamSide;
  playerId: string | null;
  elapsedSeconds: number;
}

export interface MatchSimulationState {
  players: MatchPlayerEntity[];
  ball: MatchBallState;
  score: MatchScoreState;
  remainingMs: number;
  status: MatchStatus;
  goalEvents: MatchGoalEvent[];
}

export const MATCH_FIELD = Object.freeze({
  x: 50,
  y: 90,
  width: 1180,
  height: 480,
});

export const BALL_RECOVERY_DISTANCE = 115;
export const BALL_STEAL_DISTANCE = 28;
const POSSESSION_PROTECTION_MS = 550;

export class MatchEngine {
  private state: MatchSimulationState;
  private ballRecoveryCooldownMs = 0;
  private lastTouchPlayerId: string | null = null;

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
    if (this.state.ball.ownerId === playerId) return true;
    if (this.ballRecoveryCooldownMs > 0) return false;

    const currentOwner = this.state.players.find(
      ({ id }) => id === this.state.ball.ownerId,
    );
    if (currentOwner?.team === player.team) return false;

    const distance = Math.hypot(
      player.x - this.state.ball.x,
      player.y - this.state.ball.y,
    );
    const claimDistance = currentOwner
      ? Math.min(maximumDistance, BALL_STEAL_DISTANCE)
      : maximumDistance;
    const ballSpeed = Math.hypot(
      this.state.ball.velocityX,
      this.state.ball.velocityY,
    );
    const lastTouchPlayer = this.state.players.find(
      ({ id }) => id === this.lastTouchPlayerId,
    );
    if (
      ballSpeed > matchConfig.passSpeed &&
      lastTouchPlayer?.team === player.team
    ) {
      return false;
    }
    const movingBallClaimDistance =
      ballSpeed > matchConfig.passSpeed
        ? 8
        : ballSpeed > 40
          ? 52
          : claimDistance;
    if (distance > Math.min(claimDistance, movingBallClaimDistance)) {
      return false;
    }

    this.state.ball.ownerId = player.id;
    this.state.ball.x = player.x;
    this.state.ball.y = player.y;
    this.state.ball.velocityX = 0;
    this.state.ball.velocityY = 0;
    this.lastTouchPlayerId = player.id;
    this.ballRecoveryCooldownMs = POSSESSION_PROTECTION_MS;
    return true;
  }

  public releaseBall(x: number, y: number): void {
    this.ballRecoveryCooldownMs = 0;
    this.state.ball = {
      x,
      y,
      ownerId: null,
      velocityX: 0,
      velocityY: 0,
    };
  }

  public pass(
    playerId: string,
    directionX: number,
    directionY: number,
  ): boolean {
    return this.kickBall(
      playerId,
      directionX,
      directionY,
      matchConfig.passSpeed,
    );
  }

  public shoot(
    playerId: string,
    directionX: number,
    directionY: number,
  ): boolean {
    return this.kickBall(
      playerId,
      directionX,
      directionY,
      matchConfig.shotSpeed,
    );
  }

  public update(deltaMs: number): void {
    if (this.state.status === 'finished') return;

    this.ballRecoveryCooldownMs = Math.max(
      0,
      this.ballRecoveryCooldownMs - deltaMs,
    );

    this.state.remainingMs = Math.max(0, this.state.remainingMs - deltaMs);
    if (this.state.remainingMs === 0) this.state.status = 'finished';

    const ball = this.state.ball;
    if (ball.ownerId !== null) return;

    const seconds = deltaMs / 1_000;
    ball.x += ball.velocityX * seconds;
    ball.y += ball.velocityY * seconds;
    const friction = Math.pow(matchConfig.ballFrictionPerSecond, seconds);
    ball.velocityX *= friction;
    ball.velocityY *= friction;
    this.resolveBallBounds();
  }

  public finishMatch(): void {
    this.state.remainingMs = 0;
    this.state.status = 'finished';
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

  public consumeFatigue(playerId: string, amount: number): void {
    const player = this.state.players.find(({ id }) => id === playerId);
    if (!player) return;
    player.fatigue = Math.max(0, player.fatigue - Math.max(0, amount));
  }

  private kickBall(
    playerId: string,
    directionX: number,
    directionY: number,
    speed: number,
  ): boolean {
    if (this.state.ball.ownerId !== playerId) return false;
    const length = Math.hypot(directionX, directionY) || 1;
    this.state.ball.ownerId = null;
    this.state.ball.velocityX = (directionX / length) * speed;
    this.state.ball.velocityY = (directionY / length) * speed;
    this.lastTouchPlayerId = playerId;
    this.ballRecoveryCooldownMs = 320;
    return true;
  }

  private resolveBallBounds(): void {
    const ball = this.state.ball;
    const left = MATCH_FIELD.x;
    const right = MATCH_FIELD.x + MATCH_FIELD.width;
    const top = MATCH_FIELD.y;
    const bottom = MATCH_FIELD.y + MATCH_FIELD.height;
    const centerY = MATCH_FIELD.y + MATCH_FIELD.height / 2;
    const insideGoal = Math.abs(ball.y - centerY) <= matchConfig.goalHalfHeight;

    if (ball.x > right && insideGoal) {
      this.state.score.home += 1;
      this.recordGoal('home');
      this.resetBall();
      return;
    }
    if (ball.x < left && insideGoal) {
      this.state.score.away += 1;
      this.recordGoal('away');
      this.resetBall();
      return;
    }

    if (ball.x < left || ball.x > right) {
      ball.x = Math.min(right, Math.max(left, ball.x));
      ball.velocityX *= -0.45;
    }
    if (ball.y < top || ball.y > bottom) {
      ball.y = Math.min(bottom, Math.max(top, ball.y));
      ball.velocityY *= -0.45;
    }
  }

  private resetBall(): void {
    this.ballRecoveryCooldownMs = 350;
    this.state.ball = {
      x: MATCH_FIELD.x + MATCH_FIELD.width / 2,
      y: MATCH_FIELD.y + MATCH_FIELD.height / 2,
      ownerId: null,
      velocityX: 0,
      velocityY: 0,
    };
  }

  private recordGoal(team: MatchTeamSide): void {
    this.state.goalEvents.push({
      team,
      playerId: this.lastTouchPlayerId,
      elapsedSeconds: Math.round(
        matchConfig.matchDurationSeconds - this.state.remainingMs / 1_000,
      ),
    });
    this.lastTouchPlayerId = null;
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
      velocityX: 0,
      velocityY: 0,
    },
    score: { home: 0, away: 0 },
    remainingMs: matchConfig.matchDurationSeconds * 1_000,
    status: 'playing',
    goalEvents: [],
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

    const x =
      team === 'home'
        ? homeX
        : MATCH_FIELD.x + MATCH_FIELD.width - (homeX - MATCH_FIELD.x);
    const y = MATCH_FIELD.y + 30 + (slot.x / 100) * (MATCH_FIELD.height - 60);

    return {
      id,
      team,
      role: slot.role,
      x,
      y,
      anchorX: x,
      anchorY: y,
      fatigue: 100,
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
