import { test, expect } from '@playwright/test';
import { mockApi, MOCK_FRIENDLY_TOURNAMENT } from './helpers/mock-api';

test.describe('Results → Game Detail → User Profile navigation', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
  });

  test('clicking a game result opens game detail, then clicking a player name opens user profile', async ({ page }) => {
    // 1. Go to Results page
    await page.goto('/results');
    await expect(page.getByText('Game #5001')).toBeVisible({ timeout: 15_000 });

    // 2. Click on the game result → navigates to game detail page
    await page.getByText('Game #5001').click();
    await expect(page).toHaveURL(/\/games\?id=5001/, { timeout: 10_000 });

    // 3. Assert game detail page content
    await expect(page.getByText('Yauheni Mashkouski')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('Tomasz Babicz')).toBeVisible();
    await expect(page.getByText('Friendly Game')).toBeVisible();
    await expect(page.getByText('F123')).toBeVisible();

    // 4. Click on a player name → navigates to user profile
    await page.getByRole('link', { name: 'Yauheni Mashkouski' }).click();
    await expect(page).toHaveURL(/\/profile\?id=3157/, { timeout: 10_000 });

    // 5. Assert user profile page content
    await expect(page.getByText('Yauheni Mashkouski')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('Belarus')).toBeVisible();
  });
});

test.describe('Submit Form (Friendly Game) → Homepage redirect', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
    // Override ongoing tournaments to include Friendly Game
    await page.route('**/api/tournaments/ongoing-without-schedule**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_FRIENDLY_TOURNAMENT),
      })
    );
  });

  test('opens submit form from nav, fills a friendly game, submits, and redirects to homepage', async ({ page }) => {
    // 1. Navigate to submit form from the navigation
    await page.goto('/');
    await page.getByRole('link', { name: 'Submit Form' }).click();
    await expect(page).toHaveURL(/\/submit-game/, { timeout: 10_000 });

    // 2. Fill in Game Code
    await page.getByPlaceholder('Game ID').fill('F123');

    // 3. Select Tournament: "Friendly Game" (dropdown index 0)
    const dropdowns = page.locator('[aria-haspopup="menu"]');
    await dropdowns.nth(0).click();
    await page.getByRole('menuitem', { name: 'Friendly Game' }).click();

    // 4. Select Played As: USA (dropdown index 1)
    await dropdowns.nth(1).click();
    await page.getByRole('menuitem', { name: 'USA' }).click();

    // 5. Type opponent name and select from typeahead
    await page.getByPlaceholder('Type the Opponent Name...').fill('Tomasz');
    await page.waitForTimeout(500);
    await page.getByText('Tomasz Babicz').click();

    // 6. Select Game Winner: USA (dropdown index 2)
    await dropdowns.nth(2).click();
    await page.getByRole('menuitem', { name: 'USA' }).click();

    // 7. Select End Turn: 8 (dropdown index 3)
    await dropdowns.nth(3).click();
    await page.getByRole('menuitem', { name: '8' }).click();

    // 8. Select Victory Type: Wargames (dropdown index 4)
    await dropdowns.nth(4).click();
    await page.getByRole('menuitem', { name: 'Wargames' }).click();

    // 9. Scroll to submit button and click
    await page.getByRole('button', { name: /submit game/i }).scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /submit game/i }).click();

    // 10. Verify redirect to homepage
    await expect(page).toHaveURL('/', { timeout: 10_000 });
  });
});
