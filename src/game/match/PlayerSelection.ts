import type { MatchPlayerEntity, MatchSimulationState } from './MatchEngine';

export class PlayerSelection {
  private selectedPlayerId: string;

  public constructor(state: Readonly<MatchSimulationState>) {
    const first = this.rankHomePlayers(state)[0];
    if (!first) throw new Error('A controllable home player is required.');
    this.selectedPlayerId = first.id;
  }

  public getSelectedPlayerId(): string {
    return this.selectedPlayerId;
  }

  public selectBest(state: Readonly<MatchSimulationState>): string {
    const best = this.rankHomePlayers(state)[0];
    if (best) this.selectedPlayerId = best.id;
    return this.selectedPlayerId;
  }

  public selectNext(state: Readonly<MatchSimulationState>): string {
    const homePlayers = state.players.filter(({ team }) => team === 'home');
    const currentIndex = homePlayers.findIndex(
      ({ id }) => id === this.selectedPlayerId,
    );
    const next = homePlayers[(currentIndex + 1) % homePlayers.length];
    if (next) this.selectedPlayerId = next.id;
    return this.selectedPlayerId;
  }

  private rankHomePlayers(
    state: Readonly<MatchSimulationState>,
  ): MatchPlayerEntity[] {
    return state.players
      .filter(({ team }) => team === 'home')
      .sort(
        (left, right) =>
          Math.hypot(left.x - state.ball.x, left.y - state.ball.y) -
          Math.hypot(right.x - state.ball.x, right.y - state.ball.y),
      );
  }
}
