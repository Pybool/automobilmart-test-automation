import { randomlySelectCategory } from '@api/clients/categories.api';
import { test, expect } from '../../src/fixtures/fixtures';
import { BrandSlug } from 'src/test-data/factories/brand.factory';
import { Listing } from 'src/test-data/factories/listing.factory';
import { ListingResponseData, ListingsResponse } from '@api/clients/listings.api';
import { APIResponse } from '@playwright/test';

function assertFetchedListing(
  response: {
    body: ListingsResponse;
    response: APIResponse & {
      body: ListingsResponse;
    };
  },
  filter: { page: number; limit: number },
  totalSeeded: number
) {
  expect(response.response.status()).toBe(200);
  expect(response.body.status).toBe(true);
  expect(response.body.data).toBeDefined();
  expect(Array.isArray(response.body.data)).toBe(true);
  expect(response.body.data!.length).toBe(filter.limit);
  const pagination = response.body.pagination;
  expect(pagination.page).toBe(filter.page);
  expect(pagination.limit).toBe(filter.limit);
  expect(pagination.total).toBe(totalSeeded);
  expect(pagination.totalPages).toBe(Math.ceil(totalSeeded / filter.limit));
  expect(pagination.hasMore).toBe(filter.page * filter.limit < totalSeeded);
}

function assertListingProperties(
  created: ListingResponseData,
  payload: Listing & { categoryId: string; brandId: string }
) {
  expect(created).toBeDefined();

  if (created.vin) {
    expect(created.vin).toBe(payload.vin);
  }
  expect(created.make).toBe(payload.make);
  expect(created.modelName).toBe(payload.modelName);
  expect(created.year).toBe(payload.year);
  expect(created.price).toBe(payload.price);
  expect(created.mileage).toBe(payload.mileage);
  expect(created.transmission).toBe(payload.transmission);
  expect(created.engine).toBe(payload.engine);
  expect(created.color).toBe(payload.color);
  expect(created.sellerPhone).toBe(payload.sellerPhone);
  expect(created.location).toBe(payload.location);
  expect(created.description).toBe(payload.description);

  expect(created.category).toBe(payload.categoryId);
  expect(created.brand).toBe(payload.brandId);

  expect(created._id).toBeDefined();
  expect(created.slug).toBeDefined();
  expect(created.createdAt).toBeDefined();
  expect(created.updatedAt).toBeDefined();
}

