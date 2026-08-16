import matchConfig from '../../data/matchConfig.json';
import type { MatchPlayerEntity } from './MatchEngine';
import { MatchEngine, MATCH_FIELD } from './MatchEngine';

export class TeamController {
  private aiShotCooldownMs = 0;

  public update(
    engine: MatchEngine,
    controlledPlayerId: string,
    deltaMs: number,
  ): void {
    this.aiShotCooldownMs = Math.max(0, this.aiShotCooldownMs - deltaMs);
    const state = engine.getState();
    const outfieldPlayers = state.players.filter(({ role }) => role !== 'G');
    const closestByTeam = new Map(
      (['home', 'away'] as const).map((team) => [
        team,
        this.closestToBall(
          outfieldPlayers.filter((player) => player.team === team),
          state.ball.x,
          state.ball.y,
        )?.id,
      ]),
    );

    state.players.forEach((player) => {
      if (player.id === controlledPlayerId) return;
      if (player.role === 'G') {
        this.updateGoalkeeper(engine, player, deltaMs);
        return;
      }

      const ownsBall = state.ball.ownerId === player.id;
      const pressing = closestByTeam.get(player.team) === player.id;
      const distanceToBall = Math.hypot(
        player.x - state.ball.x,
        player.y - state.ball.y,
      );
      let targetX = player.anchorX;
      let targetY = player.anchorY;

      if (ownsBall && this.tryUseBall(engine, player)) {
        return;
      }

      if (ownsBall) {
        targetX =
          player.team === 'home'
            ? MATCH_FIELD.x + MATCH_FIELD.width
            : MATCH_FIELD.x;
        targetY = MATCH_FIELD.y + MATCH_FIELD.height / 2;
      } else if (pressing && distanceToBall <= matchConfig.aiPressureDistance) {
        targetX = state.ball.x;
        targetY = state.ball.y;
      } else {
        targetX +=
          (state.ball.x - MATCH_FIELD.x - MATCH_FIELD.width / 2) * 0.08;
        targetY += (state.ball.y - player.anchorY) * 0.12;
      }

      this.moveToward(
        engine,
        player,
        targetX,
        targetY,
        matchConfig.aiPlayerSpeed,
        deltaMs,
      );
      if (ownsBall && this.tryUseBall(engine, player)) return;
      if (pressing && !ownsBall) engine.tryClaimBall(player.id);
    });
  }

  private updateGoalkeeper(
    engine: MatchEngine,
    player: MatchPlayerEntity,
    deltaMs: number,
  ): void {
    const ball = engine.getState().ball;
    if (ball.ownerId === player.id) {
      const directionX = player.team === 'home' ? 1 : -1;
      engine.pass(
        player.id,
        directionX,
        (MATCH_FIELD.y + MATCH_FIELD.height / 2 - player.y) * 0.01,
      );
      return;
    }
    const targetY = Math.min(
      player.anchorY + matchConfig.goalHalfHeight,
      Math.max(player.anchorY - matchConfig.goalHalfHeight, ball.y),
    );
    this.moveToward(
      engine,
      player,
      player.anchorX,
      targetY,
      matchConfig.goalkeeperSpeed,
      deltaMs,
    );
    const ballSpeed = Math.hypot(ball.velocityX, ball.velocityY);
    const claimDistance =
      ballSpeed > matchConfig.passSpeed ? 14 : BALL_GOALKEEPER_CLAIM_DISTANCE;
    engine.tryClaimBall(player.id, claimDistance);
  }

  private tryUseBall(engine: MatchEngine, player: MatchPlayerEntity): boolean {
    const state = engine.getState();
    const goalX =
      player.team === 'home'
        ? MATCH_FIELD.x + MATCH_FIELD.width
        : MATCH_FIELD.x;
    const goalY = MATCH_FIELD.y + MATCH_FIELD.height / 2;
    const distanceToGoal = Math.abs(goalX - player.x);

    if (
      distanceToGoal <= matchConfig.aiShotDistance &&
      this.aiShotCooldownMs === 0
    ) {
      const shotTargetY =
        player.y <= goalY
          ? goalY + matchConfig.goalHalfHeight * 0.95
          : goalY - matchConfig.goalHalfHeight * 0.95;
      const shot = engine.shoot(
        player.id,
        goalX - player.x,
        shotTargetY - player.y,
      );
      if (shot) this.aiShotCooldownMs = matchConfig.aiShotCooldownMs;
      return shot;
    }

    const nearestOpponentDistance = Math.min(
      ...state.players
        .filter(({ team }) => team !== player.team)
        .map((opponent) =>
          Math.hypot(opponent.x - player.x, opponent.y - player.y),
        ),
    );
    if (nearestOpponentDistance > matchConfig.aiPassPressureDistance) {
      return false;
    }

    const forwardTeammate = state.players
      .filter(
        (teammate) =>
          teammate.team === player.team &&
          teammate.id !== player.id &&
          teammate.role !== 'G' &&
          (player.team === 'home'
            ? teammate.x > player.x + 20
            : teammate.x < player.x - 20),
      )
      .sort((left, right) =>
        player.team === 'home' ? right.x - left.x : left.x - right.x,
      )[0];

    return forwardTeammate
      ? engine.pass(
          player.id,
          forwardTeammate.x - player.x,
          forwardTeammate.y - player.y,
        )
      : false;
  }

  private moveToward(
    engine: MatchEngine,
    player: MatchPlayerEntity,
    targetX: number,
    targetY: number,
    speed: number,
    deltaMs: number,
  ): void {
    const deltaX = targetX - player.x;
    const deltaY = targetY - player.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < 0.5) return;
    const step = Math.min(distance, speed * (deltaMs / 1_000));
    engine.movePlayer(
      player.id,
      (deltaX / distance) * step,
      (deltaY / distance) * step,
    );
  }

  private closestToBall(
    players: readonly MatchPlayerEntity[],
    ballX: number,
    ballY: number,
  ): MatchPlayerEntity | undefined {
    return [...players].sort(
      (left, right) =>
        Math.hypot(left.x - ballX, left.y - ballY) -
        Math.hypot(right.x - ballX, right.y - ballY),
    )[0];
  }
}

const BALL_GOALKEEPER_CLAIM_DISTANCE = 28;
