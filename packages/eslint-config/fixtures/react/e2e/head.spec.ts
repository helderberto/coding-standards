import { expect, test } from '@playwright/test';

test('tells crawlers to index the page', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index');
});
