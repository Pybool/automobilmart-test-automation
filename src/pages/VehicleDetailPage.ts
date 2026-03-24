import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class VehicleDetailPage extends BasePage {
  readonly vehicleTitle: Locator;
  readonly vehiclePrice: Locator;
  readonly vehicleMake: Locator;
  readonly vehicleYear: Locator;
  readonly vehicleEngine: Locator;
  readonly vehicleTransmission: Locator;
  readonly imageGallery: Locator;
  readonly buyNowButton: Locator;
  readonly installmentButton: Locator;
  readonly contactSellerButton: Locator;
  readonly vehicleDescription: Locator;
  readonly vehicleFeatures: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.vehicleTitle = page.locator('[data-testid="vehicle-title"], h1, .vehicle-title').first();
    this.vehiclePrice = page.locator('[data-testid="vehicle-price"], .price, .vehicle-price').first();
    this.vehicleMake = page.locator('[data-testid="vehicle-make"], .make').first();
    this.vehicleYear = page.locator('[data-testid="vehicle-year"], .year').first();
    this.vehicleEngine = page.locator('[data-testid="vehicle-engine"], .engine').first();
    this.vehicleTransmission = page.locator('[data-testid="vehicle-transmission"], .transmission').first();
    this.imageGallery = page.locator('[data-testid="image-gallery"], .gallery, app-gallery').first();
    this.buyNowButton = page.locator('[data-testid="buy-now"], button:has-text("Buy Now"), button:has-text("Purchase")').first();
    this.installmentButton = page.locator('[data-testid="installment-btn"], button:has-text("Installment"), button:has-text("Pay Monthly")').first();
    this.contactSellerButton = page.locator('[data-testid="contact-seller"], button:has-text("Contact")').first();
    this.vehicleDescription = page.locator('[data-testid="description"], .description').first();
    this.vehicleFeatures = page.locator('[data-testid="features"], .features').first();
    this.backButton = page.locator('[data-testid="back-btn"], button:has-text("Back"), a:has-text("Back")').first();
  }

  async gotoBySlug(slug: string): Promise<void> {
    await this.page.goto(`/show-room/${slug}`);
    await this.waitForPageLoad();
  }

  async getPriceText(): Promise<string> {
    return (await this.vehiclePrice.textContent()) || '';
  }

  async getTitleText(): Promise<string> {
    return (await this.vehicleTitle.textContent()) || '';
  }

  async isPageLoaded(): Promise<boolean> {
    await this.page.waitForLoadState('domcontentloaded');
    return true;
  }
}
