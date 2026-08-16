import { expect, test, type Page } from '@playwright/test';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

async function clickCanvasPoint(
  page: Page,
  x: number,
  y: number,
): Promise<void> {
  const canvas = page.locator('#game-root canvas');
  const box = await canvas.boundingBox();

  if (!box) {
    throw new Error('The Phaser canvas must be visible before clicking it.');
  }

  await page.mouse.click(
    box.x + (x / LOGICAL_WIDTH) * box.width,
    box.y + (y / LOGICAL_HEIGHT) * box.height,
  );
}

test('launches the Phaser canvas', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Goal Master Academy');
  await expect(page.locator('#game-root canvas')).toBeVisible();
  await expect(page.locator('#game-root')).toHaveAttribute(
    'data-scene',
    'Home',
  );
});

test('creates and preserves the versioned local save', async ({ page }) => {
  const storageKey = 'goal-master-academy.save';
  await page.goto('/');

  const initialState = await page.evaluate((key) => {
    const serializedState = window.localStorage.getItem(key);
    return serializedState === null ? null : JSON.parse(serializedState);
  }, storageKey);

  expect(initialState).toMatchObject({
    schemaVersion: 1,
    inventory: { coins: 500, trainingTickets: 0 },
  });

  await page.evaluate(
    ({ key, coins }) => {
      const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
      state.inventory.coins = coins;
      window.localStorage.setItem(key, JSON.stringify(state));
    },
    { key: storageKey, coins: 725 },
  );
  await page.reload();

  const reloadedCoins = await page.evaluate((key) => {
    const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return state.inventory.coins;
  }, storageKey);

  expect(reloadedCoins).toBe(725);
});

test('navigates from Accueil to Menu and back', async ({ page }) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await expect(gameRoot).toHaveAttribute('data-scene', 'Home');

  await clickCanvasPoint(page, 1125, 625);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Menu');

  await clickCanvasPoint(page, 640, 650);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Home');
});

test('keeps disabled destinations inactive and opens Équipe', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Menu');

  await clickCanvasPoint(page, 483, 210);
  await expect(gameRoot).not.toHaveAttribute('data-menu-selection');

  await clickCanvasPoint(page, 796, 210);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Squad');
  await expect(gameRoot).toHaveAttribute('data-squad-formation', '4-3-3');
});

test('changes formation and persists a substitute swap', async ({ page }) => {
  const storageKey = 'goal-master-academy.save';
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 796, 210);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Squad');

  await clickCanvasPoint(page, 1065, 258);
  await expect(gameRoot).toHaveAttribute('data-squad-formation', '4-4-2');

  await clickCanvasPoint(page, 255, 642);
  await expect(gameRoot).toHaveAttribute('data-squad-selection', 'gma-12');
  await clickCanvasPoint(page, 445, 520);
  await expect(gameRoot).toHaveAttribute('data-squad-swap', 'gma-12:gma-01');

  const savedTeam = await page.evaluate((key) => {
    const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return state.team;
  }, storageKey);

  expect(savedTeam.formationId).toBe('4-4-2');
  expect(savedTeam.startingPlayerIds[0]).toBe('gma-12');
  expect(savedTeam.substitutePlayerIds[0]).toBe('gma-01');

  await page.reload();
  const reloadedTeam = await page.evaluate((key) => {
    const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return state.team;
  }, storageKey);

  expect(reloadedTeam.formationId).toBe('4-4-2');
  expect(reloadedTeam.startingPlayerIds[0]).toBe('gma-12');
});

