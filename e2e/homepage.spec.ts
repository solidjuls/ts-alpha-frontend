import { test, expect } from '@playwright/test';

test('homepage loads with banner and navigation', async ({ page }) => {
  await page.goto('/');

  // Banner is visible
  await expect(page.getByText('INTERNATIONAL TWILIGHT STRUGGLE COMMUNITY')).toBeVisible();

  // Core navigation items are present
  await expect(page.getByRole('link', { name: 'Results' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Standings' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tournaments' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hall of Fame' })).toBeVisible();
});
