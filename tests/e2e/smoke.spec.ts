import { test, expect } from '@playwright/test';

test('renders game canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
});

test('score HUD is visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-hud="score"]')).toBeVisible();
});