test('opens the pre-match presentation and launches the match', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);

  await expect(gameRoot).toHaveAttribute('data-scene', 'PreMatch');
  await expect(gameRoot).toHaveAttribute('data-prematch-weather', 'Pluie');
  await expect(gameRoot).toHaveAttribute(
    'data-prematch-stadium',
    'Stade Marcel-Dupont',
  );
  await expect(gameRoot).toHaveAttribute('data-prematch-opponent', 'Rivaux FC');

  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');
  await expect(gameRoot).toHaveAttribute('data-match-player-count', '22');
  await expect(gameRoot).toHaveAttribute('data-match-ball-valid', 'true');
  await expect(gameRoot).toHaveAttribute('data-match-camera-following', 'true');
  await expect(gameRoot).toHaveAttribute('data-match-score', '0-0');
  await expect(gameRoot).toHaveAttribute('data-match-status', 'playing');
  await expect(gameRoot).toHaveAttribute('data-match-ai-active', 'true');
  await expect(gameRoot).toHaveAttribute(
    'data-match-goalkeeper-automatic',
    'true',
  );
  const clock = Number(await gameRoot.getAttribute('data-match-clock'));
  expect(clock).toBeGreaterThan(0);
  expect(clock).toBeLessThanOrEqual(90);
  await expect(gameRoot).toHaveAttribute('data-match-fatigue', '100');
  await expect(gameRoot).toHaveAttribute('data-match-scorer-count', '0');
  const selectedPlayer = await gameRoot.getAttribute(
    'data-match-selected-player',
  );
  await expect(gameRoot).toHaveAttribute(
    'data-match-ball-owner',
    selectedPlayer ?? '',
  );
  await page.waitForTimeout(250);
  await expect(gameRoot).toHaveAttribute(
    'data-match-ball-owner',
    selectedPlayer ?? '',
  );
});

test('moves the selected player, sprints and changes selection', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');

  const initialPlayer = await gameRoot.getAttribute(
    'data-match-selected-player',
  );
  const initialX = Number(await gameRoot.getAttribute('data-match-selected-x'));
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(250);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');

  const movedX = Number(await gameRoot.getAttribute('data-match-selected-x'));
  expect(movedX).toBeGreaterThan(initialX);

  await page.keyboard.press('Space');
  await expect(gameRoot).not.toHaveAttribute(
    'data-match-selected-player',
    initialPlayer ?? '',
  );
});

test('moves the selected player with a held virtual joystick', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');

  const initialX = Number(await gameRoot.getAttribute('data-match-selected-x'));
  const canvas = page.locator('#game-root canvas');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('The match canvas must be visible.');
  const point = (x: number, y: number) => ({
    x: box.x + (x / LOGICAL_WIDTH) * box.width,
    y: box.y + (y / LOGICAL_HEIGHT) * box.height,
  });
  const joystick = point(110, 635);
  const joystickRight = point(155, 635);

  await page.mouse.move(joystick.x, joystick.y);
  await page.mouse.down();
  await page.mouse.move(joystickRight.x, joystickRight.y, { steps: 5 });
  await page.waitForTimeout(350);
  await page.mouse.up();

  const movedX = Number(await gameRoot.getAttribute('data-match-selected-x'));
  expect(movedX).toBeGreaterThan(initialX + 10);
});

test('shows final results and continues to the quiz', async ({ page }) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');

  await page.evaluate(() =>
    window.dispatchEvent(new Event('gma:test-finish-match')),
  );
  await expect(gameRoot).toHaveAttribute('data-scene', 'Results');
  await expect(gameRoot).toHaveAttribute('data-results-score', '0-0');

  await clickCanvasPoint(page, 640, 610);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Quiz');
});

test('completes the 10-question quiz and earns streak rewards', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await clickCanvasPoint(page, 640, 248);
  await page.evaluate(() =>
    window.dispatchEvent(new Event('gma:test-finish-match')),
  );
  await clickCanvasPoint(page, 640, 610);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Quiz');

  for (let question = 1; question <= 10; question += 1) {
    await expect(gameRoot).toHaveAttribute('data-quiz-index', String(question));
    const correctChoice = Number(
      await gameRoot.getAttribute('data-quiz-correct-choice'),
    );
    await clickCanvasPoint(page, 640, ANSWER_Y_FOR_TEST[correctChoice]);
    await expect(gameRoot).toHaveAttribute('data-quiz-status', 'feedback');
    await page.waitForTimeout(100);
    await clickCanvasPoint(page, 640, 650);
  }

  await expect(gameRoot).toHaveAttribute('data-quiz-status', 'complete');
  await expect(gameRoot).toHaveAttribute('data-quiz-score', '10-10');
  await expect(gameRoot).toHaveAttribute('data-quiz-tickets', '2');
});

