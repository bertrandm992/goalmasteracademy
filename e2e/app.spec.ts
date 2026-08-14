import { expect, test } from '@playwright/test';

test('launches the Phaser canvas', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Goal Master Academy');
  await expect(page.locator('#game-root canvas')).toBeVisible();
});
