import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { Config } from '@config/test-config';
import { ILoginPage  } from '@pages/LoginPage';

interface SearchPage {  }
interface CheckoutPage {  }

interface TestData {
  [key: string]: unknown;
}

export interface CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  config: Config;
  currentUser?: { email: string };
  testData?: TestData;
  loginPage?: ILoginPage ;
  searchPage?: SearchPage;
  checkoutPage?: CheckoutPage;
}

export class CustomWorldImpl extends World implements CustomWorld {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  config: Config;
  currentUser?: { email: string };
  testData?: TestData;
  loginPage?: ILoginPage ;
  searchPage?: SearchPage;
  checkoutPage?: CheckoutPage;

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
      viewport: { width: 1920, height: 1080 },
      recordVideo: process.env.RECORD_VIDEO === 'true' ? { dir: 'videos/' } : undefined,
    });

    this.page = await this.context.newPage();
  }

  async cleanup(): Promise<void> {
    await this.page?.close();
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(CustomWorldImpl);