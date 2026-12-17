import { test, expect, Page } from '@playwright/test';

const API_BASE = 'http://localhost:4002/api';

function jsonResponse(data: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(data) };
}

const ADMIN_USER = { id: '100', name: 'Admin User', email: 'admin@test.com', role: 1 };

const BRACKET_CONFIG = {
  matchContainerPrefix: 'match',
  rounds: [
    {
      key: 'Semi-Finals',
      title: 'Semi-Finals',
      subtitle: 'Jun 1 - Jun 14',
      slotIdPrefix: 'r1',
      slotIds: ['r1-1', 'r1-2', 'r1-3', 'r1-4'],
    },
    {
      key: 'Finals',
      title: 'FINALS',
      subtitle: 'Jun 15 - Jun 28',
      slotIdPrefix: 'r2',
      slotIds: ['r2-1', 'r2-2'],
    },
  ],
};

const BRACKET_ENTRIES = [
  { id: '1', tournamentId: '345', userId: 1001, userName: 'Alice Smith', seed: 1, playoffSquare: 'r1-1', nextSquare: 'r2-1', winnerUserId: null },
  { id: '2', tournamentId: '345', userId: 1002, userName: 'Bob Jones', seed: 4, playoffSquare: 'r1-2', nextSquare: 'r2-1', winnerUserId: null },
  { id: '3', tournamentId: '345', userId: 1003, userName: 'Carol White', seed: 2, playoffSquare: 'r1-3', nextSquare: 'r2-2', winnerUserId: null },
  { id: '4', tournamentId: '345', userId: null, userName: null, seed: null, playoffSquare: 'r1-4', nextSquare: 'r2-2', winnerUserId: null },
  { id: '5', tournamentId: '345', userId: null, userName: null, seed: null, playoffSquare: 'r2-1', nextSquare: '', winnerUserId: null },
  { id: '6', tournamentId: '345', userId: null, userName: null, seed: null, playoffSquare: 'r2-2', nextSquare: '', winnerUserId: null },
];

const PLAYOFFS_LIST = [
  {
    id: 345,
    name: 'Main Bracket',
    parentTournamentId: 340,
    parentTournamentName: 'Season 15',
    bracketConfig: BRACKET_CONFIG,
  },
];

async function mockAdminAuth(page: Page) {
  await page.route(`${API_BASE}/auth/profile`, (route) =>
    route.fulfill(jsonResponse(ADMIN_USER))
  );
  await page.route(`${API_BASE}/auth/me`, (route) =>
    route.fulfill(jsonResponse(ADMIN_USER))
  );
}

async function mockPlayoffsApi(page: Page) {
  await page.route(`${API_BASE}/playoffs/getAll`, (route) =>
    route.fulfill(jsonResponse(PLAYOFFS_LIST))
  );

  await page.route(`${API_BASE}/playoffs/345`, (route) =>
    route.fulfill(jsonResponse({ config: BRACKET_CONFIG, entries: BRACKET_ENTRIES }))
  );

  await page.route(`${API_BASE}/playoffs/0`, (route) =>
    route.fulfill(jsonResponse({ config: null, entries: [] }))
  );
}

test.describe('Playoffs bracket admin flow', () => {
  test.beforeEach(async ({ page }) => {
    await mockAdminAuth(page);
    await mockPlayoffsApi(page);
  });

  test('loads bracket with correct config and verifies save API call', async ({ page }) => {
    // Track the POST request to verify save payload
    let savePayload: any[] | null = null;
    await page.route(`${API_BASE}/playoffs`, (route) => {
      if (route.request().method() === 'POST') {
        savePayload = route.request().postDataJSON();
        route.fulfill(jsonResponse({ success: true, message: 'Created', bracketEntriesCreated: 6, schedulesCreated: 0 }));
      } else if (route.request().method() === 'PUT') {
        route.fulfill(jsonResponse({ success: true, message: 'Updated', updatedEntries: 6 }));
      } else {
        route.fulfill(jsonResponse([]));
      }
    });

    // 1. Navigate to playoffs page
    await page.goto('/playoffs');

    // 2. Wait for bracket to render — admin controls visible
    await expect(page.getByRole('button', { name: /save bracket/i })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /update bracket/i })).toBeVisible();

    // 3. Verify bracket structure rendered from config
    await expect(page.getByText('Semi-Finals')).toBeVisible();
    await expect(page.getByText('FINALS', { exact: true })).toBeVisible();
    await expect(page.getByText('Jun 1 - Jun 14')).toBeVisible();
    await expect(page.getByText('Jun 15 - Jun 28')).toBeVisible();

    // 4. Verify players rendered in correct slots
    await expect(page.getByText('Alice Smith')).toBeVisible();
    await expect(page.getByText('Bob Jones')).toBeVisible();
    await expect(page.getByText('Carol White')).toBeVisible();

    // 5. Verify parent dropdown and playoff tab
    await expect(page.locator('select').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Main Bracket' })).toBeVisible();

    // 6. Click Save Bracket (saves current state without changes)
    await page.getByRole('button', { name: /save bracket/i }).click();

    // 7. Wait for the PUT request and verify payload
    await expect.poll(() => savePayload, { timeout: 5_000 }).not.toBeNull();

    // Verify the save payload contains the expected bracket state
    expect(savePayload).toBeTruthy();
    expect(savePayload!.length).toBe(6); // all 6 slots

    // Verify Alice is in r1-1
    const r1_1 = savePayload!.find((e: any) => e.playoffSquare === 'r1-1');
    expect(r1_1).toBeTruthy();
    expect(r1_1.userId).toBe(1001);
    expect(r1_1.userName).toBe('Alice Smith');
    expect(r1_1.tournamentId).toBe(345);

    // Verify Bob is in r1-2
    const r1_2 = savePayload!.find((e: any) => e.playoffSquare === 'r1-2');
    expect(r1_2).toBeTruthy();
    expect(r1_2.userId).toBe(1002);
    expect(r1_2.userName).toBe('Bob Jones');

    // Verify r1-4 is empty
    const r1_4 = savePayload!.find((e: any) => e.playoffSquare === 'r1-4');
    expect(r1_4).toBeTruthy();
    expect(r1_4.userId).toBeNull();
    expect(r1_4.userName).toBeNull();

    // All entries should have the correct tournamentId
    for (const entry of savePayload!) {
      expect(entry.tournamentId).toBe(345);
    }
  });
});
