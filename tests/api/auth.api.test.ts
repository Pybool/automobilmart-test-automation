import { test, expect } from '../../src/fixtures/fixtures';

test.describe('Authentication API (OTP Flow)', () => {
  // ------------- Start Happy path-----------------
  test('@smoke @api @auth should send OTP successfully', async ({ authApi }) => {
    const { body, response } = await authApi.sendLoginOtp();

    expect(response.ok()).toBeTruthy();
    expect(response.body.status).toBeTruthy();
    expect(response.body.data.success).toBeTruthy();

    expect(body.status).toBeTruthy();
    expect(body.data.success).toBeTruthy();
  });

  test('@smoke @api @auth should verify OTP and login user', async ({ authApi }) => {
    const { email } = await authApi.sendLoginOtp();

    const { response } = await authApi.loginUser(email, '000000');
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toEqual(200);
    expect(response.body.status).toBeTruthy();
    expect(response.body.data.accessToken).toBeDefined();
    expect(response.body.data.refreshToken).toBeDefined();
  });

  test('@smoke @api @auth should retrieve user profile after login', async ({ authApi }) => {
    const { email } = await authApi.sendLoginOtp();
    await authApi.loginUser(email, '000000');

    const profileResponse = await authApi.getUserProfile();

    expect(profileResponse.body.status).toBeTruthy();
    expect(profileResponse.body.data).toBeDefined();
    expect(profileResponse.body.data.email).toBe(email);
  });

  test('@api @auth should reject profile access without login', async ({ authApi }) => {
    const profileResponse = await authApi.getUserProfile();

    expect(profileResponse.body.status).toBeFalsy();
    expect(profileResponse.body.data).toBeUndefined();
  });

  // ------------- End Happy path-----------------
  test('@api @auth when invalid email is sent, should send not OTP successfully', async ({
    authApi,
  }) => {
    const { email, body, response } = await authApi.sendLoginOtp(false);
    expect(response.status()).toEqual(400);
    expect(response.body.status).toBeFalsy();
    expect(response.body.data.success).toBeFalsy();
    expect(body.status).toBeFalsy();
    expect(body.data.success).toBeFalsy();
    expect(body.data.message).toEqual(`Invalid email address '${email}' supplied`);
  });

  test('@api @auth should return (400) bad request and not return access and refresh tokens when valid email is sent, but no otp is sent', async ({
    authApi,
  }) => {
    const { email } = await authApi.sendLoginOtp();

    const { body: loginBody, response } = await authApi.loginUser(email, null);
    expect(response.status()).toEqual(400);
    expect(loginBody.status).toBeFalsy();
    expect(loginBody.data.accessToken).toBeUndefined();
    expect(loginBody.data.refreshToken).toBeUndefined();
    expect(loginBody.data.message).toEqual('No otp code was supplied');
  });

  test('@api @auth should return (401) unauthorized and not return access and refresh tokens when valid email is sent, but wrong otp is sent', async ({
    authApi,
  }) => {
    const { email } = await authApi.sendLoginOtp();

    const { body: loginBody, response } = await authApi.loginUser(email, '000001');
    expect(response.status()).toEqual(401);
    expect(loginBody.status).toBeFalsy();
    expect(loginBody.data.accessToken).toBeUndefined();
    expect(loginBody.data.refreshToken).toBeUndefined();
    expect(loginBody.data.message).toEqual('Invalid OTP');
  });

  test('@api @auth should return (400) bad request and not return access and refresh tokens when Invalid email is sent', async ({
    authApi,
    dataFactory,
  }) => {
    const invalidEmail = dataFactory.generateInvalidEmail();
    const { body: loginBody, response } = await authApi.loginUser(invalidEmail, '000000');
    expect(response.status()).toEqual(400);
    expect(loginBody.status).toBeFalsy();
    expect(loginBody.data.accessToken).toBeUndefined();
    expect(loginBody.data.refreshToken).toBeUndefined();
    expect(loginBody.data.message).toEqual(`Invalid email address '${invalidEmail}' supplied`);
  });

  test('@api @auth should return (400) bad request and not return access and refresh tokens when No email is sent', async ({
    authApi,
  }) => {
    const { body: loginBody, response } = await authApi.loginUser(null, '000000');
    expect(response.status()).toEqual(400);
    expect(loginBody.status).toBeFalsy();
    expect(loginBody.data.accessToken).toBeUndefined();
    expect(loginBody.data.refreshToken).toBeUndefined();
    expect(loginBody.data.message).toContain(`Invalid email address`);
  });
});
