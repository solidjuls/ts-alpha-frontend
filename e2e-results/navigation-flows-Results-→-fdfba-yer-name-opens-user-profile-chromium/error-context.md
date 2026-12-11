# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: navigation-flows.spec.ts >> Results → Game Detail → User Profile navigation >> clicking a game result opens game detail, then clicking a player name opens user profile
- Location: e2e/navigation-flows.spec.ts:9:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Yauheni Mashkouski')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Yauheni Mashkouski') with timeout 10000ms
  - waiting for getByText('Yauheni Mashkouski')

```

```yaml
- navigation:
  - button "previous" [disabled]:
    - img "previous"
  - text: 1/ 2
  - button "next":
    - img "next"
- link "Next.js 16.4.6 (stale) Webpack":
  - /url: https://nextjs.org/docs/messages/version-staleness
  - img
  - text: Next.js 16.4.6 (stale) Webpack
- dialog "Runtime TypeError":
  - text: Runtime TypeError
  - button "Copy Error Info":
    - img
  - button "No related documentation found" [disabled]:
    - img
  - button "Attach Node.js inspector":
    - img
  - text: Cannot read properties of undefined (reading '0')
  - paragraph:
    - img
    - text: components/Charts/WinTypeChart.tsx (144:36) @ Chart
    - button "Open in editor":
      - img
  - text: "142 | } 143 | > 144 | const usa = winTypeStats.usaStats[0]; | ^ 145 | const ussr = winTypeStats.ussrStats[0]; 146 | 147 | return ("
  - paragraph: Call Stack 14
  - button "Show 13 ignore-listed frame(s)":
    - text: Show 13 ignore-listed frame(s)
    - img
  - text: Chart
  - button "Open Chart in editor":
    - img
  - text: components/Charts/WinTypeChart.tsx (144:36)
- button "Open Next.js Dev Tools":
  - img
- button "Open issues overlay": 2 Issue
- button "Collapse issues badge":
  - img
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { mockApi, MOCK_FRIENDLY_TOURNAMENT } from './helpers/mock-api';
  3  | 
  4  | test.describe('Results → Game Detail → User Profile navigation', () => {
  5  |   test.beforeEach(async ({ page }) => {
  6  |     await mockApi(page);
  7  |   });
  8  | 
  9  |   test('clicking a game result opens game detail, then clicking a player name opens user profile', async ({ page }) => {
  10 |     // 1. Go to Results page
  11 |     await page.goto('/results');
  12 |     await expect(page.getByText('Game #5001')).toBeVisible({ timeout: 15_000 });
  13 | 
  14 |     // 2. Click on the game result → navigates to game detail page
  15 |     await page.getByText('Game #5001').click();
  16 |     await expect(page).toHaveURL(/\/games\?id=5001/, { timeout: 10_000 });
  17 | 
  18 |     // 3. Assert game detail page content
  19 |     await expect(page.getByText('Yauheni Mashkouski')).toBeVisible({ timeout: 10_000 });
  20 |     await expect(page.getByText('Tomasz Babicz')).toBeVisible();
  21 |     await expect(page.getByText('Friendly Game')).toBeVisible();
  22 |     await expect(page.getByText('F123')).toBeVisible();
  23 | 
  24 |     // 4. Click on a player name → navigates to user profile
  25 |     await page.getByRole('link', { name: 'Yauheni Mashkouski' }).click();
  26 |     await expect(page).toHaveURL(/\/profile\?id=3157/, { timeout: 10_000 });
  27 | 
  28 |     // 5. Assert user profile page content
> 29 |     await expect(page.getByText('Yauheni Mashkouski')).toBeVisible({ timeout: 10_000 });
     |                                                        ^ Error: expect(locator).toBeVisible() failed
  30 |     await expect(page.getByText('Belarus')).toBeVisible();
  31 |   });
  32 | });
  33 | 
  34 | test.describe('Submit Form (Friendly Game) → Homepage redirect', () => {
  35 |   test.beforeEach(async ({ page }) => {
  36 |     await mockApi(page);
  37 |     // Override ongoing tournaments to include Friendly Game
  38 |     await page.route('**/api/tournaments/ongoing-without-schedule**', (route) =>
  39 |       route.fulfill({
  40 |         status: 200,
  41 |         contentType: 'application/json',
  42 |         body: JSON.stringify(MOCK_FRIENDLY_TOURNAMENT),
  43 |       })
  44 |     );
  45 |   });
  46 | 
  47 |   test('opens submit form from nav, fills a friendly game, submits, and redirects to homepage', async ({ page }) => {
  48 |     // 1. Navigate to submit form from the navigation
  49 |     await page.goto('/');
  50 |     await page.getByRole('link', { name: 'Submit Form' }).click();
  51 |     await expect(page).toHaveURL(/\/submit-game/, { timeout: 10_000 });
  52 | 
  53 |     // 2. Fill in Game Code
  54 |     await page.getByPlaceholder('Game ID').fill('F123');
  55 | 
  56 |     // 3. Select Tournament: "Friendly Game" (dropdown index 0)
  57 |     const dropdowns = page.locator('[aria-haspopup="menu"]');
  58 |     await dropdowns.nth(0).click();
  59 |     await page.getByRole('menuitem', { name: 'Friendly Game' }).click();
  60 | 
  61 |     // 4. Select Played As: USA (dropdown index 1)
  62 |     await dropdowns.nth(1).click();
  63 |     await page.getByRole('menuitem', { name: 'USA' }).click();
  64 | 
  65 |     // 5. Type opponent name and select from typeahead
  66 |     await page.getByPlaceholder('Type the Opponent Name...').fill('Tomasz');
  67 |     await page.waitForTimeout(500);
  68 |     await page.getByText('Tomasz Babicz').click();
  69 | 
  70 |     // 6. Select Game Winner: USA (dropdown index 2)
  71 |     await dropdowns.nth(2).click();
  72 |     await page.getByRole('menuitem', { name: 'USA' }).click();
  73 | 
  74 |     // 7. Select End Turn: 8 (dropdown index 3)
  75 |     await dropdowns.nth(3).click();
  76 |     await page.getByRole('menuitem', { name: '8' }).click();
  77 | 
  78 |     // 8. Select Victory Type: Wargames (dropdown index 4)
  79 |     await dropdowns.nth(4).click();
  80 |     await page.getByRole('menuitem', { name: 'Wargames' }).click();
  81 | 
  82 |     // 9. Scroll to submit button and click
  83 |     await page.getByRole('button', { name: /submit game/i }).scrollIntoViewIfNeeded();
  84 |     await page.getByRole('button', { name: /submit game/i }).click();
  85 | 
  86 |     // 10. Verify redirect to homepage
  87 |     await expect(page).toHaveURL('/', { timeout: 10_000 });
  88 |   });
  89 | });
  90 | 
```