test.describe('Vehicle Listings - Admin', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclebrands');
    await clearCollections('vehiclecategories');
    await clearCollections('vehiclelistings');
  });

  test('@api @smoke @listing Admin creates listing successfully without vin', async ({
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

    const response = await listingsApi.createListing(payload);

    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    expect(response.body.message).toBe('Vehicle listing created successfully.');

    const created = response.body.data;
    assertListingProperties(created, payload);
  });

  test('@api @smoke @listing Admin creates listing successfully with vin', async ({
    listingsApi,
    brandFactory,
    listingFactory,
    categoriesApi,
    brandsApi,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    // const imageData = await listingsApi.uploadImageUrl(listingFactory.);

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    console.log(payload.modelName, payload.make, payload.vin);

    const response = await listingsApi.createListing(payload);
    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    expect(response.body.message).toBe('Vehicle listing created successfully.');

    const created = response.body.data;
    assertListingProperties(created, payload);
  });

  test('@api @listing Should return properly paginated response for admin user', async ({
    listingsApi,
    listingFactory,
    brandsApi,
    categoriesApi,
  }) => {
    const filter = { page: 1, limit: 2 };
    const brandCache = new Map<string, string>();

    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');

    const categoriesResponse = await categoriesApi.getAllCategories();
    const categories = categoriesResponse.body.data!.data as { _id: string; name: string }[];

    const category = randomlySelectCategory(categories);

    const listings = listingFactory.getAllListings();
    const totalSeeded = listings.length;

    for (const listing of listings) {
      let brandId = brandCache.get(listing.make);

      // If brand not yet created, create and cache it
      if (!brandId) {
        const brandResponse = await brandsApi.createBrand(
          listing.make.toLowerCase() as BrandSlug,
          'missing-url'
        );

        expect(brandResponse.response.status()).toBe(201);
        expect(brandResponse.body.status).toBe(true);

        brandId = brandResponse.body.data!._id;
        brandCache.set(listing.make, brandId);
      }

      const payload = {
        ...listing,
        categoryId: category._id,
        brandId: brandId,
      };

      const response = await listingsApi.createListing(payload);
      expect(response.response.status()).toBe(201);
      expect(response.body.status).toBe(true);
    }

    const response = await listingsApi.getAllListings(filter);
    assertFetchedListing(response, filter, totalSeeded);
  });

  test('@api @listing Should reject disallowed fields when updating a listing', async ({
    listingsApi,
    listingFactory,
    brandsApi,
    categoriesApi,
    brandFactory,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');

    const listing = listingFactory.randomListing();
    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };
    const createResp = await listingsApi.createListing(payload);
    const listingId = createResp.body.data._id;

    const updatePayload = {
      vin: 'INVALIDVIN1234567', // invalid VIN
      madeUpField: 'notAllowed', // disallowed
      make: 'notAllowed', // disallowed
    };
    const updateResp = await listingsApi.updateListing(listingId, updatePayload);

    expect(updateResp.response.status()).toBe(400);
    expect(updateResp.body.status).toBe(false);
    expect(updateResp.body.message).toContain('cannot be updated');
    expect(updateResp.body.message).toContain('madeUpField');
    // expect(updateResp.body.errors).toContain('VIN must be 17 characters if provided.');
  });

  test('@api @listing Should be able to create and update a listing', async ({
    listingsApi,
    listingFactory,
    brandsApi,
    categoriesApi,
    brandFactory,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');

    const listing = listingFactory.randomListing();

    const createPayload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const createResp = await listingsApi.createListing(createPayload);
    expect(createResp.response.status()).toBe(201);
    expect(createResp.body.status).toBe(true);

    const listingId = createResp.body.data._id;

    const updatePayload = {
      price: createPayload.price + 5000,
      color: 'Midnight Blue',
      sellerPhone: '+234-801-234-5678',
      isNewArrival: true,
    };

    const updateResp = await listingsApi.updateListing(listingId, updatePayload);

    expect(updateResp.response.status()).toBe(200);
    expect(updateResp.body.status).toBe(true);
    expect(updateResp.body.message).toBe('Vehicle listing updated successfully.');
    if (updateResp.body.data) {
      expect(updateResp.body.data.price).toBe(createPayload.price + 5000);
      expect(updateResp.body.data.color).toBe('Midnight Blue');
      expect(updateResp.body.data.sellerPhone).toBe('+234-801-234-5678');
      expect(updateResp.body.data.isNewArrival).toBe(true);
    }
  });
});

test.describe('Vehicle Listings - Public Users', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclebrands');
    await clearCollections('vehiclecategories');
    await clearCollections('vehiclelistings');
  });

  test('@api @listing Public cannot create listing', async ({
    listingsPublicApi,
    brandFactory,
    listingFactory,
    categoriesApi,
    brandsApi,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    // const imageData = await listingsApi.uploadImageUrl(listingFactory.);

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const response = await listingsPublicApi.createListing(payload);
    expect(response.response.status()).toBe(403);
  });

  test('@api @listing No token returns 401', async ({
    listingsNoAuthApi,
    brandFactory,
    listingFactory,
    categoriesApi,
    brandsApi,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    // const imageData = await listingsApi.uploadImageUrl(listingFactory.);

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const response = await listingsNoAuthApi.createListing(payload);
    expect(response.response.status()).toBe(401);
  });

  test('@api @listing Should return properly paginated response for public user', async ({
    listingsApi,
    listingsPublicApi,
    listingFactory,
    brandsApi,
    categoriesApi,
  }) => {
    const filter = { page: 1, limit: 2 };
    const brandCache = new Map<string, string>(); // make -> brandId

    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');

    const categoriesResponse = await categoriesApi.getAllCategories();
    const categories = categoriesResponse.body.data!.data as { _id: string; name: string }[];

    const category = randomlySelectCategory(categories);

    const listings = listingFactory.getAllListings();
    const totalSeeded = listings.length;

    for (const listing of listings) {
      let brandId = brandCache.get(listing.make);

      // If brand not yet created, create and cache it
      if (!brandId) {
        const brandResponse = await brandsApi.createBrand(
          listing.make.toLowerCase() as BrandSlug,
          'missing-url'
        );

        expect(brandResponse.response.status()).toBe(201);
        expect(brandResponse.body.status).toBe(true);

        brandId = brandResponse.body.data!._id;
        brandCache.set(listing.make, brandId);
      }

      const payload = {
        ...listing,
        categoryId: category._id,
        brandId: brandId,
      };

      const response = await listingsApi.createListing(payload);
      expect(response.response.status()).toBe(201);
      expect(response.body.status).toBe(true);
    }

    const response = await listingsPublicApi.getAllListings(filter);
    assertFetchedListing(response, filter, totalSeeded);
  });

  test('@api @listing Should return properly paginated response for anonymous user', async ({
    listingsApi,
    listingsNoAuthApi,
    listingFactory,
    brandsApi,
    categoriesApi,
  }) => {
    const filter = { page: 1, limit: 2 };
    const brandCache = new Map<string, string>(); // make -> brandId

    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');

    const categoriesResponse = await categoriesApi.getAllCategories();
    const categories = categoriesResponse.body.data!.data as { _id: string; name: string }[];

    const category = randomlySelectCategory(categories);

    const listings = listingFactory.getAllListings();
    const totalSeeded = listings.length;

    for (const listing of listings) {
      let brandId = brandCache.get(listing.make);

      // If brand not yet created, create and cache it
      if (!brandId) {
        const brandResponse = await brandsApi.createBrand(
          listing.make.toLowerCase() as BrandSlug,
          'missing-url'
        );

        expect(brandResponse.response.status()).toBe(201);
        expect(brandResponse.body.status).toBe(true);

        brandId = brandResponse.body.data!._id;
        brandCache.set(listing.make, brandId);
      }

      const payload = {
        ...listing,
        categoryId: category._id,
        brandId: brandId,
      };

      const response = await listingsApi.createListing(payload);
      expect(response.response.status()).toBe(201);
      expect(response.body.status).toBe(true);
    }

    const response = await listingsNoAuthApi.getAllListings(filter);

    assertFetchedListing(response, filter, totalSeeded);
  });

  test('@api @listing Negative pagination- exceed pages in database', async ({
    listingsPublicApi,
    listingsApi,
    listingFactory,
    categoriesApi,
    brandsApi,
  }) => {
    const filter = { page: 999, limit: 2 };
    const brandCache = new Map<string, string>(); // make -> brandId

    await categoriesApi.createCategory('SUV');
    await categoriesApi.createCategory('Sedan');
    await categoriesApi.createCategory('Truck');

    const categoriesResponse = await categoriesApi.getAllCategories();
    const categories = categoriesResponse.body.data!.data as { _id: string; name: string }[];

    const category = randomlySelectCategory(categories);

    const listings = listingFactory.getAllListings();

    for (const listing of listings) {
      let brandId = brandCache.get(listing.make);

      // If brand not yet created, create and cache it
      if (!brandId) {
        const brandResponse = await brandsApi.createBrand(
          listing.make.toLowerCase() as BrandSlug,
          'missing-url'
        );

        expect(brandResponse.response.status()).toBe(201);
        expect(brandResponse.body.status).toBe(true);

        brandId = brandResponse.body.data!._id;
        brandCache.set(listing.make, brandId);
      }

      const payload = {
        ...listing,
        categoryId: category._id,
        brandId: brandId,
      };

      const response = await listingsApi.createListing(payload);
      expect(response.response.status()).toBe(201);
      expect(response.body.status).toBe(true);
    }

    const response = await listingsPublicApi.getAllListings(filter);
    expect(response.body.pagination.page).toBe(filter.page);
    expect(response.body.data?.length).toBe(0);
  });

  test('@api @listing Should fetch vehicle by slug', async ({
    listingsApi,
    listingsPublicApi,
    brandsApi,
    categoriesApi,
    brandFactory,
    listingFactory,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');
    const listing = listingFactory.randomListing();
    // const imageData = await listingsApi.uploadImageUrl(listingFactory.);

    const payload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };
    const created = await listingsApi.createListing(payload);
    const slug = created.body.data.slug;

    const response = await listingsPublicApi.getBySlug(slug);

    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
  });

  test('@api @listing Should not be able to update a listing', async ({
    listingsApi,
    listingsPublicApi,
    listingFactory,
    brandsApi,
    categoriesApi,
    brandFactory,
  }) => {
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const category = await categoriesApi.createCategory('SUV');

    const listing = listingFactory.randomListing();

    const createPayload = {
      ...listing,
      categoryId: category.body.data!._id,
      brandId: brand.body.data!._id,
    };

    const createResp = await listingsApi.createListing(createPayload);
    expect(createResp.response.status()).toBe(201);
    expect(createResp.body.status).toBe(true);

    const listingId = createResp.body.data._id;

    const updatePayload = {
      price: createPayload.price + 5000,
      color: 'Midnight Blue',
      sellerPhone: '+234-801-234-5678',
      isNewArrival: true,
    };

    const updateResp = await listingsPublicApi.updateListing(listingId, updatePayload);

    console.log(updateResp.body);

    expect(updateResp.response.status()).toBe(403);
    expect(updateResp.body.message).toBe('Forbidden');
  });
});

