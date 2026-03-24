import {
  APIResponse,
  test as base,
  expect,
  request as req,
  APIRequestContext,
} from '@playwright/test';
import { SmartPactTestContext } from 'smart-pact';
import { AuthApi, UserAttrs } from '../api/clients/auth.api';
import { AuthDataFactory } from '../test-data/factories/auth.factory';
import { connectTestDB } from './mongo-fixture';
import mongoose from 'mongoose';
import { BrandsApi } from '@api/clients/brands.api';
import { CategoryApi } from '@api/clients/categories.api';
import { HomeApi } from '@api/clients/home.api';
import { AdminApi } from '@api/clients/admin.api';
import { TransactionsApi } from '@api/clients/transactions.api';
import { BrandFactory } from 'src/test-data/factories/brand.factory';
import { Config } from '@config/test-config';
import { ListingsApi } from '@api/clients/listings.api';
import { ListingFactory } from 'src/test-data/factories/listing.factory';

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
  categoriesApi: CategoryApi;
  categoriesPublicApi: CategoryApi;
  categoriesNoAuthApi: CategoryApi;
  listingsApi: ListingsApi;
  listingsPublicApi: ListingsApi;
  listingsNoAuthApi: ListingsApi;
  homeApi: HomeApi;
  adminApi: AdminApi;
  adminPublicApi: AdminApi;
  transactionsApi: TransactionsApi;
  authToken: string;
  authProfile: UserAttrs;
  dataFactory: AuthDataFactory;
  brandFactory: BrandFactory;
  listingFactory: ListingFactory;
  bombardEndpoint: <T>(options: BombardOptions<T>) => Promise<BombardResponse<T>[]>;
  clearCollections: (...collectionNames: string[]) => Promise<void>;
  db: null;
  adminRequest: APIRequestContext;
  publicRequest: APIRequestContext;
  noAuthRequest: APIRequestContext;
  smartPactContext: SmartPactTestContext;
};

/* =====================================================
   HELPERS
===================================================== */

function withSmartPactHeaders(
  context: APIRequestContext,
  ctx: SmartPactTestContext
): APIRequestContext {
  return new Proxy(context, {
    get(target, prop) {
      if (['get', 'post', 'put', 'patch', 'delete', 'fetch'].includes(prop as string)) {
        return (url: string, options: any = {}) => {
          const smartHeaders = ctx.getHeaders();
          options.headers = { ...smartHeaders, ...(options.headers ?? {}) };
          return (target as any)[prop](url, options);
        };
      }
      return (target as any)[prop];
    },
  });
}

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
  if (!verifyRes.ok()) throw new Error(`Failed to verify OTP: ${verifyRes.status()}`);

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

  listingFactory: async ({}, use) => {
    await use(new ListingFactory());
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

  adminRequest: async ({smartPactContext}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;
    const email = new AuthDataFactory().generateAdminEmail();

    const context = await createAuthenticatedContext(baseUrl, email);
    await use(withSmartPactHeaders(context, smartPactContext));
    await context.dispose();
  },

  publicRequest: async ({smartPactContext}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;
    const email = new AuthDataFactory().generatePublicEmail();

    const context = await createAuthenticatedContext(baseUrl, email);
    await use(withSmartPactHeaders(context, smartPactContext));
    await context.dispose();
  },

  noAuthRequest: async ({smartPactContext}, use) => {
    const config = new Config();
    const baseUrl = config.apiBaseUrl;

    const context = await req.newContext({ baseURL: baseUrl });
    await use(withSmartPactHeaders(context, smartPactContext));
    await context.dispose();
  },

  smartPactContext: async ({ clearCollections }, use) => {
    const ctx = new SmartPactTestContext();

    SmartPactTestContext.register('clearCollection', async (params) => {
      await clearCollections(params.collection as string);
    });

    SmartPactTestContext.register('clearCollections', async (params) => {
      await clearCollections(...(params.collections as string[]));
    });

    SmartPactTestContext.register('seedListing', async (params) => {
      const factory = new ListingFactory();
      const listings = Array.from({ length: params.count as number }, () => factory.randomListing());
      // insert via your existing DB connection — adjust to match your setup
      for (const listing of listings) {
        await mongoose.connection.collection('vehiclelistings').insertOne(listing);
      }
    });

    await use(ctx);
    ctx.reset();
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

  /* ---------------- Category API Clients ---------------- */

  categoriesApi: async ({ adminRequest }, use) => {
    await use(new CategoryApi(adminRequest));
  },

  categoriesPublicApi: async ({ publicRequest }, use) => {
    await use(new CategoryApi(publicRequest));
  },

  categoriesNoAuthApi: async ({ noAuthRequest }, use) => {
    await use(new CategoryApi(noAuthRequest));
  },

  /* ---------------- Listings API Clients ---------------- */

  listingsApi: async ({ adminRequest }, use) => {
    await use(new ListingsApi(adminRequest));
  },

  listingsPublicApi: async ({ publicRequest }, use) => {
    await use(new ListingsApi(publicRequest));
  },

  listingsNoAuthApi: async ({ noAuthRequest }, use) => {
    await use(new ListingsApi(noAuthRequest));
  },

  homeApi: async ({ noAuthRequest }, use) => {
    await use(new HomeApi(noAuthRequest));
  },

  adminApi: async ({ adminRequest }, use) => {
    await use(new AdminApi(adminRequest));
  },

  adminPublicApi: async ({ noAuthRequest }, use) => {
    await use(new AdminApi(noAuthRequest));
  },

  transactionsApi: async ({ publicRequest }, use) => {
    await use(new TransactionsApi(publicRequest));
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
    const fn = async <T>(options: BombardOptions<T>): Promise<BombardResponse<T>[]> => {
      const results = await Promise.all(
        Array.from({ length: options.times ?? 3 }, () => options.requestFn())
      );

      if (options.expectBodyStatus !== undefined) {
        results.forEach((r) => {
          if (r.body && typeof r.body === 'object' && 'status' in r.body) {
            expect((r.body as { status: unknown }).status).toBe(options.expectBodyStatus);
          }
        });
      }
      return results;
    };

    await use(fn);
  },

  /* ---------------- Clear Collections ---------------- */

  clearCollections: async ({}, use) => {
    const fn = async (...collectionNames: string[]): Promise<void> => {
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
