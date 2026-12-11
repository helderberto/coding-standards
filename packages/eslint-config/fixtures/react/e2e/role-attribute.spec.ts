import { expect, test } from '@playwright/test';

test('shows the counter', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('[role="button"]')).toBeVisible();
});
