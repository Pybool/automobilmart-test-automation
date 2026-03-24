import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroSection: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly carListings: Locator;
  readonly navBar: Locator;
  readonly loginButton: Locator;
  readonly showroomLink: Locator;
  readonly carouselSection: Locator;
  readonly newArrivalsSection: Locator;
  readonly hotDealsSection: Locator;

  constructor(page: Page) {
    super(page);
    this.heroSection = page.locator('[data-testid="hero-section"], .hero, app-hero').first();
    this.searchInput = page.locator('[data-testid="search-input"], input[type="search"], input[placeholder*="search" i]').first();
    this.searchButton = page.locator('[data-testid="search-button"], button[type="submit"]').first();
    this.carListings = page.locator('[data-testid="car-listing"], .car-listing, app-vehicle-card').first();
    this.navBar = page.locator('nav, app-navbar, [data-testid="navbar"]').first();
    this.loginButton = page.locator('[data-testid="login-btn"], a[href="/login"], button:has-text("Login"), button:has-text("Sign In")').first();
    this.showroomLink = page.locator('[data-testid="showroom-link"], a[href*="show-room"]').first();
    this.carouselSection = page.locator('[data-testid="carousel"], app-carousel, .carousel').first();
    this.newArrivalsSection = page.locator('[data-testid="new-arrivals"], .new-arrivals').first();
    this.hotDealsSection = page.locator('[data-testid="hot-deals"], .hot-deals').first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.waitForPageLoad();
  }

  async waitForContent(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  async clickShowroom(): Promise<void> {
    await this.showroomLink.click();
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async isNavBarVisible(): Promise<boolean> {
    return this.navBar.isVisible();
  }
}
