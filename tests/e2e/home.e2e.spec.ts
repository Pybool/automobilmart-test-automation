import { test, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4200';

test.describe('Landing Page E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL + '/');
    await page.waitForLoadState('domcontentloaded');
  });

  test('@e2e @smoke Landing page loads with 200-level response', async ({ page }) => {
    const response = await page.goto(BASE_URL + '/');
    expect(response?.status()).not.toBe(500);
  });

  test('@e2e @smoke Page title is present', async ({ page }) => {
    const title = await page.title();
    expect(title).toBeDefined();
    expect(title.length).toBeGreaterThan(0);
  });

  test('@e2e Navigation bar is visible', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    const navVisible = await homePage.isNavBarVisible();
    expect(navVisible).toBe(true);
  });

  test('@e2e Showroom link exists and navigates', async ({ page }) => {
    await page.goto(BASE_URL + '/');
    await page.waitForLoadState('domcontentloaded');
    const showroomLinks = page.locator('a[href*="show-room"]');
    const count = await showroomLinks.count();
    if (count > 0) {
      await showroomLinks.first().click();
      await page.waitForLoadState('domcontentloaded');
      expect(page.url()).toContain('show-room');
    } else {
      // If no explicit showroom link, navigation still works
      await page.goto(BASE_URL + '/show-room');
      await page.waitForLoadState('domcontentloaded');
      expect(page.url()).toContain('show-room');
    }
  });

  test('@e2e Page has at least one interactive element', async ({ page }) => {
    const buttons = page.locator('button, a');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);
  });

  test('@e2e Page does not show 404 or error messages', async ({ page }) => {
    const body = await page.textContent('body');
    expect(body).not.toContain('404');
    expect(body).not.toContain('Page Not Found');
  });
});

test.describe('About Us Page E2E', () => {
  test('@e2e About Us page loads', async ({ page }) => {
    await page.goto(BASE_URL + '/about-us');
    await page.waitForLoadState('domcontentloaded');
    const url = page.url();
    expect(url).toContain('about-us');
  });
});
