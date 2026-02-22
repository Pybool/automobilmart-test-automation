import { test, expect } from '../../src/fixtures/fixtures';

test.describe('Brand Management API', () => {
  test('@api @brand Admin creates brand successfully', async ({ brandsApi, brandFactory }) => {
    const brand = brandFactory.randomlySelectBrand();

    const response = await brandsApi.createBrand(brand);

    expect(response.response.status()).toBe(201);
    expect(response.body.status).toBe(true);
    // expect(response.body.data.message).toBe('Brand created Sucessfully');
  });

  //   test.describe('❌ Validation Cases', () => {

  //     test('Should fail if name missing', async ({ brandsApi }) => {
  //       const response = await brandsApi.createBrand({ country: 'Germany' });
  //       expect(response.status()).toBe(400);
  //     });

  //     test('Should fail if name empty', async ({ brandsApi }) => {
  //       const response = await brandsApi.createBrand({ name: '' });
  //       expect(response.status()).toBe(400);
  //     });

  //     test('Should fail if duplicate brand', async ({ brandsApi }) => {
  //       const payload = { name: 'Audi', country: 'Germany' };
  //       await brandsApi.createBrand(payload);

  //       const duplicate = await brandsApi.createBrand(payload);
  //       expect(duplicate.status()).toBe(409);
  //     });

  //     test('Should reject invalid characters', async ({ brandsApi }) => {
  //       const response = await brandsApi.createBrand({ name: '@@@@' });
  //       expect(response.status()).toBe(400);
  //     });

  //   });

  //   test.describe('🔐 Authorization', () => {

  //     test('Non-admin cannot create brand', async ({ userApi }) => {
  //       const response = await userApi.createBrand({ name: 'Lexus' });
  //       expect(response.status()).toBe(403);
  //     });

  //     test('No token returns 401', async ({ publicApi }) => {
  //       const response = await publicApi.createBrand({ name: 'Mazda' });
  //       expect(response.status()).toBe(401);
  //     });

  //   });

  //   test.describe('📄 Get Brands', () => {

  //     test('Should return paginated list', async ({ brandsApi }) => {
  //       const response = await brandsApi.getBrands({ page: 1, limit: 10 });

  //       expect(response.status()).toBe(200);
  //       expect(Array.isArray(response.body.data)).toBe(true);
  //     });

  //     test('Invalid pagination should fail', async ({ brandsApi }) => {
  //       const response = await brandsApi.getBrands({ page: -1 });
  //       expect(response.status()).toBe(400);
  //     });

  //   });

  //   test.describe('✏️ Update Brand', () => {

  //     test('Admin updates brand successfully', async ({ brandsApi }) => {
  //       const created = await brandsApi.createBrand({ name: 'Volvo' });

  //       const updated = await brandsApi.updateBrand(
  //         created.body.data.id,
  //         { name: 'Volvo Updated' }
  //       );

  //       expect(updated.status()).toBe(200);
  //       expect(updated.body.data.name).toBe('Volvo Updated');
  //     });

  //     test('Update to duplicate name should fail', async ({ brandsApi }) => {
  //       const b1 = await brandsApi.createBrand({ name: 'Toyota' });
  //       const b2 = await brandsApi.createBrand({ name: 'Nissan' });

  //       const response = await brandsApi.updateBrand(
  //         b2.body.data.id,
  //         { name: 'Toyota' }
  //       );

  //       expect(response.status()).toBe(409);
  //     });

  //   });

  //   test.describe('🗑 Delete Brand', () => {

  //     test('Admin deletes brand successfully', async ({ brandsApi }) => {
  //       const created = await brandsApi.createBrand({ name: 'Kia' });

  //       const deleted = await brandsApi.deleteBrand(created.body.data.id);
  //       expect(deleted.status()).toBe(200);
  //     });

  //     test('Deleting non-existing brand returns 404', async ({ brandsApi }) => {
  //       const response = await brandsApi.deleteBrand('invalid-id');
  //       expect(response.status()).toBe(404);
  //     });

  //   });

  //   test.describe('🧨 Concurrency', () => {

  //     test('Should handle concurrent brand creation safely', async ({ bombardEndpoint, brandsApi }) => {
  //       const results = await bombardEndpoint({
  //         times: 5,
  //         requestFn: () => brandsApi.createBrand({ name: 'Porsche' }),
  //       });

  //       const successCount = results.filter(r => r.status() === 201).length;
  //       expect(successCount).toBe(1); // unique index protection
  //     });

  //   });
});
