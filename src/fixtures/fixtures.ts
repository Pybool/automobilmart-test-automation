import { test as base } from '@playwright/test';
import { AuthApi } from '../api/clients/auth.api';
import { TestDataFactory } from '../test-data/factory';

type TestFixtures = {
  authApi: AuthApi;
  authToken: string;
  authProfile: string;
  dataFactory: TestDataFactory;
};

export const test = base.extend<TestFixtures>({
  dataFactory: async ({}, use) => {
    await use(new TestDataFactory());
  },

  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  // Automatically create or login user before each twest
  authToken: async ({ authApi }, use) => {
    const { email, body } = await authApi.sendLoginOtp();
    if (!body.status) throw new Error('Failed to start authentication [OTP SEND FAILED]');
    const response = await authApi.loginUser(email);
    if (!response.body.status)
    throw new Error('Failed to start authentication [OTP VERIFICATION FAILED]');
    authApi.setToken(response.body.data.accessToken);
    await use(response.body.data.accessToken);
  },

  authProfile: async ({ authApi }, use) => {
    const response = await authApi.getUserProfile();
    const profile = response.data;
    if (!response.status || !profile) throw new Error('Failed to fetch user profile');
    expect(profile.email).toContain('qa.');
    await use(response.data);
  },
});

export { expect } from '@playwright/test';
