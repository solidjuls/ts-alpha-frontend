import { test, expect } from '@playwright/test';

test('homepage loads and shows the title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/.+/);
});