test('saves rewards and closes the complete playable loop', async ({
  page,
}) => {
  const storageKey = 'goal-master-academy.save';
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await clickCanvasPoint(page, 640, 248);
  await page.evaluate(() =>
    window.dispatchEvent(new Event('gma:test-finish-match')),
  );
  await clickCanvasPoint(page, 640, 610);

  for (let question = 1; question <= 10; question += 1) {
    await expect(gameRoot).toHaveAttribute('data-quiz-index', String(question));
    const correctChoice = Number(
      await gameRoot.getAttribute('data-quiz-correct-choice'),
    );
    await clickCanvasPoint(page, 640, ANSWER_Y_FOR_TEST[correctChoice]);
    await expect(gameRoot).toHaveAttribute('data-quiz-status', 'feedback');
    await page.waitForTimeout(100);
    await clickCanvasPoint(page, 640, 650);
  }

  await expect(gameRoot).toHaveAttribute('data-quiz-status', 'complete');
  await clickCanvasPoint(page, 640, 590);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Rewards');
  await expect(gameRoot).toHaveAttribute('data-rewards-score', '10-10');
  await expect(gameRoot).toHaveAttribute('data-rewards-coins', '68');
  await expect(gameRoot).toHaveAttribute('data-rewards-tickets', '2');
  await expect(gameRoot).toHaveAttribute('data-rewards-total-coins', '568');

  const savedRewards = await page.evaluate((key) => {
    const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return { inventory: state.inventory, quiz: state.quiz };
  }, storageKey);
  expect(savedRewards.inventory).toEqual({
    coins: 568,
    trainingTickets: 2,
  });
  expect(savedRewards.quiz.learnedQuestionIds).toHaveLength(10);

  await clickCanvasPoint(page, 640, 620);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Home');
  await page.reload();
  const reloadedInventory = await page.evaluate((key) => {
    const state = JSON.parse(window.localStorage.getItem(key) ?? '{}');
    return state.inventory;
  }, storageKey);
  expect(reloadedInventory).toEqual({ coins: 568, trainingTickets: 2 });
});

test('follows the child journey through Équipe and can replay', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const gameRoot = page.locator('#game-root');
  await page.goto('/');

  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 796, 210);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Squad');
  await clickCanvasPoint(page, 1065, 600);
  await expect(gameRoot).toHaveAttribute('data-scene', 'PreMatch');
  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('gma:test-finish-match')),
  );
  await expect(gameRoot).toHaveAttribute('data-scene', 'Results');
  await clickCanvasPoint(page, 640, 610);

  for (let question = 1; question <= 10; question += 1) {
    await expect(gameRoot).toHaveAttribute('data-quiz-index', String(question));
    const correctChoice = Number(
      await gameRoot.getAttribute('data-quiz-correct-choice'),
    );
    await clickCanvasPoint(page, 640, ANSWER_Y_FOR_TEST[correctChoice]);
    await expect(gameRoot).toHaveAttribute('data-quiz-status', 'feedback');
    await page.waitForTimeout(100);
    await clickCanvasPoint(page, 640, 650);
  }

  await clickCanvasPoint(page, 640, 590);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Rewards');
  await clickCanvasPoint(page, 640, 620);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Home');

  await clickCanvasPoint(page, 1125, 625);
  await clickCanvasPoint(page, 170, 210);
  await expect(gameRoot).toHaveAttribute('data-scene', 'PreMatch');
  await clickCanvasPoint(page, 640, 248);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Match');
  await expect(gameRoot).toHaveAttribute('data-match-status', 'playing');
  expect(pageErrors).toEqual([]);
});

const ANSWER_Y_FOR_TEST = [250, 328, 406, 484] as const;
