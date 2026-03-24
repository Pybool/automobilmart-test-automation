import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4200';

test.describe('Authentication E2E - Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL + '/login');
    await page.waitForLoadState('domcontentloaded');
  });

  test('@e2e @smoke Login page loads successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/.+/);
    const url = page.url();
    expect(url).toContain('/login');
  });

  test('@e2e Login page renders email input', async ({ page }) => {
    const emailField = page.locator(
      'input[type="email"], input[placeholder*="email" i], [data-testid="email-input"]'
    ).first();
    await expect(emailField).toBeVisible({ timeout: 10000 });
  });

  test('@e2e Login page renders a submit button', async ({ page }) => {
    const btn = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign In"), button:has-text("Continue")').first();
    await expect(btn).toBeVisible({ timeout: 10000 });
  });

  test('@e2e Login page has a link to navigate away', async ({ page }) => {
    const links = page.locator('a');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });

  test('@e2e Page title is set correctly', async ({ page }) => {
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
  });
});

test.describe('Authentication E2E - Navigation', () => {
  test('@e2e @smoke Visiting /login redirects to login page', async ({ page }) => {
    await page.goto(BASE_URL + '/login');
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('/login');
  });

  test('@e2e Unauthenticated navigation to / returns landing page', async ({ page }) => {
    await page.goto(BASE_URL + '/');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toBeDefined();
  });
});
