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
Error: strict mode violation: getByText('Yauheni Mashkouski') resolved to 2 elements:
    1) <h2 class="userprofile-styled__ProfileHeading-sc-f95fea5a-2 KMhIS">…</h2> aka getByRole('heading', { name: 'by Yauheni Mashkouski' })
    2) <p font-size="medium" class="Text-styled__Text-sc-cddda32b-0 ezTmrI">Yauheni Mashkouski</p> aka getByRole('link', { name: 'Game #5001 Friendly Game 2026' })

Call log:
  - Expect "toBeVisible" getByText('Yauheni Mashkouski') with timeout 10000ms
  - waiting for getByText('Yauheni Mashkouski')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6] [cursor=pointer]:
      - img "Twilight Struggle Banner" [ref=e7]
      - generic [ref=e8]:
        - heading "International Twilight Struggle Community" [level=1] [ref=e9]
        - heading [level=2] [ref=e10]:
          - text: Powered by
          - link "ITS Junta" [ref=e11]:
            - /url: /about
    - banner [ref=e12]:
      - navigation [ref=e13]:
        - generic [ref=e14]:
          - link "Results" [ref=e15] [cursor=pointer]:
            - /url: /results
          - link "Standings" [ref=e16] [cursor=pointer]:
            - /url: /standings
          - link "Players" [ref=e17] [cursor=pointer]:
            - /url: /players
          - link "Submit Form" [ref=e18] [cursor=pointer]:
            - /url: /submit-game
          - link "My Schedule" [ref=e19] [cursor=pointer]:
            - /url: /schedule
          - link "Tournaments" [ref=e20] [cursor=pointer]:
            - /url: /tournaments
          - link "Playoffs" [ref=e21] [cursor=pointer]:
            - /url: /playoffs
          - link "Hall of Fame" [ref=e22] [cursor=pointer]:
            - /url: /hall-of-fame
          - link "About Us" [ref=e23] [cursor=pointer]:
            - /url: /about
        - button "My Account" [ref=e26] [cursor=pointer]
    - main [ref=e29]:
      - generic [ref=e30]:
        - button "Back" [ref=e31] [cursor=pointer]
        - generic [ref=e35]:
          - heading [level=2] [ref=e36]:
            - generic "by" [ref=e37]
            - text: Yauheni Mashkouski
          - generic [ref=e48]:
            - generic [ref=e49]: Federation
            - generic [ref=e50]: Belarus
          - generic [ref=e51]:
            - generic [ref=e52]: Playdek
            - generic [ref=e53]: yauheni_playdek
          - generic [ref=e54]:
            - generic [ref=e55]: Location
            - generic [ref=e56]: Minsk
          - generic [ref=e57]:
            - generic [ref=e58]: Preferred Platform
            - generic [ref=e59]: Playdek
          - generic [ref=e60]:
            - generic [ref=e61]: Email
            - generic [ref=e62]: yauheni@test.com
          - generic [ref=e63]:
            - generic [ref=e64]: Rating
            - generic [ref=e65]: "1520"
          - generic [ref=e66]:
            - generic [ref=e67]: Regional Federation
            - generic [ref=e68]: "-"
          - generic [ref=e69]:
            - generic [ref=e70]: Last Activity
            - generic [ref=e71]: 2026/12/09
          - generic [ref=e72]:
            - generic [ref=e73]: Preferred Duration
            - generic [ref=e74]: 60-90 min
      - generic [ref=e96]:
        - text: Recent Games
        - 'link "Game #5001 Friendly Game 2026/12/01 by Yauheni Mashkouski vs pl Tomasz Babicz" [ref=e98] [cursor=pointer]':
          - /url: /games?id=5001
          - generic [ref=e99]:
            - generic [ref=e100]:
              - paragraph [ref=e101]: "Game #5001"
              - generic [ref=e102]: Friendly Game
              - generic [ref=e103]: 2026/12/01
            - generic [ref=e104]:
              - generic [ref=e105]:
                - generic "by" [ref=e106]
                - paragraph [ref=e117]: Yauheni Mashkouski
              - generic [ref=e118]: vs
              - generic [ref=e119]:
                - generic "pl" [ref=e120]
                - paragraph [ref=e125]: Tomasz Babicz
    - contentinfo [ref=e126]:
      - text: © 2026
      - link "ITS Junta" [ref=e127] [cursor=pointer]:
        - /url: https://docs.google.com/document/d/1tfDV_R2GXQfTmBAEjzlPUIY__BsU1Yd3eauIfzMVBI4/
  - button "Open Next.js Dev Tools" [ref=e133] [cursor=pointer]
  - alert [ref=e137]: INTERNATIONAL TWILIGHT STRUGGLE COMMUNITY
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