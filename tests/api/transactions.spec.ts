import { test, expect } from '../../src/fixtures/fixtures';

test.describe('Transaction API - Authentication', () => {
  test('@api @transaction Unauthenticated request to create payment plan returns 401', async ({
    noAuthRequest,
  }) => {
    const response = await noAuthRequest.post('/api/v1/transactions/create-payment-plan', {
      data: { vehicleId: '64f1a2b3c4d5e6f7a8b9c0d1', downPayment: 100000, installmentPeriod: 6, totalAmount: 500000 },
    });
    expect(response.status()).toBe(401);
  });

  test('@api @transaction Unauthenticated request to initiate transaction returns 401', async ({
    noAuthRequest,
  }) => {
    const response = await noAuthRequest.post('/api/v1/transactions/initiate', {
      data: { planId: '64f1a2b3c4d5e6f7a8b9c0d1', amount: 100000 },
    });
    expect(response.status()).toBe(401);
  });

  test('@api @transaction Unauthenticated request to get payment plans returns 401', async ({
    noAuthRequest,
  }) => {
    const response = await noAuthRequest.get('/api/v1/transactions/get-payment-plans');
    expect(response.status()).toBe(401);
  });
});

test.describe('Transaction API - Authenticated User', () => {
  test('@api @transaction @smoke Authenticated user can fetch their payment plans', async ({
    transactionsApi,
  }) => {
    const { body, response } = await transactionsApi.getPaymentPlans();
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });

  test('@api @transaction Creating payment plan with invalid vehicleId returns error', async ({
    transactionsApi,
  }) => {
    const { response } = await transactionsApi.createPaymentPlan({
      vehicleId: 'notanid',
      downPayment: 100000,
      installmentPeriod: 6,
      totalAmount: 500000,
    });
    expect([400, 404, 422, 500]).toContain(response.status());
  });

  test('@api @transaction Creating payment plan with missing fields returns 400', async ({
    transactionsApi,
  }) => {
    const { response } = await transactionsApi.createPaymentPlan({
      vehicleId: '',
      downPayment: 0,
      installmentPeriod: 0,
      totalAmount: 0,
    });
    expect([400, 422]).toContain(response.status());
  });

  test('@api @transaction Initiating transaction with invalid planId returns error', async ({
    transactionsApi,
  }) => {
    const { response } = await transactionsApi.initiateTransaction({
      planId: 'notanid',
      amount: 100000,
    });
    expect([400, 404, 422, 500]).toContain(response.status());
  });

  test('@api @transaction Get payment plans supports pagination', async ({ transactionsApi }) => {
    const { body, response } = await transactionsApi.getPaymentPlans({ page: 1, limit: 5 });
    expect(response.status()).toBe(200);
    expect(body.status).toBe(true);
  });
});
