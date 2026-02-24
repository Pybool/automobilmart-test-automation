import mongoose from 'mongoose';

import { test, expect, BombardResponse } from '../../src/fixtures/fixtures';
import { CreateBrandResponse } from '@api/clients/brands.api';

test.describe('Brand Management API', () => {
  test('@api @brand @smoke Admin creates brand successfully', async ({
    brandsApi,
    brandFactory,
  }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand);
    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    expect(response.body.message).toBe('Brand created successfully');
  });

  test('@api @brand Admin deactivates brand successfully', async ({ brandsApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand);
    if (response.body.data?._id) {
      const deleted = await brandsApi.deleteBrand(response.body.data?._id, false);
      expect(deleted.status()).toBe(200);
      expect(deleted.body.status).toBe(true);
      expect((deleted.body.data as {isActive: boolean}).isActive).toBe(false);
    }else{
      throw new Error('Brand ID not returned from createBrand');
    }
  });

  test('@api @brand Deleting non-existing brand returns 404', async ({ brandsApi }) => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const response = await brandsApi.deleteBrand(fakeId, false);
    expect(response.status()).toBe(404);
  });
});

test.describe('Authorization', () => {
  test('@api @brand Non-admin cannot create brand', async ({ brandsPublicApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsPublicApi.createBrand(brand);
    expect(response.response.status()).toBe(403);
  });

  test('@api @brand No token returns 401', async ({ brandsNoAuthApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsNoAuthApi.createBrand(brand, 'missing-url');
    expect(response.response.status()).toBe(401);
  });
});

test.describe('Validation Cases', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclebrands');
  });

  test('@api @brand Should be created if a name is passed and url is not', async ({
    brandsApi,
    brandFactory,
  }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand, 'missing-url');
    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    expect(response.body.message).toBe('Brand created successfully');
  });

  test('@api @brand Should fail if brand name missing', async ({ brandsApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand, 'missing-name');
    expect(response.response.status()).toBe(400);
    expect(response.body.message).toBe('Brand name is required');
  });

  test('@api @brand Should fail if invalid url is provided', async ({
    brandsApi,
    brandFactory,
  }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand, 'invalid-url');
    expect(response.response.status()).toBe(400);
    expect(response.body.message).toBe('Invalid logo URL');
  });

  test('@api @brand Concurrency Test Should fail if duplicate brand name is created, but first attempt should pass', async ({
    brandsApi,
    brandFactory,
    bombardEndpoint,
  }) => {
    const brand = brandFactory.randomlySelectBrand();

    const first = await brandsApi.createBrand(brand);
    expect(first.response.status()).toBe(201);

    const responses = await bombardEndpoint({
      times: 3,
      expectBodyStatus: false,
      requestFn: () => brandsApi.createBrand(brand),
    });

    const typedResponses = responses as BombardResponse<CreateBrandResponse>[];

    typedResponses.forEach((r) => {
      expect(r.response.status()).toBe(409);
      expect(r.body.status).toBe(false);
      expect(r.body.message).toBe('Duplicate Error');
    });
  });

  test('@api @brand Should reject invalid characters', async ({ brandsApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();
    const response = await brandsApi.createBrand(brand, 'invalid-name');
    expect(response.response.status()).toBe(400);
    expect(response.body.message).toBe(
      "Invalid brand name. Only letters, numbers, spaces, '-' and '&' are allowed, max 50 characters."
    );
  });
});

test.describe('@api @brand Get Brands', () => {
  test('Should return list of created brands for admin', async ({ brandsApi }) => {
    const total = await brandsApi.bulkCreateBrands();
    const response = await brandsApi.getAllBrands();
    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data!.length).toEqual(total);
  });

  test('@api @brand Should return list of created brands for public user', async ({
    brandsPublicApi,
  }) => {
    const total = await brandsPublicApi.bulkCreateBrands();
    const response = await brandsPublicApi.getAllBrands();
    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data!.length).toEqual(total);
  });

  test('Should return list of created brands for unauthenticated public user', async ({
    brandsNoAuthApi,
  }) => {
    const total = await brandsNoAuthApi.bulkCreateBrands();
    const response = await brandsNoAuthApi.getAllBrands();
    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data!.length).toEqual(total);
  });

  test('Should return properly paginated response for users', async ({ brandsNoAuthApi }) => {
    const filter = { page: 1, limit: 2 };
    const totalSeeded = await brandsNoAuthApi.bulkCreateBrands(6);
    const response = await brandsNoAuthApi.getAllBrands(filter);

    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data.length).toBe(filter.limit);
    const pagination = response.body.data!.pagination;
    expect(pagination.page).toBe(String(filter.page));
    expect(pagination.limit).toBe(String(filter.limit));
    expect(pagination.total).toBe(totalSeeded);
    expect(pagination.totalPages).toBe(Math.ceil(totalSeeded / filter.limit));
    expect(pagination.hasMore).toBe(true);
  });
});
