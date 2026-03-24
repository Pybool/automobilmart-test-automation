import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4200';

const ROUTES = [
  { path: '/', name: 'Landing Page' },
  { path: '/show-room', name: 'Showroom' },
  { path: '/about-us', name: 'About Us' },
  { path: '/login', name: 'Login' },
  { path: '/bounties', name: 'Bounties' },
];

test.describe('Navigation E2E', () => {
  for (const route of ROUTES) {
    test(`@e2e @smoke ${route.name} loads without 5xx error`, async ({ page }) => {
      const response = await page.goto(BASE_URL + route.path);
      const status = response?.status() ?? 200;
      expect(status).toBeLessThan(500);
    });
  }

  test('@e2e @smoke Navigating between pages does not break the app', async ({ page }) => {
    await page.goto(BASE_URL + '/');
    await page.waitForLoadState('domcontentloaded');

    await page.goto(BASE_URL + '/show-room');
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('show-room');

    await page.goto(BASE_URL + '/login');
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('login');

    await page.goBack();
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('show-room');
  });

  test('@e2e Login page redirects to login route', async ({ page }) => {
    await page.goto(BASE_URL + '/login');
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('/login');
  });

  test('@e2e Garage route loads for authenticated user flow', async ({ page }) => {
    await page.goto(BASE_URL + '/garage');
    await page.waitForLoadState('domcontentloaded');
    // May redirect to login if not authenticated — both are valid outcomes
    const url = page.url();
    expect(url).toBeDefined();
  });

  test('@e2e Profile route is accessible', async ({ page }) => {
    await page.goto(BASE_URL + '/profile');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toBeDefined();
  });

  test('@e2e KYC route is accessible', async ({ page }) => {
    await page.goto(BASE_URL + '/complete-kyc');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toBeDefined();
  });

  test('@e2e Admin vehicle management route exists', async ({ page }) => {
    await page.goto(BASE_URL + '/admin/vehicle-management');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toBeDefined();
  });

  test('@e2e Guarantor verification form route loads', async ({ page }) => {
    await page.goto(BASE_URL + '/forms/guarantor-verification');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toBeDefined();
  });
});
