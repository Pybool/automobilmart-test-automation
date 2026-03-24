import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import path from 'path';
import axios from 'axios';

const { like, string, boolean, integer, eachLike } = MatchersV3;

const provider = new PactV3({
  consumer: 'AngularFrontend',
  provider: 'NodeExpressAPI',
  dir: path.resolve(process.cwd(), 'pacts'),
  logLevel: 'warn',
});

describe('Listings Contract - Consumer (Angular Frontend)', () => {
  describe('GET /api/v1/admin/listings', () => {
    it('should return paginated list of listings', async () => {
      await provider
        .addInteraction({
          states: [{ description: 'Listings exist in database' }],
          uponReceiving: 'a request to fetch listings',
          withRequest: {
            method: 'GET',
            path: '/api/v1/admin/listings',
          },

          willRespondWith: {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
            body: {
              status: like(true),

              data: eachLike({
                _id: string('64f1a2b3c4d5e6f7a8b9c0d1'),
                make: string('Toyota'),
                modelName: string('GR Supra'),
                year: integer(2024),
                price: integer(5540000),
                slug: string('toyota-gr-supra-2024'),
              }),

              pagination: {
                page: integer(1),
                limit: integer(10),
                total: integer(1),
                totalPages: integer(1),
                hasMore: boolean(false),
              },
            },
          },
        })

        .executeTest(async (mockServer) => {
          const response = await axios.get(`${mockServer.url}/api/v1/admin/listings`);

          expect(response.status).toBe(200);
          expect(response.data.status).toBe(true);
          expect(Array.isArray(response.data.data)).toBe(true);
          expect(response.data.pagination).toBeDefined();
        });
    });
  });

  describe('POST /api/v1/admin/listings', () => {
    it('should create a listing', async () => {
      await provider
        .addInteraction({
          states: [{ description: 'Admin user is authenticated' }],

          uponReceiving: 'a request to create a listing',

          withRequest: {
            method: 'POST',
            path: '/api/v1/admin/listings',

            headers: {
              'Content-Type': 'application/json',
              Authorization: like('Bearer token'),
            },

            body: {
              categoryId: string('64f1a2b3c4d5e6f7a8b9c0d1'),
              brandId: string('64f1a2b3c4d5e6f7a8b9c0d2'),
              make: string('Toyota'),
              modelName: string('GR Supra'),
              year: integer(2024),
              price: integer(5540000),
              imageUrl: string('https://example.com/image.jpg'),
              onHomePageCarousel: boolean(false),
              isNewArrival: boolean(false),
              isAHotDeal: boolean(false),
            },
          },

          willRespondWith: {
            status: 201,

            headers: {
              'Content-Type': 'application/json',
            },

            body: {
              status: like(true),
              message: string('Vehicle listing created successfully.'),

              data: {
                _id: string('64f1a2b3c4d5e6f7a8b9c0d3'),
                make: string('Toyota'),
                modelName: string('GR Supra'),
                year: integer(2024),
                price: integer(5540000),
                slug: string('toyota-gr-supra-2024'),
              },
            },
          },
        })

        .executeTest(async (mockServer) => {
          const response = await axios.post(
            `${mockServer.url}/api/v1/admin/listings`,
            {
              categoryId: '64f1a2b3c4d5e6f7a8b9c0d1',
              brandId: '64f1a2b3c4d5e6f7a8b9c0d2',
              make: 'Toyota',
              modelName: 'GR Supra',
              year: 2024,
              price: 5540000,
              imageUrl: 'https://example.com/image.jpg',
              onHomePageCarousel: false,
              isNewArrival: false,
              isAHotDeal: false,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer token',
              },
            }
          );

          expect(response.status).toBe(201);
          expect(response.data.status).toBe(true);
          expect(response.data.data._id).toBeDefined();
          expect(response.data.data.slug).toBeDefined();
        });
    });
  });

  describe('GET /api/v1/admin/listings/:slug', () => {
    it('should fetch listing by slug', async () => {
      await provider
        .addInteraction({
          states: [{ description: 'A listing with slug toyota-gr-supra-2024 exists' }],

          uponReceiving: 'a request to get listing by slug',

          withRequest: {
            method: 'GET',
            path: '/api/v1/admin/listings/toyota-gr-supra-2024',
          },

          willRespondWith: {
            status: 200,

            headers: {
              'Content-Type': 'application/json',
            },

            body: {
              status: like(true),

              data: {
                slug: string('toyota-gr-supra-2024'),
                make: string('Toyota'),
                modelName: string('GR Supra'),
                year: integer(2024),
                price: integer(5540000),
              },
            },
          },
        })

        .executeTest(async (mockServer) => {
          const response = await axios.get(
            `${mockServer.url}/api/v1/admin/listings/toyota-gr-supra-2024`
          );

          expect(response.status).toBe(200);
          expect(response.data.data.slug).toBeDefined();
        });
    });
  });

  describe('GET /api/v1/admin/brands', () => {
    it('should return brands', async () => {
      await provider
        .addInteraction({
          states: [{ description: 'Brands exist in database' }],

          uponReceiving: 'a request for brands',

          withRequest: {
            method: 'GET',
            path: '/api/v1/admin/brands',
          },

          willRespondWith: {
            status: 200,

            headers: {
              'Content-Type': 'application/json',
            },

            body: {
              status: like(true),

              data: eachLike({
                _id: string('64f1a2b3c4d5e6f7a8b9c0d1'),
                name: string('Toyota'),
              }),
            },
          },
        })

        .executeTest(async (mockServer) => {
          const response = await axios.get(`${mockServer.url}/api/v1/admin/brands`);

          expect(response.status).toBe(200);
          expect(response.data.status).toBe(true);
        });
    });
  });

  describe('GET /api/v1/search', () => {
    it('should return search results', async () => {
      await provider
        .addInteraction({
          states: [{ description: 'Search index available' }],

          uponReceiving: 'a search request',

          withRequest: {
            method: 'GET',
            path: '/api/v1/search',
            query: {
              q: 'Toyota',
            },
          },

          willRespondWith: {
            status: 200,

            headers: {
              'Content-Type': 'application/json',
            },

            body: {
              status: like(true),
            },
          },
        })

        .executeTest(async (mockServer) => {
          const response = await axios.get(`${mockServer.url}/api/v1/search?q=Toyota`);

          expect(response.status).toBe(200);
          expect(response.data.status).toBe(true);
        });
    });
  });
});
