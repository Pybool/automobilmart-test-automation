import { APIResponse } from '@playwright/test';

/**
 * Waits for a given number of milliseconds.
 */
export async function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries an async function up to maxAttempts times.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: Error | unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      if (attempt < maxAttempts) {
        await wait(delayMs * attempt);
      }
    }
  }
  throw lastError;
}

/**
 * Generates a unique test identifier.
 */
export function generateTestId(prefix = 'test'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Safely parses JSON from an API response body.
 */
export async function safeParseJson<T>(response: APIResponse): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Extracts pagination info from a response body.
 */
export function extractPagination(body: Record<string, unknown>): {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
} | null {
  if (!body.pagination || typeof body.pagination !== 'object') return null;
  const p = body.pagination as Record<string, unknown>;
  return {
    page: Number(p.page),
    limit: Number(p.limit),
    total: Number(p.total),
    totalPages: Number(p.totalPages),
    hasMore: Boolean(p.hasMore),
  };
}

/**
 * Creates test email addresses with a given role prefix.
 */
export function createTestEmail(role: 'admin' | 'user' | 'guest' = 'user'): string {
  return `${role}_${Date.now()}@automobilmart-test.com`;
}

/**
 * Checks if a string is a valid MongoDB ObjectId format.
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Generates a random price in kobo (Nigerian currency unit).
 */
export function randomPriceInKobo(minNaira = 1_000_000, maxNaira = 50_000_000): number {
  const naira = Math.floor(Math.random() * (maxNaira - minNaira)) + minNaira;
  return naira * 100; // kobo
}
