import { expect, test } from '@playwright/test';

test('launches the Phaser canvas', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Goal Master Academy');
  await expect(page.locator('#game-root canvas')).toBeVisible();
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
