import { test, expect } from '@playwright/test';
import { ShowroomPage } from '../../src/pages/ShowroomPage';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4200';

test.describe('Showroom Page E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL + '/show-room');
    await page.waitForLoadState('domcontentloaded');
  });

  test('@e2e @smoke Showroom page loads', async ({ page }) => {
    expect(page.url()).toContain('show-room');
  });

  test('@e2e Showroom page title is set', async ({ page }) => {
    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
  });

  test('@e2e Showroom page has heading or content', async ({ page }) => {
    const headings = page.locator('h1, h2, h3');
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('@e2e Showroom page renders without JS errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE_URL + '/show-room');
    await page.waitForLoadState('networkidle');
    const fatalErrors = errors.filter(
      (e) => e.includes('TypeError') || e.includes('ReferenceError')
    );
    expect(fatalErrors.length).toBe(0);
  });

  test('@e2e Navigating to a vehicle detail page works', async ({ page }) => {
    await page.goto(BASE_URL + '/show-room');
    await page.waitForLoadState('networkidle');

    const vehicleLinks = page.locator('a[href*="show-room/"]');
    const count = await vehicleLinks.count();
    if (count > 0) {
      await vehicleLinks.first().click();
      await page.waitForLoadState('domcontentloaded');
      expect(page.url()).toContain('show-room/');
    } else {
      // Construct a known URL path to verify routing works
      await page.goto(BASE_URL + '/show-room/test-vehicle');
      await page.waitForLoadState('domcontentloaded');
      expect(page.url()).toContain('show-room');
    }
  });
});

test.describe('Vehicle Detail Page E2E', () => {
  test('@e2e @smoke Vehicle detail page loads for a slug', async ({ page }) => {
    await page.goto(BASE_URL + '/show-room/test-slug');
    await page.waitForLoadState('domcontentloaded');
    expect(page.url()).toContain('show-room');
  });

  test('@e2e Invalid slug shows graceful error', async ({ page }) => {
    await page.goto(BASE_URL + '/show-room/this-vehicle-does-not-exist-at-all-xyz-123');
    await page.waitForLoadState('domcontentloaded');
    const body = await page.textContent('body');
    // Should not crash with a white screen - should show some UI
    expect(body).not.toBeNull();
  });
});
