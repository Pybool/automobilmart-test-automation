export class Config {
  readonly baseUrl: string;
  readonly apiBaseUrl: string;
  readonly defaultPassword: string;
  readonly adminEmail: string;
  readonly adminPassword: string;
  readonly timeout: number;

  constructor() {
    this.baseUrl = process.env.BASE_URL || 'https://staging.automobilmart.com';
    this.apiBaseUrl = process.env.API_BASE_URL || 'https://api.staging.automobilmart.com';
    this.defaultPassword = process.env.DEFAULT_PASSWORD || 'Test@123';
    this.adminEmail = process.env.ADMIN_USERNAME || 'admin@test.com';
    this.adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    this.timeout = parseInt(process.env.TIMEOUT || '30000');
  }

  isCI(): boolean {
    return process.env.CI === 'true';
  }

  getEnvironment(): string {
    return process.env.NODE_ENV || 'test';
  }
}
