import { AuthDataFactory } from 'src/test-data/factories/auth.factory';
import { API_ROUTES } from '../routes/api.routes';
import { BaseApiClient } from '@api/base.client';
import { APIResponse } from '@playwright/test';

interface RequestOtpPayload {
  email: string;
}

interface RequestOtpResponse {
  status: boolean;
  data: { success: boolean; message?: string };
}

interface VerifyOtpPayload {
  email?: string | undefined;
  otp?: string | null | undefined;
}

interface VerifyOtpResponse {
  status: boolean;
  data: { accessToken: string; refreshToken: string; message?: string };
}

export interface UserAttrs {
  email: string;
  isEmailVerified: boolean;
  googleId?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role?: 'user' | 'admin';
  hasVirtualAccount: boolean;
  phoneNumber: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  paystackCustomerCode: string;
  sellerRecipientCode: string;
}

interface UserProfileResponse {
  status: boolean;
  data: UserAttrs;
}

export class AuthApi extends BaseApiClient {
  private factory = new AuthDataFactory();

  /** Sends OTP for login/registration */
  async sendLoginOtp(shouldSendValidEmail: boolean = true): Promise<{
    email: string;
    body: RequestOtpResponse;
    response: APIResponse & { body: RequestOtpResponse };
  }> {
    const route = API_ROUTES.REQUEST_OTP;

    const email = shouldSendValidEmail
      ? this.factory.generateEmail()
      : this.factory.generateInvalidEmail();

    const response = await this.callRoute.post<RequestOtpPayload, RequestOtpResponse>(route, {
      email,
    });

    return { email, body: response.body, response };
  }

  async sendAdminLoginOtp(shouldSendValidEmail: boolean = true): Promise<{
    email: string;
    body: RequestOtpResponse;
    response: APIResponse & { body: RequestOtpResponse };
  }> {
    const route = API_ROUTES.REQUEST_OTP;

    const email = shouldSendValidEmail
      ? this.factory.generateAdminEmail()
      : this.factory.generateInvalidEmail();

    const response = await this.callRoute.post<RequestOtpPayload, RequestOtpResponse>(route, {
      email,
    });

    return { email, body: response.body, response };
  }

  /** Verifies OTP and sets token for future calls */
  async loginUser(
    email: string | null = null,
    otp: string | null = null
  ): Promise<{
    email: string | null;
    body: VerifyOtpResponse;
    response: APIResponse & { body: VerifyOtpResponse };
  }> {
    const route = API_ROUTES.VERIFY_OTP;
    const data: { email?: string; otp?: string | null } = {};
    if (email) {
      data.email = email;
    }
    if (otp) {
      data.otp = otp;
    }
    const response = await this.callRoute.post<VerifyOtpPayload, VerifyOtpResponse>(route, data);
    if (response.body.data.accessToken) this.setToken(response.body.data.accessToken);

    return { email, body: response.body, response };
  }

  /** Automatically passes token if route requires auth */
  async getUserProfile(): Promise<{ body: UserProfileResponse }> {
    const route = API_ROUTES.GET_USER_PROFILE;
    const response = await this.callRoute.get<UserProfileResponse>(route);
    return response;
  }
}
