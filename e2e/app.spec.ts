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

test('keeps disabled destinations inactive and activates Équipe', async ({
  page,
}) => {
  const gameRoot = page.locator('#game-root');
  await page.goto('/');
  await clickCanvasPoint(page, 1125, 625);
  await expect(gameRoot).toHaveAttribute('data-scene', 'Menu');

  await clickCanvasPoint(page, 483, 210);
  await expect(gameRoot).not.toHaveAttribute('data-menu-selection');

  await clickCanvasPoint(page, 796, 210);
  await expect(gameRoot).toHaveAttribute('data-menu-selection', 'squad');
});
