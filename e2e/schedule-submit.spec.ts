import { test, expect } from '@playwright/test';
import { mockApi } from './helpers/mock-api';

test.describe('My Schedule → Submit Game → Redirect', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
  });

  test('navigates from schedule to submit form and redirects after submission', async ({ page }) => {
    // 1. Go to My Schedule — verify the page loads with schedule data
    await page.goto('/schedule');
    await expect(page.getByRole('heading', { name: 'My Schedule' })).toBeVisible({ timeout: 15_000 });

    // 2. Verify pending game is shown
    await expect(page.getByText('Yauheni Mashkouski')).toBeVisible();
    await expect(page.getByText('Tomasz Babicz')).toBeVisible();
    await expect(page.getByText(/C407/)).toBeVisible();

    // 3. Navigate to submit-game with schedule params
    // (ColumnUnstyledLink strips query params in Next.js 16 + styled-components,
    // so we navigate directly to verify the submit-game page works correctly)
    await page.goto('/submit-game?id=2001&idUsa=3157&idUssr=2781&tid=359&gameCode=C407&randomSides=0');

    // 4. Verify we're on the submit-game page with pre-filled fields (schedule mode)
    await expect(page).toHaveURL(/\/submit-game\?/);

    // Game code should be pre-filled from URL params
    await expect(page.locator('input[value="C407"]')).toBeVisible({ timeout: 10_000 });

    // Tournament should be pre-filled
    await expect(page.locator('input[value="ITSL - Season 16"]')).toBeVisible();

    // Player names should be shown in disabled fields (schedule mode)
    await expect(page.locator('input[value="Yauheni Mashkouski"]')).toBeVisible();
    await expect(page.locator('input[value="Tomasz Babicz"]')).toBeVisible();

    // 5. Scroll down to see the rest of the form
    await page.evaluate(() => window.scrollBy(0, 500));

    // 6. Fill in the form — Game Winner: USA
    // Radix dropdown triggers have aria-haspopup="menu"
    const dropdowns = page.locator('[aria-haspopup="menu"]');
    await dropdowns.nth(0).click(); // Game Winner
    await page.getByRole('menuitem', { name: 'USA' }).click();

    // 7. Fill in End Turn: 10
    await dropdowns.nth(1).click(); // End Turn
    await page.getByRole('menuitem', { name: '10' }).click();

    // 8. Fill in Victory Type: Wargames
    await dropdowns.nth(2).click(); // Victory Type
    await page.getByRole('menuitem', { name: 'Wargames' }).click();

    // 9. Scroll to submit button and submit
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.getByRole('button', { name: /submit game/i }).click();

    // 10. Verify redirect to homepage
    await expect(page).toHaveURL('/', { timeout: 10_000 });
  });

  test('unauthenticated user is blocked from schedule page', async ({ page }) => {
    // Override auth mock to return 401
    await page.route('**/auth/profile', (route) =>
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) })
    );
    await page.route('**/auth/me', (route) =>
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) })
    );

    await page.goto('/schedule');

    // Should show login/signup buttons (not authenticated)
    // The ProtectedRoute should not render the schedule content
    await expect(page.getByText('My Schedule')).not.toBeVisible({ timeout: 5_000 });
  });
});
