import { test, expect } from '@playwright/test';
import { AuthAPI } from '@api/clients/auth-client';
import { generateTestUser } from '@fixtures/user-factory';

test.describe('Authentication API', () => {
  let authClient: AuthAPI;

  test.beforeEach(() => {
    authClient = new AuthAPI();
    
  });

  test('@smoke @api should register new user successfully', async () => {
    const testUser = generateTestUser();
    const response = await authClient.register(testUser);

    expect(response.status).toBe(201);
    expect(response.data).toHaveProperty('userId');
    expect(response.data).toHaveProperty('token');
    expect(response.data.email).toBe(testUser.email);
  });

  test('@api should login with valid credentials', async () => {
    const testUser = generateTestUser();
    await authClient.register(testUser);

    const loginResponse = await authClient.login({
      email: testUser.email,
      password: testUser.password,
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.data.token).toBeTruthy();
    expect(loginResponse.data.refreshToken).toBeTruthy();
  });

  test('@api should reject login with invalid credentials', async () => {
    const loginResponse = await authClient.login({
      email: 'nonexistent@example.com',
      password: 'wrongpassword',
    });

    expect(loginResponse.status).toBe(401);
    expect(loginResponse.data.error).toBe('Invalid credentials');
  });

  test('@api should refresh token successfully', async () => {
    const testUser = generateTestUser();
    await authClient.register(testUser);
    const loginResponse = await authClient.login({
      email: testUser.email,
      password: testUser.password,
    });

    const refreshResponse = await authClient.refreshToken(
      loginResponse.data.refreshToken
    );

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.data.token).not.toBe(loginResponse.data.token);
  });
});
