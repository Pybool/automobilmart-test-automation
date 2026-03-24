import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium, firefox, webkit, APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { Config } from '@config/test-config';
import { LoginPage } from '@pages/LoginPage';
import { HomePage } from '@pages/HomePage';
import { ShowroomPage } from '@pages/ShowroomPage';
import { VehicleDetailPage } from '@pages/VehicleDetailPage';
import { DashboardPage } from '@pages/DashboardPage';

export interface CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  apiRequest?: APIRequestContext;
  config: Config;
  currentUser?: { email: string; token?: string };
  testData?: Record<string, unknown>;
  jsErrors: string[];

  // Page Objects
  loginPage?: LoginPage;
  homePage?: HomePage;
  showroomPage?: ShowroomPage;
  vehicleDetailPage?: VehicleDetailPage;
  dashboardPage?: DashboardPage;
}

export class CustomWorldImpl extends World implements CustomWorld {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  apiRequest?: APIRequestContext;
  config: Config;
  currentUser?: { email: string; token?: string };
  testData?: Record<string, unknown>;
  jsErrors: string[] = [];

  loginPage?: LoginPage;
  homePage?: HomePage;
  showroomPage?: ShowroomPage;
  vehicleDetailPage?: VehicleDetailPage;
  dashboardPage?: DashboardPage;

  constructor(options: IWorldOptions) {
    super(options);
    this.config = new Config();
  }

  async init(): Promise<void> {
    const browserType = process.env.BROWSER || 'chromium';
    const headless = process.env.HEADLESS !== 'false';

    switch (browserType) {
      case 'firefox':
        this.browser = await firefox.launch({ headless });
        break;
      case 'webkit':
        this.browser = await webkit.launch({ headless });
        break;
      default:
        this.browser = await chromium.launch({ headless });
    }

    this.context = await this.browser.newContext({
      baseURL: this.config.baseUrl,
      viewport: { width: 1920, height: 1080 },
      ignoreHTTPSErrors: true,
      recordVideo: process.env.RECORD_VIDEO === 'true' ? { dir: 'videos/' } : undefined,
    });

    this.page = await this.context.newPage();
    this.jsErrors = [];

    // Capture JS errors
    this.page.on('pageerror', (err) => {
      this.jsErrors.push(err.message);
    });

    // Initialise page objects
    this.loginPage = new LoginPage(this.page);
    this.homePage = new HomePage(this.page);
    this.showroomPage = new ShowroomPage(this.page);
    this.vehicleDetailPage = new VehicleDetailPage(this.page);
    this.dashboardPage = new DashboardPage(this.page);

    // API request context for hybrid steps
    this.apiRequest = await playwrightRequest.newContext({
      baseURL: this.config.apiBaseUrl,
    });
  }

  async cleanup(): Promise<void> {
    await this.apiRequest?.dispose();
    await this.page?.close();
    await this.context?.close();
    await this.browser?.close();
  }

  getPage(): Page {
    if (!this.page) throw new Error('Page not initialised — call world.init() first');
    return this.page;
  }

  getFrontendUrl(path = '/'): string {
    return `${this.config.baseUrl}${path}`;
  }
}

setWorldConstructor(CustomWorldImpl);