test.describe('@api @listing Vehicle listing search', () => {
  test.beforeEach(async ({ clearCollections }) => {
    await clearCollections('vehiclebrands');
    await clearCollections('vehiclecategories');
    await clearCollections('vehiclelistings');
  });

  test('@api @listing Should return paginated listings for normal text search', async ({
    listingsApi,
    listingsPublicApi,
    listingFactory,
    brandsApi,
    categoriesApi,
    brandFactory,
  }) => {
    const category = await categoriesApi.createCategory('SUV');
    const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
    const listings = [listingFactory.getListing(0), listingFactory.getListing(1)];

    for (const listing of listings) {
      const payload = {
        ...listing,
        brandId: brand.body.data!._id,
        categoryId: category.body.data!._id,
      };
      await listingsApi.createListing(payload);
    }

    const searchTerm = listings[0].modelName;

    const filter = {
      page: 1,
      limit: 2,
      search: searchTerm,
    };

    const response = await listingsPublicApi.getAllListings(filter);

    expect(response.response.status()).toBe(200);
    expect(response.body.status).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(
      response.body.data!.some((v: any) =>
        v.modelName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    ).toBe(true);

    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.limit).toBe(2);
  });

//   test('@api @listing Should return AI-enhanced results for natural language queries', async ({
//     listingsPublicApi,
//     listingFactory,
//     brandsApi,
//     categoriesApi,
//     brandFactory,
//   }) => {
//     const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
//     const category = await categoriesApi.createCategory('Sedan');

//     const listings = [listingFactory.randomListing(), listingFactory.randomListing()];
//     console.log(listings);

//     // for (const listing of listings) {
//     //   const payload = {
//     //     ...listing,
//     //     brandId: brand.body.data!._id,
//     //     categoryId: category.body.data!._id,
//     //   };
//     //   await listingsPublicApi.createListing(payload);
//     // }

//     // const searchQuery = 'fast sporty sedan under $50k';
//     // const response = await listingsPublicApi.list({ searchQuery, page: 1, limit: 5 });

//     // expect(response.response.status()).toBe(200);
//     // expect(response.body.status).toBe(true);
//     // expect(Array.isArray(response.body.data)).toBe(true);
//     // expect(response.body.data.length).toBeGreaterThan(0);
//     // expect(response.body.data[0]).toHaveProperty('finalScore');
//     // expect(response.body.data[0]).toHaveProperty('whyThisCar');
//   });

//   test('@api @listing Should filter listings by brand, category, price, and year', async ({
//     listingsPublicApi,
//     listingFactory,
//     brandsApi,
//     categoriesApi,
//     brandFactory,
//   }) => {
//     const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
//     const category = await categoriesApi.createCategory('Truck');

//     const listing = listingFactory.randomListing({ price: 50000, year: 2022 });
//     const payload = {
//       ...listing,
//       brandId: brand.body.data!._id,
//       categoryId: category.body.data!._id,
//     };
//     await listingsPublicApi.createListing(payload);

//     const response = await listingsPublicApi.list({
//       brandId: brand.body.data!._id,
//       categoryId: category.body.data!._id,
//       minPrice: 40000,
//       maxPrice: 60000,
//       year: 2022,
//       page: 1,
//       limit: 5,
//     });

//     expect(response.response.status()).toBe(200);
//     expect(response.body.status).toBe(true);
//     expect(response.body.data.length).toBeGreaterThan(0);
//     expect(response.body.data[0].brand._id).toBe(brand.body.data!._id);
//     expect(response.body.data[0].category._id).toBe(category.body.data!._id);
//     expect(response.body.data[0].price).toBe(50000);
//     expect(response.body.data[0].year).toBe(2022);
//   });

//   test('@api @listing Should filter by availability for admin', async ({
//     listingsPublicApi,
//     listingFactory,
//     brandsApi,
//     categoriesApi,
//     brandFactory,
//   }) => {
//     const brand = await brandsApi.createBrand(brandFactory.randomlySelectBrand());
//     const category = await categoriesApi.createCategory('SUV');

//     const listing = listingFactory.randomListing({ isAvailable: true });
//     const payload = {
//       ...listing,
//       brandId: brand.body.data!._id,
//       categoryId: category.body.data!._id,
//     };
//     await listingsPublicApi.createListing(payload);

//     const response = await listingsPublicApi.list({ isAvailable: true, page: 1, limit: 5 });
//     expect(response.response.status()).toBe(200);
//     expect(response.body.status).toBe(true);
//     expect(response.body.data.length).toBeGreaterThan(0);
//     expect(response.body.data[0].isAvailable).toBe(true);
//   });

//   test('@api @listing Should return empty array if no matching listings found', async ({
//     listingsPublicApi,
//   }) => {
//     const response = await listingsPublicApi.list({
//       search: 'NonExistingModel',
//       page: 1,
//       limit: 5,
//     });
//     expect(response.response.status()).toBe(200);
//     expect(response.body.status).toBe(true);
//     expect(Array.isArray(response.body.data)).toBe(true);
//     expect(response.body.data.length).toBe(0);
//     expect(response.body.pagination.total).toBe(0);
//   });
});