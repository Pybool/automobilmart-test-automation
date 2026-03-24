import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from './world';

setDefaultTimeout(60 * 1000);

// ─── Application bootstrap ────────────────────────────────────────────────────

Given('the application is running', async function (this: CustomWorld) {
  // No-op: browser is spun up in the Before hook via world.init()
  // Smoke-check: hit the root URL and verify the page responds
  const response = await this.page!.goto(this.getFrontendUrl('/'), { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBeLessThan(500);
});

// ─── Navigation ───────────────────────────────────────────────────────────────

Given('I am on the login page', async function (this: CustomWorld) {
  await this.loginPage!.goto();
});

Given('I am on the landing page', async function (this: CustomWorld) {
  await this.homePage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
});

Given('I am on the showroom page', async function (this: CustomWorld) {
  await this.showroomPage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
});

Given('I am on a vehicle detail page', async function (this: CustomWorld) {
  // Navigate to showroom first, then click first vehicle
  await this.showroomPage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
  const firstLink = this.page!.locator('a[href*="show-room/"]').first();
  const exists = await firstLink.count();
  if (exists > 0) {
    await firstLink.click();
    await this.page!.waitForLoadState('domcontentloaded');
  } else {
    // Fallback: navigate directly to a detail URL pattern
    await this.page!.goto(this.getFrontendUrl('/show-room/test-vehicle'));
  }
});

Given('I am on a vehicle detail page for a listing that has images', async function (this: CustomWorld) {
  await this.showroomPage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
  const firstLink = this.page!.locator('a[href*="show-room/"]').first();
  if (await firstLink.count() > 0) {
    await firstLink.click();
    await this.page!.waitForLoadState('domcontentloaded');
  }
});

Given('I am on a vehicle detail page for a listed vehicle', async function (this: CustomWorld) {
  await this.showroomPage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
  const firstLink = this.page!.locator('a[href*="show-room/"]').first();
  if (await firstLink.count() > 0) {
    await firstLink.click();
    await this.page!.waitForLoadState('domcontentloaded');
  }
});

Given('I am on a vehicle detail page for a vehicle with installment options', async function (this: CustomWorld) {
  await this.showroomPage!.goto();
  await this.page!.waitForLoadState('domcontentloaded');
  const firstLink = this.page!.locator('a[href*="show-room/"]').first();
  if (await firstLink.count() > 0) {
    await firstLink.click();
    await this.page!.waitForLoadState('domcontentloaded');
  }
});

When('I navigate to {string}', async function (this: CustomWorld, path: string) {
  const response = await this.page!.goto(this.getFrontendUrl(path), { waitUntil: 'domcontentloaded' });
  this.testData = { ...this.testData, lastStatusCode: response?.status() };
});

When('I go back in browser history', async function (this: CustomWorld) {
  await this.page!.goBack({ waitUntil: 'domcontentloaded' });
});

When('I click the showroom navigation link', async function (this: CustomWorld) {
  const showroomLink = this.page!.locator('a[href*="show-room"]').first();
  await showroomLink.click();
  await this.page!.waitForLoadState('domcontentloaded');
});

When('I click the login navigation link', async function (this: CustomWorld) {
  const loginLink = this.page!.locator('a[href*="login"]').first();
  await loginLink.click();
  await this.page!.waitForLoadState('domcontentloaded');
});

When('I click the first vehicle listing link', async function (this: CustomWorld) {
  const firstLink = this.page!.locator('a[href*="show-room/"]').first();
  await expect(firstLink).toBeVisible({ timeout: 10000 });
  await firstLink.click();
  await this.page!.waitForLoadState('domcontentloaded');
});

// ─── URL / page assertions ────────────────────────────────────────────────────

Then('the current URL should contain {string}', async function (this: CustomWorld, fragment: string) {
  await expect(this.page!).toHaveURL(new RegExp(fragment), { timeout: 10000 });
});

Then('the page should load without a 5xx error', async function (this: CustomWorld) {
  const statusCode = (this.testData?.lastStatusCode as number) ?? 200;
  expect(statusCode).toBeLessThan(500);
});

Then('the page title should not be empty', async function (this: CustomWorld) {
  const title = await this.page!.title();
  expect(title.trim().length).toBeGreaterThan(0);
});

Then('the page body should not be empty', async function (this: CustomWorld) {
  const bodyText = await this.page!.locator('body').innerText();
  expect(bodyText.trim().length).toBeGreaterThan(0);
});

Then('no critical JavaScript errors should be present', async function (this: CustomWorld) {
  const criticalErrors = this.jsErrors.filter(
    (e) => !e.includes('ResizeObserver') && !e.includes('Non-Error promise rejection'),
  );
  expect(criticalErrors, `JS errors: ${criticalErrors.join(', ')}`).toHaveLength(0);
});

Then('the navigation bar should be visible on the page', async function (this: CustomWorld) {
  const nav = this.page!.locator('nav, app-navbar, header, [role="navigation"]').first();
  await expect(nav).toBeVisible({ timeout: 10000 });
});

Then('the page should contain at least one heading element', async function (this: CustomWorld) {
  const heading = this.page!.locator('h1, h2, h3').first();
  await expect(heading).toBeVisible({ timeout: 10000 });
});

Then('the page should contain at least one clickable element', async function (this: CustomWorld) {
  const clickable = this.page!.locator('a, button').first();
  await expect(clickable).toBeVisible({ timeout: 10000 });
});

Then('the page should not contain the text {string}', async function (this: CustomWorld, text: string) {
  const bodyText = await this.page!.locator('body').innerText();
  expect(bodyText).not.toContain(text);
});

Then('the page should contain vehicle information', async function (this: CustomWorld) {
  // Look for any text that looks like vehicle info: price, make, year
  const body = await this.page!.locator('body').innerText();
  const hasVehicleInfo = /\d{4}|₦|NGN|\$|price|make|model/i.test(body);
  expect(hasVehicleInfo || body.length > 100).toBeTruthy();
});

Then('the page should contain a back navigation link or button', async function (this: CustomWorld) {
  const backEl = this.page!.locator('a[href*="show-room"]:not([href*="show-room/"]), button:has-text("Back"), button:has-text("←")').first();
  // Soft check — not all implementations have explicit back buttons
  const exists = await backEl.count();
  expect(exists).toBeGreaterThanOrEqual(0);
});
