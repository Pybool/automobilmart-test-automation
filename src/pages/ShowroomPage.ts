import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ShowroomPage extends BasePage {
  readonly vehicleCards: Locator;
  readonly filterSection: Locator;
  readonly priceFilter: Locator;
  readonly makeFilter: Locator;
  readonly yearFilter: Locator;
  readonly searchInput: Locator;
  readonly paginationNext: Locator;
  readonly paginationPrev: Locator;
  readonly loadingSpinner: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.vehicleCards = page.locator('[data-testid="vehicle-card"], .vehicle-card, app-vehicle-card');
    this.filterSection = page.locator('[data-testid="filter-section"], .filter-section, app-filter').first();
    this.priceFilter = page.locator('[data-testid="price-filter"], input[name*="price" i]').first();
    this.makeFilter = page.locator('[data-testid="make-filter"], select[name*="make" i]').first();
    this.yearFilter = page.locator('[data-testid="year-filter"], select[name*="year" i]').first();
    this.searchInput = page.locator('[data-testid="search-input"], input[type="search"]').first();
    this.paginationNext = page.locator('[data-testid="pagination-next"], button[aria-label*="next" i]').first();
    this.paginationPrev = page.locator('[data-testid="pagination-prev"], button[aria-label*="prev" i]').first();
    this.loadingSpinner = page.locator('[data-testid="loading"], .spinner, mat-spinner').first();
    this.noResultsMessage = page.locator('[data-testid="no-results"], .no-results').first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/show-room');
    await this.waitForPageLoad();
  }

  async waitForListings(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async getVehicleCount(): Promise<number> {
    return this.vehicleCards.count();
  }

  async clickVehicle(index: number): Promise<void> {
    await this.vehicleCards.nth(index).click();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.page.keyboard.press('Enter');
  }
}
