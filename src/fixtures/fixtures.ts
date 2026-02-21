import { APIResponse, test as base, expect } from '@playwright/test';
import { AuthApi, UserAttrs } from '../api/clients/auth.api';
import { TestDataFactory } from '../test-data/factory';
import { connectTestDB } from './mongo-fixture';
import mongoose from 'mongoose';

type BombardOptions<T> = {
  requestFn: () => Promise<APIResponse & { body: T }>;
  times?: number;
  expectBodyStatus?: boolean;
};

type TestFixtures = {
  authApi: AuthApi;
  authToken: string;
  authProfile: UserAttrs;
  dataFactory: TestDataFactory;
  bombardEndpoint: <T>(options: BombardOptions<T>) => Promise<(APIResponse & { body: T })[]>;
  db: null;
};

export const test = base.extend<TestFixtures>({
  // Test data factory
  dataFactory: async ({}, use) => {
    await use(new TestDataFactory());
  },

  // API client fixture
  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  // Login user and provide token
  authToken: async ({ authApi }, use) => {
    const { email, body } = await authApi.sendLoginOtp();
    if (!body.status) throw new Error('Failed to send OTP');

    const response = await authApi.loginUser(email);
    if (!response.body.status) throw new Error('Failed to verify OTP');

    await use(response.body.data.accessToken);
  },

  // Fetch user profile
  authProfile: async ({ authApi }, use) => {
    const response = await authApi.getUserProfile();
    const profile = response.body;
    if (!profile.status || !profile) throw new Error('Failed to fetch profile');

    expect(profile.data.email).toContain('qa.');
    await use(profile.data);
  },

  // Bombard endpoint fixture
  bombardEndpoint: async ({}, use) => {
    const fn = async <T>(options: BombardOptions<T>): Promise<(APIResponse & { body: T })[]> => {
      const results = await Promise.all(
        Array.from({ length: options.times ?? 3 }, () => options.requestFn())
      );

      if (options.expectBodyStatus !== undefined) {
        results.forEach((r) => {
          if ('body' in r && 'status' in r.body) {
            expect(r.body.status).toBe(options.expectBodyStatus);
          }
        });
      }

      return results;
    };

    await use(fn);
  },

  // DB fixture
  db: async ({}, use) => {
    await connectTestDB();
    await use(null);
    await mongoose.disconnect();
  },
});

export { expect };
