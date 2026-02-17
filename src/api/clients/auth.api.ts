import { expect } from '@playwright/test';
import { TestDataFactory } from 'src/test-data/factory';
import { API_ROUTES } from '../routes/api.routes';
import { BaseApiClient } from '@api/base.client';

interface RequestOtpResponse {
  status: boolean;
  data: { success: boolean };
}

interface VerifyOtpResponse {
  status: boolean;
  data: { accessToken: string; refreshToken: string };
}

interface UserProfileResponse {
  status: boolean;
  data: any;
}

export class AuthApi extends BaseApiClient {
  private factory = new TestDataFactory();

  /** Sends OTP for login/registration */
  async sendLoginOtp() {
    const route = API_ROUTES.REQUEST_OTP;
    const email = this.factory.generateEmail();

    const response = await this.callRoute.post(route, { email });
    expect(response.ok()).toBeTruthy();
    const body: RequestOtpResponse = await response.json();
    expect(body.status).toBeTruthy();
    expect(body.data.success).toBeTruthy();

    return { email, body, response };
  }

  /** Verifies OTP and sets token for future calls */
  async loginUser(email: string, otp: string = '000000') {
    const route = API_ROUTES.VERIFY_OTP;
    const response = await this.callRoute.post(route, { email, otp });

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toEqual(200);

    const body: VerifyOtpResponse = await response.json();
    expect(body.status).toBeTruthy();
    expect(body.data.accessToken).toBeDefined();
    expect(body.data.refreshToken).toBeDefined();

    // Store token for routes that require auth
    this.setToken(body.data.accessToken);

    return { email, body, response };
  }

  /** Automatically passes token if route requires auth */
  async getUserProfile() {
    const route = API_ROUTES.GET_USER_PROFILE;

    const response = await this.callRoute.get(route);

    const body: UserProfileResponse = await response.json();
    return body;
  }
}
