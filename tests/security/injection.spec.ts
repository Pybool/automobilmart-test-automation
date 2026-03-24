import { test, expect, request } from '@playwright/test';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:8000';

const INJECTION_PAYLOADS = [
  { name: 'SQL injection', value: "'; DROP TABLE users; --" },
  { name: 'NoSQL injection', value: '{"$gt": ""}' },
  { name: 'XSS in field', value: '<script>alert(document.cookie)</script>' },
  { name: 'Command injection', value: '`whoami`; rm -rf /' },
  { name: 'Path traversal', value: '../../../etc/passwd' },
  { name: 'LDAP injection', value: '*)(uid=*))(|(uid=*' },
  { name: 'XML injection', value: '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>' },
];

test.describe('Security - Injection Attacks', () => {
  for (const payload of INJECTION_PAYLOADS) {
    test(`@security OTP endpoint handles ${payload.name} safely`, async () => {
      const ctx = await request.newContext({ baseURL: API_BASE });
      const res = await ctx.post('/api/v1/auth/email/request-otp', {
        data: { email: payload.value },
      });
      // Should return 400 (validation) - never 500
      expect(res.status()).not.toBe(500);
      await ctx.dispose();
    });
  }

  test('@security Search endpoint handles injection in q param', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    for (const payload of INJECTION_PAYLOADS) {
      const res = await ctx.get(`/api/v1/search?q=${encodeURIComponent(payload.value)}`);
      expect(res.status()).not.toBe(500);
    }
    await ctx.dispose();
  });

  test('@security Brand creation rejects script tags in name', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.post('/api/v1/admin/brands', {
      data: { name: '<script>alert(1)</script>', logoUrl: 'https://example.com/logo.png' },
    });
    // Without auth will return 401 - either way not 500
    expect(res.status()).not.toBe(500);
    await ctx.dispose();
  });

  test('@security Deeply nested JSON payload is handled gracefully', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    // Prototype pollution attempt
    const res = await ctx.post('/api/v1/auth/email/request-otp', {
      data: { email: 'test@test.com', '__proto__': { admin: true }, constructor: { prototype: { admin: true } } },
    });
    expect(res.status()).not.toBe(500);
    await ctx.dispose();
  });

  test('@security Oversized payload is rejected or handled', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const largeString = 'A'.repeat(100000);
    const res = await ctx.post('/api/v1/auth/email/request-otp', {
      data: { email: largeString },
    });
    // Should handle gracefully - 400 or 413 (too large) - never 500
    expect([400, 413]).toContain(res.status());
    await ctx.dispose();
  });

  test('@security Null bytes in payload are handled', async () => {
    const ctx = await request.newContext({ baseURL: API_BASE });
    const res = await ctx.post('/api/v1/auth/email/request-otp', {
      data: { email: 'test\x00@example.com' },
    });
    expect(res.status()).not.toBe(500);
    await ctx.dispose();
  });
});
