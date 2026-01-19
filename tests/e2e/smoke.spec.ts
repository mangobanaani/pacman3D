import { test, expect } from '@playwright/test';

test('renders game canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game-canvas')).toBeVisible();
});
