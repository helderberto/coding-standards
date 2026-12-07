import { expect, test } from '@playwright/test';

test('shows the counter', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1000);

  await expect(page.getByRole('button')).toBeVisible();
});
