import { Page } from '@playwright/test';

const TEST_USER = {
  id: '3157',
  name: 'Yauheni Mashkouski',
  email: 'test@test.com',
  role: 3,
};

const MOCK_SCHEDULE = {
  results: [
    {
      id: '2001',
      tournamentId: '359',
      tournamentName: 'ITSL - Season 16',
      usaPlayerId: '3157',
      ussrPlayerId: '2781',
      nameUsa: 'Yauheni Mashkouski',
      nameUssr: 'Tomasz Babicz',
      countryUsa: 'BY',
      countryUssr: 'PL',
      dueDate: '2027-01-30T00:00:00.000Z',
      gameDate: null,
      gameWinner: null,
      gameResultsId: null,
      gameCode: 'C407',
      randomSides: false,
      bestOf: null,
      idUsa: '3157',
      idUssr: '2781',
    },
  ],
  totalRows: 1,
  currentPage: 1,
  totalPages: 1,
  defaultTournament: '359',
  userTournaments: [
    {
      id: '359',
      tournament_name: 'ITSL - Season 16',
      status_id: 4,
      waitlist: false,
      starting_date: '2026-09-01T00:00:00.000Z',
      adminId: ['100'],
      adminName: ['Admin'],
      description: null,
    },
  ],
};

const MOCK_USERS = {
  results: [
    { id: '3157', name: 'Yauheni Mashkouski' },
    { id: '2781', name: 'Tomasz Babicz' },
  ],
  totalRows: 2,
};

const MOCK_TOURNAMENT = [
  {
    id: '359',
    tournament_name: 'ITSL - Season 16',
    status_id: 4,
    waitlist: false,
    starting_date: '2026-09-01T00:00:00.000Z',
    adminId: ['100'],
    adminName: ['Admin'],
    description: null,
  },
];

const MOCK_FRIENDLY_TOURNAMENT = [
  {
    id: '999',
    tournament_name: 'Friendly Game',
    status_id: 4,
    waitlist: false,
    starting_date: '2026-01-01T00:00:00.000Z',
    adminId: ['100'],
    adminName: ['Admin'],
    description: null,
  },
];

const MOCK_GAME_DETAIL = {
  id: '5001',
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
  usaPlayerId: '3157',
  ussrPlayerId: '2781',
  usaRatingDifference: 15,
  ussrRatingDifference: -15,
  tournamentId: '999',
  tournamentName: 'Friendly Game',
  game_code: 'F123',
  reported_at: '2026-12-01T10:00:00.000Z',
  gameWinner: '1',
  endTurn: 8,
  endMode: 'Wargames',
  gameDate: '2026-12-01T00:00:00.000Z',
  video1: null,
  videoURL: '',
  reporter_id: '3157',
  usaCountryCode: 'by',
  ussrCountryCode: 'pl',
  usaPlayer: 'Yauheni Mashkouski',
  ussrPlayer: 'Tomasz Babicz',
  ratingsUSA: { rating: 1520, previousRating: 1505 },
  ratingsUSSR: { rating: 1480, previousRating: 1495 },
};

const MOCK_GAMES_LIST = {
  results: [MOCK_GAME_DETAIL],
  totalRows: 1,
};

const MOCK_USER_DETAIL = {
  id: '3157',
  first_name: 'Yauheni',
  last_name: 'Mashkouski',
  playdek_name: 'yauheni_playdek',
  email: 'yauheni@test.com',
  last_login_at: '2026-12-09T00:00:00.000Z',
  preferred_gaming_platform: 'Playdek',
  preferred_game_duration: '60-90 min',
  rating: 1520,
  cities: { id: 1, name: 'Minsk' },
  countries: { id: 1, country_name: 'Belarus', tld_code: 'by' },
};

const API_BASE = 'http://localhost:4002/api';

function jsonResponse(data: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(data) };
}

/**
 * Mocks all backend API calls so E2E tests run without a real backend.
 * Routes are scoped to the API base URL to avoid intercepting page navigations.
 * Call this before navigating to any page.
 */
export async function mockApi(page: Page) {
  // Auth — make the user appear authenticated
  await page.route(`${API_BASE}/auth/profile`, (route) =>
    route.fulfill(jsonResponse(TEST_USER))
  );
  await page.route(`${API_BASE}/auth/me`, (route) =>
    route.fulfill(jsonResponse(TEST_USER))
  );

  // Schedule data
  await page.route(`${API_BASE}/schedule?**`, (route) =>
    route.fulfill(jsonResponse(MOCK_SCHEDULE))
  );
  await page.route(`${API_BASE}/schedule`, (route) =>
    route.fulfill(jsonResponse(MOCK_SCHEDULE))
  );

  // Users
  await page.route(`${API_BASE}/users?**`, (route) =>
    route.fulfill(jsonResponse(MOCK_USERS))
  );
  await page.route(`${API_BASE}/users`, (route) =>
    route.fulfill(jsonResponse(MOCK_USERS))
  );

  // Tournaments by status
  await page.route(`${API_BASE}/tournaments/by-status?**`, (route) =>
    route.fulfill(jsonResponse([]))
  );

  // Tournaments by ID (submit-game uses this)
  await page.route(`${API_BASE}/tournaments?**`, (route) =>
    route.fulfill(jsonResponse(MOCK_TOURNAMENT))
  );
  await page.route(`${API_BASE}/tournaments`, (route) =>
    route.fulfill(jsonResponse(MOCK_TOURNAMENT))
  );

  // Ongoing tournaments without schedule
  await page.route(`${API_BASE}/tournaments/ongoing-without-schedule?**`, (route) =>
    route.fulfill(jsonResponse(MOCK_TOURNAMENT))
  );

  // Game submission — accept and return success
  await page.route(`${API_BASE}/games/submit`, (route) => {
    if (route.request().method() === 'POST') {
      route.fulfill(jsonResponse({ id: '99999', message: 'Game submitted' }));
    } else {
      route.fulfill(jsonResponse({ results: [], totalRows: 0 }));
    }
  });
  await page.route(`${API_BASE}/games/chart-data?**`, (route) =>
    route.fulfill(jsonResponse([]))
  );
  await page.route(`${API_BASE}/games?**`, (route) =>
    route.fulfill(jsonResponse(MOCK_GAMES_LIST))
  );
  await page.route(`${API_BASE}/games`, (route) => {
    if (route.request().method() === 'POST') {
      route.fulfill(jsonResponse({ id: '99999', message: 'Game submitted' }));
    } else {
      route.fulfill(jsonResponse(MOCK_GAMES_LIST));
    }
  });

  // User detail by ID
  await page.route(/\/api\/users\/\d+$/, (route) =>
    route.fulfill(jsonResponse(MOCK_USER_DETAIL))
  );
}

export { TEST_USER, MOCK_SCHEDULE, MOCK_USERS, MOCK_TOURNAMENT, MOCK_FRIENDLY_TOURNAMENT, MOCK_GAMES_LIST, MOCK_GAME_DETAIL, MOCK_USER_DETAIL };
