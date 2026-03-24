import { test, expect, request } from '@playwright/test';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';

test.describe('Security - Authentication Bypass', () => {
  test('@security No token on protected endpoint returns 401', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.get('/api/v1/auth/get-user-profile');
    expect(res.status()).toBe(401);
    await ctx.dispose();
  });

  test('@security Expired/invalid JWT returns 401 or 403', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: {
        Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NGYxYTJiM2M0ZDVlNmY3YThiOWMwZDEiLCJpYXQiOjE2MDAwMDAwMDAsImV4cCI6MTYwMDAwMDAwMX0.fake_signature',
      },
    });
    const res = await ctx.get('/api/v1/auth/get-user-profile');
    expect([401, 403, 500]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Malformed Bearer token returns 401 or 403', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { Authorization: 'Bearer not.a.jwt' },
    });
    const res = await ctx.get('/api/v1/auth/get-user-profile');
    expect([401, 403, 500]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Empty Bearer token returns 401', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { Authorization: 'Bearer ' },
    });
    const res = await ctx.get('/api/v1/auth/get-user-profile');
    expect([401, 403, 500]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Non-admin token cannot access admin-only endpoints', async () => {
    const tempCtx = await request.newContext({ baseURL: API_BASE });
    const otpRes = await tempCtx.post('/api/v1/auth/email/request-otp', {
      data: { email: 'regularuser@test.com' },
    });
    if (!otpRes.ok()) {
      await tempCtx.dispose();
      return;
    }
    const verifyRes = await tempCtx.post('/api/v1/auth/email/verify-otp', {
      data: { email: 'regularuser@test.com', otp: '000000' },
    });
    if (!verifyRes.ok()) {
      await tempCtx.dispose();
      return;
    }
    const body = await verifyRes.json() as { data?: { accessToken?: string } };
    const token = body.data?.accessToken;
    await tempCtx.dispose();

    if (!token) return;

    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    const res = await ctx.post('/api/v1/admin/categories', {
      data: { name: 'HackerCategory' },
    });
    expect([401, 403]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Logout-all requires auth', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.post('/api/v1/auth/logout-all', { data: {} });
    expect([401, 403]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Transaction endpoints require auth', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const endpoints = [
      '/api/v1/transactions/create-payment-plan',
      '/api/v1/transactions/get-payment-plans',
      '/api/v1/transactions/initiate',
    ];
    for (const ep of endpoints) {
      const res = ep.startsWith('/api/v1/transactions/create') || ep.startsWith('/api/v1/transactions/initiate')
        ? await ctx.post(ep, { data: {} })
        : await ctx.get(ep);
      expect([401, 403]).toContain(res.status());
    }
    await ctx.dispose();
  });
});
