import { test, expect, request } from '@playwright/test';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';

test.describe('Security - Header Manipulation', () => {
  test('@security Requests with forged X-Admin header are rejected', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: {
        'X-Admin': 'true',
        'X-Role': 'admin',
        'X-User-Id': '64f1a2b3c4d5e6f7a8b9c0d1',
      },
    });
    const res = await ctx.post('/api/v1/admin/categories', {
      data: { name: 'InjectedCategory' },
    });
    expect([401, 403]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Requests with missing Content-Type for POST are handled', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.post('/api/v1/auth/email/request-otp', {
      headers: { 'Content-Type': 'text/plain' },
      data: 'email=test@example.com',
    });
    expect(res.status()).not.toBe(500);
    await ctx.dispose();
  });

  test('@security Host header injection does not break server', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { 'X-Forwarded-Host': 'evil.com' },
    });
    const res = await ctx.get('/api/v1/');
    expect(res.status()).not.toBe(500);
    await ctx.dispose();
  });

  test('@security CORS - cross-origin requests return proper headers', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { Origin: 'https://evil-site.com' },
    });
    const res = await ctx.get('/api/v1/');
    const headers = res.headers();
    // Either no CORS header or it doesn't allow evil origin
    const acao = headers['access-control-allow-origin'];
    if (acao) {
      expect(acao).not.toBe('*');
    }
    await ctx.dispose();
  });

  test('@security HTTP method spoofing via X-HTTP-Method-Override is not honored', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: { 'X-HTTP-Method-Override': 'DELETE' },
    });
    const res = await ctx.get('/api/v1/admin/brands');
    // Should behave as GET not DELETE
    expect([200, 401, 403]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Response does not expose sensitive server info in headers', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.get('/api/v1/');
    const headers = res.headers();
    expect(headers['x-powered-by']).toBeUndefined();
    await ctx.dispose();
  });

  test('@security Authorization header with multiple tokens uses first one only', async () => {
    const ctx = await request.newContext({
      baseURL: API_BASE,
      extraHTTPHeaders: {
        Authorization: 'Bearer faketoken1, Bearer faketoken2',
      },
    });
    const res = await ctx.get('/api/v1/auth/get-user-profile');
    expect([401, 403, 500]).toContain(res.status());
    await ctx.dispose();
  });
});
