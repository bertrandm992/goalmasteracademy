import { GAME_PARENT_ID } from '../config/gameViewport';

export function markCurrentScene(sceneKey: string): void {
  document.getElementById(GAME_PARENT_ID)?.setAttribute('data-scene', sceneKey);
}

export function markMenuSelection(destinationId: string | null): void {
  const gameRoot = document.getElementById(GAME_PARENT_ID);

  if (destinationId === null) {
    gameRoot?.removeAttribute('data-menu-selection');
    return;
  }

  gameRoot?.setAttribute('data-menu-selection', destinationId);
}

export function markSquadSelection(playerId: string | null): void {
  setMarker('data-squad-selection', playerId);
}

export function markSquadFormation(formationId: string): void {
  setMarker('data-squad-formation', formationId);
}

export function markSquadSwap(swap: string): void {
  setMarker('data-squad-swap', swap);
}

export function markPreMatchContext(
  weather: string,
  stadium: string,
  opponent: string,
): void {
  setMarker('data-prematch-weather', weather);
  setMarker('data-prematch-stadium', stadium);
  setMarker('data-prematch-opponent', opponent);
}

export function markMatchWorld(
  playerCount: number,
  ballValid: boolean,
  cameraFollowing: boolean,
): void {
  setMarker('data-match-player-count', String(playerCount));
  setMarker('data-match-ball-valid', String(ballValid));
  setMarker('data-match-camera-following', String(cameraFollowing));
}

export function markMatchControl(
  playerId: string,
  x: number,
  y: number,
  sprinting: boolean,
): void {
  setMarker('data-match-selected-player', playerId);
  setMarker('data-match-selected-x', x.toFixed(1));
  setMarker('data-match-selected-y', y.toFixed(1));
  setMarker('data-match-sprinting', String(sprinting));
}

export function markMatchScore(
  home: number,
  away: number,
  remainingSeconds: number,
  status: string,
): void {
  setMarker('data-match-score', `${home}-${away}`);
  setMarker('data-match-clock', String(remainingSeconds));
  setMarker('data-match-status', status);
}

export function markMatchAi(
  active: boolean,
  goalkeeperAutomatic: boolean,
): void {
  setMarker('data-match-ai-active', String(active));
  setMarker('data-match-goalkeeper-automatic', String(goalkeeperAutomatic));
}

export function markMatchHud(
  playerId: string,
  fatigue: number,
  scorerCount: number,
  ballOwnerId: string | null,
): void {
  setMarker('data-match-fatigue-player', playerId);
  setMarker('data-match-fatigue', String(fatigue));
  setMarker('data-match-scorer-count', String(scorerCount));
  setMarker('data-match-ball-owner', ballOwnerId ?? 'free');
}

export function markResults(
  home: number,
  away: number,
  scorerCount: number,
): void {
  setMarker('data-results-score', `${home}-${away}`);
  setMarker('data-results-scorer-count', String(scorerCount));
}

export function markQuizState(
  questionIndex: number,
  status: string,
  streak: number,
  correctChoice: number | null,
): void {
  setMarker('data-quiz-index', String(questionIndex + 1));
  setMarker('data-quiz-status', status);
  setMarker('data-quiz-streak', String(streak));
  setMarker(
    'data-quiz-correct-choice',
    correctChoice === null ? null : String(correctChoice),
  );
}

export function markQuizComplete(
  correctAnswers: number,
  totalQuestions: number,
  coinsEarned: number,
  ticketsEarned: number,
): void {
  setMarker('data-quiz-status', 'complete');
  setMarker('data-quiz-score', `${correctAnswers}-${totalQuestions}`);
  setMarker('data-quiz-coins', String(coinsEarned));
  setMarker('data-quiz-tickets', String(ticketsEarned));
  setMarker('data-quiz-correct-choice', null);
}

export function markRewards(
  correctAnswers: number,
  totalQuestions: number,
  coinsEarned: number,
  ticketsEarned: number,
  totalCoins: number,
): void {
  setMarker('data-rewards-score', `${correctAnswers}-${totalQuestions}`);
  setMarker('data-rewards-coins', String(coinsEarned));
  setMarker('data-rewards-tickets', String(ticketsEarned));
  setMarker('data-rewards-total-coins', String(totalCoins));
}

function setMarker(attribute: string, value: string | null): void {
  const gameRoot = document.getElementById(GAME_PARENT_ID);

  if (value === null) {
    gameRoot?.removeAttribute(attribute);
    return;
  }

  gameRoot?.setAttribute(attribute, value);
}
