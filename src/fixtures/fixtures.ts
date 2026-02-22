import {
  APIResponse,
  test as base,
  expect,
  request as req,
  APIRequestContext,
} from '@playwright/test';

import { AuthApi, UserAttrs } from '../api/clients/auth.api';
import { AuthDataFactory } from '../test-data/factories/auth.factory';
import { connectTestDB } from './mongo-fixture';
import mongoose from 'mongoose';
import { BrandsApi } from '@api/clients/brands.api';
import { BrandFactory } from 'src/test-data/factories/brand.factory';
import { Config } from '@config/test-config';

type BombardOptions<T> = {
  requestFn: () => Promise<APIResponse & { body: T }>;
  times?: number;
  expectBodyStatus?: boolean;
};

type TestFixtures = {
  authApi: AuthApi;
  brandsApi: BrandsApi;
  authToken: string;
  authProfile: UserAttrs;
  dataFactory: AuthDataFactory;
  brandFactory: BrandFactory;
  bombardEndpoint: <T>(options: BombardOptions<T>) => Promise<(APIResponse & { body: T })[]>;
  db: null;
  adminRequest: APIRequestContext;
};

export const test = base.extend<TestFixtures>({
  // ----------------------------
  // Test Data Factories
  // ----------------------------

  dataFactory: async ({}, use) => {
    await use(new AuthDataFactory());
  },

  brandFactory: async ({}, use) => {
    await use(new BrandFactory());
  },

  // ----------------------------
  // Base Auth API (unauthenticated)
  // ----------------------------

  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  // ----------------------------
  // Normal User Token
  // ----------------------------

  authToken: async ({ authApi }, use) => {
    const { email, body } = await authApi.sendLoginOtp();
    if (!body.status) throw new Error('Failed to send OTP');

    const response = await authApi.loginUser(email);
    if (!response.body.status) throw new Error('Failed to verify OTP');

    await use(response.body.data.accessToken);
  },

  // ----------------------------
  // Admin Authenticated Request Context
  // req.newContext() has no baseURL, so all URLs must be absolute.
  // ----------------------------

  adminRequest: async ({}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl; // e.g. "http://localhost:3000"
    const email = new AuthDataFactory().generateAdminEmail();

    const tempContext = await req.newContext({ baseURL: baseUrl });

    const otpRes = await tempContext.post('/api/v1/auth/email/request-otp', {
      data: { email },
    });
    if (!otpRes.ok()) throw new Error(`Failed to send admin OTP: ${otpRes.status()}`);

    const verifyRes = await tempContext.post('/api/v1/auth/email/verify-otp', {
      data: { email, otp: '000000' },
    });
    if (!verifyRes.ok()) throw new Error(`Failed to verify admin OTP: ${verifyRes.status()}`);

    const verifyBody = (await verifyRes.json()) as { data: { accessToken: string } };
    const token = verifyBody.data.accessToken;

    // New context with auth baked in — this propagates automatically to all
    // requests made via this context, including multipart uploads.
    const authContext = await req.newContext({
      baseURL: baseUrl,
      extraHTTPHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    await use(authContext);

    await authContext.dispose();
    await tempContext.dispose();
  },

  // ----------------------------
  // Authenticated Brands API
  // Uses adminRequest context — auth is carried via extraHTTPHeaders,
  // no need to call setToken() on the client.
  // ----------------------------

  brandsApi: async ({ adminRequest }, use) => {
    await use(new BrandsApi(adminRequest));
  },

  // ----------------------------
  // Authenticated Profile
  // ----------------------------

  authProfile: async ({ adminRequest }, use) => {
    const authApi = new AuthApi(adminRequest);
    const response = await authApi.getUserProfile();
    if (!response.body.status) throw new Error('Failed to fetch profile');
    await use(response.body.data);
  },

  // ----------------------------
  // Bombard Endpoint Utility
  // ----------------------------

  bombardEndpoint: async ({}, use) => {
    const fn = async <T>(options: BombardOptions<T>): Promise<(APIResponse & { body: T })[]> => {
      const results = await Promise.all(
        Array.from({ length: options.times ?? 3 }, () => options.requestFn())
      );

      if (options.expectBodyStatus !== undefined) {
        results.forEach((r) => {
          if ('body' in r && r.body !== null && typeof r.body === 'object' && 'status' in r.body) {
            expect((r.body as { status: unknown }).status).toBe(options.expectBodyStatus);
          }
        });
      }

      return results;
    };

    await use(fn);
  },

  // ----------------------------
  // Database Fixture
  // ----------------------------

  db: async ({}, use) => {
    await connectTestDB();
    await use(null);
    await mongoose.disconnect();
  },
});

export { expect };
