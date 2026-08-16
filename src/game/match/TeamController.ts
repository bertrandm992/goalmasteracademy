import matchConfig from '../../data/matchConfig.json';
import type { MatchPlayerEntity } from './MatchEngine';
import { MatchEngine, MATCH_FIELD } from './MatchEngine';

export class TeamController {
  public update(
    engine: MatchEngine,
    controlledPlayerId: string,
    deltaMs: number,
  ): void {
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
      if (pressing) engine.tryClaimBall(player.id);
    });
  }

  private updateGoalkeeper(
    engine: MatchEngine,
    player: MatchPlayerEntity,
    deltaMs: number,
  ): void {
    const ball = engine.getState().ball;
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
    engine.tryClaimBall(player.id, 46);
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
