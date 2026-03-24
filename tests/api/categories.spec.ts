import mongoose from 'mongoose';
import { test, expect, BombardResponse } from '../../src/fixtures/fixtures';
import { CreateCategoryResponse } from '@api/clients/categories.api';

test.describe('Vehicle Category API', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclecategories');
  });

  test('@api @category @smoke Admin creates category successfully', async ({ categoriesApi }) => {
    const response = await categoriesApi.createCategory('SUV');

    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    expect(response.body.message).toBe('Category created successfully');
    expect(response.body.data?._id).toBeDefined();
  });

  test('@api @category Admin deactivates category successfully', async ({ categoriesApi }) => {
    const created = await categoriesApi.createCategory('Sedan');

    if (!created.body.data?._id) {
      throw new Error('Category ID not returned');
    }

    const deleted = await categoriesApi.deleteCategory(created.body.data._id, false);

    expect(deleted.status()).toBe(200);
    expect(deleted.body.status).toBe(true);
    expect((deleted.body.data as { isActive: boolean }).isActive).toBe(false);
  });

  test('@api @category Deleting non-existing category returns 404', async ({ categoriesApi }) => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const response = await categoriesApi.deleteCategory(fakeId, false);

    expect(response.status()).toBe(404);
  });
});

test.describe('Authorization', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclecategories');
  });
  test('@api @category Non-admin cannot create category', async ({ categoriesPublicApi }) => {
    const response = await categoriesPublicApi.createCategory('Truck');

    expect(response.response.status()).toBe(403);
  });

  test('@api @category No token returns 401', async ({ categoriesNoAuthApi }) => {
    const response = await categoriesNoAuthApi.createCategory('Bus');

    expect(response.response.status()).toBe(401);
  });
});

test.describe('Validation Cases', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclecategories');
  });
  test('@api @category Should fail if category name missing', async ({ categoriesApi }) => {
    const response = await categoriesApi.createCategory('SUV', 'missing-name');

    expect(response.response.status()).toBe(400);
    expect(response.body.message).toBe('Category name is required');
  });

  test('@api @category Should reject invalid characters', async ({ categoriesApi }) => {
    const response = await categoriesApi.createCategory('SUV', 'invalid-name');

    expect(response.response.status()).toBe(400);
    expect(response.body.message).toBe(
      "Invalid category name. Only letters, numbers, spaces, '-' and '&' are allowed, max 50 characters."
    );
  });

  test('@api @category Concurrency Test - duplicate category should fail', async ({
    categoriesApi,
    bombardEndpoint,
  }) => {
    const name = 'Crossover';

    const first = await categoriesApi.createCategory(name);
    expect(first.response.status()).toBe(201);

    const responses = await bombardEndpoint({
      times: 3,
      expectBodyStatus: false,
      requestFn: () => categoriesApi.createCategory(name),
    });

    const typedResponses = responses as BombardResponse<CreateCategoryResponse>[];

    typedResponses.forEach((r) => {
      expect(r.response.status()).toBe(409);
      expect(r.body.status).toBe(false);
      expect(r.body.message).toBe('Duplicate Error');
    });
  });
});

test.describe('@api @category Get Categories', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclecategories');
  });
  test('Should return list of created categories for admin', async ({ categoriesApi }) => {
    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');

    const response = await categoriesApi.getAllCategories();

    expect(response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data.length).toBe(3);
  });

  test('@smoke Should return properly paginated categories for normal user', async ({
    categoriesApi,
    categoriesPublicApi,
  }) => {
    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');
    await categoriesApi.createCategory('Bus');

    const filter = { page: 1, limit: 2 };

    const response = await categoriesPublicApi.getAllCategories(filter);

    expect(response.status()).toBe(200);
    expect(response.body.status).toBe(true);

    expect(response.body.data).toBeDefined();
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data.length).toBe(filter.limit);

    const pagination = response.body.data!.pagination;

    expect(Number(pagination.page)).toBe(filter.page);
    expect(Number(pagination.limit)).toBe(filter.limit);
    expect(pagination.total).toBe(4);
    expect(pagination.totalPages).toBe(Math.ceil(4 / filter.limit));
    expect(pagination.hasMore).toBe(true);
  });

  test('@smoke Should return properly paginated categories for unauthenticated user', async ({
    categoriesApi,
    categoriesNoAuthApi,
  }) => {
    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');
    await categoriesApi.createCategory('Bus');

    const filter = { page: 1, limit: 2 };

    const response = await categoriesNoAuthApi.getAllCategories(filter);

    expect(response.status()).toBe(200);
    expect(response.body.status).toBe(true);

    expect(response.body.data).toBeDefined();
    expect(Array.isArray(response.body.data!.data)).toBe(true);
    expect(response.body.data!.data.length).toBe(filter.limit);

    const pagination = response.body.data!.pagination;

    expect(Number(pagination.page)).toBe(filter.page);
    expect(Number(pagination.limit)).toBe(filter.limit);
    expect(pagination.total).toBe(4);
    expect(pagination.totalPages).toBe(Math.ceil(4 / filter.limit));
    expect(pagination.hasMore).toBe(true);
  });

  test('@smoke Should return properly paginated response', async ({ categoriesApi }) => {
    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');
    await categoriesApi.createCategory('Bus');

    const filter = { page: 1, limit: 2 };

    const response = await categoriesApi.getAllCategories(filter);

    expect(response.status()).toBe(200);
    expect(response.body.status).toBe(true);

    expect(response.body.data!.data.length).toBe(2);

    const pagination = response.body.data!.pagination;

    expect(Number(pagination.page)).toBe(filter.page);
    expect(Number(pagination.limit)).toBe(filter.limit);
    expect(pagination.total).toBe(4);
    expect(pagination.totalPages).toBe(Math.ceil(4 / filter.limit));
    expect(pagination.hasMore).toBe(true);
  });
});
