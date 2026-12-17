import { test, expect, Page } from '@playwright/test';

const API_BASE = 'http://localhost:4002/api';

function jsonResponse(data: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(data) };
}

/**
 * Mocks window.grecaptcha before page load so the reCAPTCHA widget
 * auto-completes without hitting Google's servers.
 */
async function mockRecaptcha(page: Page) {
  await page.addInitScript(() => {
    (window as any).grecaptcha = {
      render: (_container: any, opts: any) => {
        setTimeout(() => opts.callback?.('mock-recaptcha-token'), 50);
        return 0;
      },
      reset: () => {},
      getResponse: () => 'mock-recaptcha-token',
      ready: (cb: Function) => cb(),
    };
  });
}

/**
 * Mocks API routes for an unauthenticated user (no profile).
 */
async function mockUnauthenticatedApi(page: Page) {
  await page.route(`${API_BASE}/auth/profile`, (route) =>
    route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) })
  );
  await page.route(`${API_BASE}/auth/me`, (route) =>
    route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) })
  );
}

/**
 * Mocks API routes for an authenticated user.
 */
async function mockAuthenticatedApi(page: Page) {
  const user = { id: '3157', name: 'Yauheni Mashkouski', email: 'test@test.com', role: 3 };
  await page.route(`${API_BASE}/auth/profile`, (route) =>
    route.fulfill(jsonResponse(user))
  );
  await page.route(`${API_BASE}/auth/me`, (route) =>
    route.fulfill(jsonResponse(user))
  );
}

test.describe('Logout page', () => {
  test('unauthenticated user sees Log in and Sign Up buttons in nav', async ({ page }) => {
    await mockUnauthenticatedApi(page);

    await page.goto('/');

    // Nav shows public links only (no Submit Form or My Schedule)
    await expect(page.getByRole('link', { name: 'Results' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('link', { name: 'Standings' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Players' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tournaments' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Hall of Fame' })).toBeVisible();

    // Auth-gated nav items are hidden
    await expect(page.getByRole('link', { name: 'Submit Form' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'My Schedule' })).not.toBeVisible();

    // Login and Sign Up buttons are visible
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign Up' })).toBeVisible();
  });

  test('authenticated user sees logout card with sign out button', async ({ page }) => {
    await mockAuthenticatedApi(page);

    await page.goto('/login');

    // Logout card shows greeting and sign out button
    await expect(page.getByText('Hi Yauheni Mashkouski!')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible();

    // Nav shows authenticated items
    await expect(page.getByRole('link', { name: 'Submit Form' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'My Schedule' })).toBeVisible();

    // Account dropdown is shown instead of Log in / Sign Up
    await expect(page.getByText('My Account')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Log in' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign Up' })).not.toBeVisible();
  });
});

test.describe('Login flow', () => {
  test('from homepage, click login, fill form, complete recaptcha, and get redirected', async ({ page }) => {
    await mockRecaptcha(page);
    await mockUnauthenticatedApi(page);

    // Mock login success — after login the profile endpoint returns the user
    let loggedIn = false;
    await page.route(`${API_BASE}/auth/login`, async (route) => {
      loggedIn = true;
      route.fulfill(jsonResponse({
        token: 'mock-jwt-token',
        name: 'Test User',
        email: 'test@test.com',
        id: '3157',
        role: 3,
        tournaments: [],
      }));
    });

    // After login, profile should return the authenticated user
    await page.route(`${API_BASE}/auth/profile`, (route) => {
      if (loggedIn) {
        route.fulfill(jsonResponse({ id: '3157', name: 'Test User', email: 'test@test.com', role: 3 }));
      } else {
        route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthorized' }) });
      }
    });

    // 1. Go to homepage
    await page.goto('/');
    await expect(page.getByText('INTERNATIONAL TWILIGHT STRUGGLE COMMUNITY')).toBeVisible({ timeout: 15_000 });

    // 2. Click "Log in" in nav
    await page.getByRole('link', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });

    // 3. Fill in email and password
    await page.locator('#mail').fill('test@test.com');
    await page.locator('#pwd').fill('password123');

    // 4. Wait for reCAPTCHA to auto-complete (mocked via addInitScript)
    // The submit button should become enabled
    await expect(page.getByRole('button', { name: /^login$/i })).toBeEnabled({ timeout: 5_000 });

    // 5. Click Login button
    await page.getByRole('button', { name: /^login$/i }).click();

    // 6. Verify redirect to homepage after successful login
    await expect(page).toHaveURL('/', { timeout: 10_000 });

    // 7. Verify authenticated state — nav shows auth-gated items
    await expect(page.getByRole('link', { name: 'Submit Form' })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('link', { name: 'My Schedule' })).toBeVisible();
  });
});

test.describe('Register player flow', () => {
  test('fills the registration form and redirects to login with success message', async ({ page }) => {
    await mockRecaptcha(page);
    await mockUnauthenticatedApi(page);

    // Mock countries and cities APIs
    await page.route(`${API_BASE}/countries**`, (route) =>
      route.fulfill(jsonResponse([
        { id: '1', country_name: 'Belarus', tld_code: 'by' },
        { id: '2', country_name: 'Poland', tld_code: 'pl' },
        { id: '3', country_name: 'United States', tld_code: 'us' },
      ]))
    );
    await page.route(`${API_BASE}/cities**`, (route) =>
      route.fulfill(jsonResponse([
        { id: '10', name: 'Minsk' },
        { id: '11', name: 'Warsaw' },
        { id: '12', name: 'New York' },
      ]))
    );

    // Mock user creation
    await page.route(`${API_BASE}/users`, (route) => {
      if (route.request().method() === 'PUT') {
        route.fulfill(jsonResponse({ message: 'User created' }));
      } else {
        route.fulfill(jsonResponse({ results: [], totalRows: 0 }));
      }
    });

    // 1. Navigate to register page
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Join the Twilight Struggle community')).toBeVisible();

    // 2. Fill in required fields
    await page.locator('#firstName').fill('John');
    await page.locator('#lastName').fill('Doe');
    await page.locator('#email').fill('john.doe@test.com');
    await page.locator('#playdek_name').fill('johndoe_playdek');
    await page.locator('#password').fill('securepass123');
    await page.locator('#confirmPassword').fill('securepass123');

    // 3. Select country via typeahead (min 3 chars to trigger search)
    const countryInput = page.getByPlaceholder('Search Countries...');
    await countryInput.fill('Bel');
    await page.waitForTimeout(500);
    await page.getByText('Belarus').click();

    // 4. Select city via typeahead
    const cityInput = page.getByPlaceholder('Search Cities...');
    await cityInput.fill('Min');
    await page.waitForTimeout(500);
    await page.getByText('Minsk').click();

    // 5. Wait for reCAPTCHA auto-complete and submit button to be enabled
    await expect(page.getByRole('button', { name: /create account/i })).toBeEnabled({ timeout: 5_000 });

    // 6. Submit the form
    await page.getByRole('button', { name: /create account/i }).click();

    // 7. Verify redirect to login page with success flag
    await expect(page).toHaveURL(/\/login\?registered=1/, { timeout: 10_000 });

    // 8. Verify success message is shown
    await expect(page.getByText('Account created successfully')).toBeVisible({ timeout: 5_000 });
  });
});
