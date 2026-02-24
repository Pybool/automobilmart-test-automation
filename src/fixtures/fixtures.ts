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

/* =====================================================
   ENV CONFIG
===================================================== */

const CI = process.env.CI === 'true';
const BASE_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const REPLICA_SET = 'rs0';
const WORKERS = Number(process.env.PARALLEL_WORKERS || 1);

/* =====================================================
   TYPES
===================================================== */

export type BombardResponse<T> = {
  body: T;
  response: APIResponse;
};

type BombardOptions<T> = {
  requestFn: () => Promise<BombardResponse<T>>;
  times?: number;
  expectBodyStatus?: boolean;
};

type TestFixtures = {
  authApi: AuthApi;
  brandsApi: BrandsApi;
  brandsPublicApi: BrandsApi;
  brandsNoAuthApi: BrandsApi;
  authToken: string;
  authProfile: UserAttrs;
  dataFactory: AuthDataFactory;
  brandFactory: BrandFactory;
  bombardEndpoint: <T>(
    options: BombardOptions<T>
  ) => Promise<BombardResponse<T>[]>;
  clearCollections: (...collectionNames: string[]) => Promise<void>;
  db: null;
  adminRequest: APIRequestContext;
  publicRequest: APIRequestContext;
  noAuthRequest: APIRequestContext;
};

/* =====================================================
   HELPERS
===================================================== */

async function createAuthenticatedContext(
  baseUrl: string,
  email: string
): Promise<APIRequestContext> {
  const tempContext = await req.newContext({ baseURL: baseUrl });

  const otpRes = await tempContext.post('/api/v1/auth/email/request-otp', {
    data: { email },
  });
  if (!otpRes.ok()) throw new Error(`Failed to send OTP: ${otpRes.status()}`);

  const verifyRes = await tempContext.post('/api/v1/auth/email/verify-otp', {
    data: { email, otp: '000000' },
  });
  if (!verifyRes.ok())
    throw new Error(`Failed to verify OTP: ${verifyRes.status()}`);

  const verifyBody = (await verifyRes.json()) as {
    data: { accessToken: string };
  };

  const token = verifyBody.data.accessToken;

  const authContext = await req.newContext({
    baseURL: baseUrl,
    extraHTTPHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  await tempContext.dispose();
  return authContext;
}

function resolveWorkerDbUri(): string {
  if (CI || WORKERS > 1) {
    const workerIndex = Number(process.env.TEST_WORKER_INDEX || 0);
    const dbName = `automobilmart_test_${workerIndex}`;
    return `${BASE_URI}/${dbName}?replicaSet=${REPLICA_SET}&directConnection=true`;
  }

  return 'mongodb://localhost:27017/automobilmart-test';
}

/* =====================================================
   FIXTURES
===================================================== */

export const test = base.extend<TestFixtures>({
  /* ---------------- Data Factories ---------------- */

  dataFactory: async ({}, use) => {
    await use(new AuthDataFactory());
  },

  brandFactory: async ({}, use) => {
    await use(new BrandFactory());
  },

  /* ---------------- Base Auth API ---------------- */

  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  /* ---------------- Auth Token ---------------- */

  authToken: async ({ authApi }, use) => {
    const { email, body } = await authApi.sendLoginOtp();
    if (!body.status) throw new Error('Failed to send OTP');

    const response = await authApi.loginUser(email);
    if (!response.body.status) throw new Error('Failed to verify OTP');

    await use(response.body.data.accessToken);
  },

  /* ---------------- Request Contexts ---------------- */

  adminRequest: async ({}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;
    const email = new AuthDataFactory().generateAdminEmail();

    const context = await createAuthenticatedContext(baseUrl, email);
    await use(context);
    await context.dispose();
  },

  publicRequest: async ({}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;
    const email = new AuthDataFactory().generatePublicEmail();

    const context = await createAuthenticatedContext(baseUrl, email);
    await use(context);
    await context.dispose();
  },

  noAuthRequest: async ({}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;

    const context = await req.newContext({ baseURL: baseUrl });
    await use(context);
    await context.dispose();
  },

  /* ---------------- API Clients ---------------- */

  brandsApi: async ({ adminRequest }, use) => {
    await use(new BrandsApi(adminRequest));
  },

  brandsPublicApi: async ({ publicRequest }, use) => {
    await use(new BrandsApi(publicRequest));
  },

  brandsNoAuthApi: async ({ noAuthRequest }, use) => {
    await use(new BrandsApi(noAuthRequest));
  },

  /* ---------------- Auth Profile ---------------- */

  authProfile: async ({ adminRequest }, use) => {
    const authApi = new AuthApi(adminRequest);
    const response = await authApi.getUserProfile();
    if (!response.body.status) throw new Error('Failed to fetch profile');
    await use(response.body.data);
  },

  /* ---------------- Bombard Utility ---------------- */

  bombardEndpoint: async ({}, use) => {
    const fn = async <T>(
      options: BombardOptions<T>
    ): Promise<BombardResponse<T>[]> => {
      const results = await Promise.all(
        Array.from({ length: options.times ?? 3 }, () =>
          options.requestFn()
        )
      );

      if (options.expectBodyStatus !== undefined) {
        results.forEach((r) => {
          if (
            r.body &&
            typeof r.body === 'object' &&
            'status' in r.body
          ) {
            expect(
              (r.body as { status: unknown }).status
            ).toBe(options.expectBodyStatus);
          }
        });
      }

      return results;
    };

    await use(fn);
  },

  /* ---------------- Clear Collections ---------------- */

  clearCollections: async ({}, use) => {
    const fn = async (...collectionNames: string[]):Promise<void> => {
      const uri = resolveWorkerDbUri();
      const conn = await mongoose.createConnection(uri).asPromise();
      const db = conn.db!;

      for (const name of collectionNames) {
        const exists = await db.listCollections({ name }).toArray();
        if (exists.length > 0) {
          await db.collection(name).deleteMany({});
        }
      }

      await conn.close();
    };

    await use(fn);
  },

  /* ---------------- DB Setup ---------------- */

  db: async ({}, use) => {
    await connectTestDB();
    await use(null);
    await mongoose.disconnect();
  },
});

export { expect };