import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly welcomeMessage: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;
  readonly profileLink: Locator;
  readonly garageLink: Locator;
  readonly notificationsIcon: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMessage = page.locator('[data-testid="welcome-msg"], .welcome, h1, h2').first();
    this.userMenu = page.locator('[data-testid="user-menu"], .user-menu, .avatar').first();
    this.logoutButton = page.locator('[data-testid="logout"], button:has-text("Logout"), button:has-text("Sign Out")').first();
    this.profileLink = page.locator('[data-testid="profile-link"], a[href*="profile"]').first();
    this.garageLink = page.locator('[data-testid="garage-link"], a[href*="garage"]').first();
    this.notificationsIcon = page.locator('[data-testid="notifications"], .notifications-icon').first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
    await this.waitForPageLoad();
  }

  async logout(): Promise<void> {
    await this.userMenu.click();
    await this.logoutButton.click();
  }

  async isLoggedIn(): Promise<boolean> {
    await this.page.waitForLoadState('domcontentloaded');
    return this.page.url().includes('/dashboard');
  }
}
