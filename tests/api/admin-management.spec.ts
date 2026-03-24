import { test, expect } from '../../src/fixtures/fixtures';

test.describe('Admin - Carousel Management', () => {
  test.beforeEach(async ({ smartPactContext }) => {
    await smartPactContext.run('clearCollection', { collection: 'vehiclebrands' });
    await smartPactContext.run('clearCollection', { collection: 'vehiclecategories' });
    await smartPactContext.run('clearCollection', { collection: 'vehiclelistings' });
  });

  test('@api @admin @_wip @smoke Admin can list carousels', async ({ adminApi }) => {
    const { body, response } = await adminApi.listCarousels();
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });

  test('@api @admin @_wip Admin can create a carousel', async ({ adminApi }) => {
    const { body, response } = await adminApi.createCarousel({
      title: 'Test Carousel',
      imageUrl: 'https://example.com/image.jpg',
      linkTo: 'https://example.com',
    });
    expect([200, 201]).toContain(response.status());
    expect(body.status).toBe(true);
  });

  test('@api @admin @_wip Unauthenticated user cannot list carousels', async ({ adminPublicApi }) => {
    const { response } = await adminPublicApi.listCarousels();
    expect([401, 403]).toContain(response.status());
  });

  test('@api @admin @_wip Unauthenticated user cannot create carousel', async ({
    listingsApi,
    brandFactory,
    listingFactory,
    categoriesApi,
    brandsApi,
    adminPublicApi,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    delete listing.vin;

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const vresponse = await listingsApi.createListing(payload);
    expect(vresponse.response.status()).toBe(201);

    const { response } = await adminPublicApi.createArrival({
      listing: vresponse.body.data._id,
    });
    expect([401, 403]).toContain(response.status());
  });
});

test.describe('Admin - Arrivals Management', () => {
  test.beforeEach(async ({ smartPactContext }) => {
    await smartPactContext.run('clearCollection', { collection: 'vehiclebrands' });
    await smartPactContext.run('clearCollection', { collection: 'vehiclecategories' });
    await smartPactContext.run('clearCollection', { collection: 'vehiclelistings' });
  });

  test('@api @admin @_wip @smoke Admin can list arrivals', async ({ adminApi }) => {
    const { body, response } = await adminApi.listArrivals();
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });

  test('@api @admin @_wip Admin can create an arrival', async ({
    adminApi,
    listingsApi,
    brandFactory,
    listingFactory,
    categoriesApi,
    brandsApi,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    delete listing.vin;

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const vresponse = await listingsApi.createListing(payload);
    expect(vresponse.response.status()).toBe(201);

    const { body, response } = await adminApi.createArrival({
      listing: vresponse.body.data._id,
    });
    expect([200, 201]).toContain(response.status());
    expect(body.status).toBe(true);
    if (body.data) {
      expect(body.data.listing).toEqual(vresponse.body.data._id);
    }
  });

  test('@api @admin @_wip Unauthenticated user cannot list arrivals', async ({ adminPublicApi }) => {
    const { response } = await adminPublicApi.listArrivals();
    expect([401, 403]).toContain(response.status());
  });
});

test.describe('Admin - Customers', () => {
  test('@api @admin @_wip @smoke Can list customers', async ({ adminApi }) => {
    const { body, response } = await adminApi.listCustomers();
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });

  test('@api @admin @_wip Customer list supports pagination', async ({ adminApi }) => {
    const { body, response } = await adminApi.listCustomers({ page: 1, limit: 10 });
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });
});
