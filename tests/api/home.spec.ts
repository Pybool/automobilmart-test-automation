import { test, expect } from '../../src/fixtures/fixtures';

test.describe('Home API', () => {
  test('@api @smoke @home GET / returns homepage data successfully', async ({ homeApi }) => {
    const { body, response } = await homeApi.getHomepage();
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });

  test('@api @home Response has correct Content-Type header', async ({ homeApi }) => {
    const { response } = await homeApi.getHomepage();
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('@api @home Repeated calls return consistent status 200', async ({ homeApi, bombardEndpoint }) => {
    const responses = await bombardEndpoint({
      times: 3,
      requestFn: () => homeApi.getHomepage(),
    });
    responses.forEach((r) => {
      expect(r.response.status()).toBe(200);
    });
  });
});
