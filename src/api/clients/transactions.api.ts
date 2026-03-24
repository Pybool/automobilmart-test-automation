import { BaseApiClient } from '@api/base.client';
import { API_ROUTES } from '../routes/api.routes';
import { APIResponse } from '@playwright/test';

export interface CreatePaymentPlanPayload {
  vehicleId: string;
  downPayment: number;
  installmentPeriod: number;
  totalAmount: number;
}

export interface PaymentPlanResponse {
  status: boolean;
  data?: {
    _id?: string;
    vehicleId?: string;
    userId?: string;
    downPayment?: number;
    installmentPeriod?: number;
    totalAmount?: number;
    status?: string;
  };
  message?: string;
}

export interface PaymentPlansResponse {
  status: boolean;
  data?: unknown[];
  pagination?: { page: number; limit: number; total: number; totalPages: number; hasMore: boolean };
  message?: string;
}

export interface InitiateTransactionPayload {
  planId: string;
  amount: number;
}

export interface TransactionResponse {
  status: boolean;
  data?: {
    reference?: string;
    authorizationUrl?: string;
    accessCode?: string;
  };
  message?: string;
}

export class TransactionsApi extends BaseApiClient {
  async createPaymentPlan(payload: CreatePaymentPlanPayload): Promise<{
    body: PaymentPlanResponse;
    response: APIResponse & { body: PaymentPlanResponse };
  }> {
    const response = await this.callRoute.post<CreatePaymentPlanPayload, PaymentPlanResponse>(
      API_ROUTES.CREATE_PAYMENT_PLAN,
      payload
    );
    return { body: response.body, response };
  }

  async getPaymentPlans(query: { page?: number; limit?: number } = {}): Promise<{
    body: PaymentPlansResponse;
    response: APIResponse & { body: PaymentPlansResponse };
  }> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])
    );
    const response = await this.callRoute.get<PaymentPlansResponse, typeof params>(
      API_ROUTES.GET_PAYMENT_PLANS,
      params
    );
    return { body: response.body, response };
  }

  async getPaymentPlan(query: { planId?: string } = {}): Promise<{
    body: PaymentPlanResponse;
    response: APIResponse & { body: PaymentPlanResponse };
  }> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])
    );
    const response = await this.callRoute.get<PaymentPlanResponse, typeof params>(
      API_ROUTES.GET_PAYMENT_PLAN,
      params
    );
    return { body: response.body, response };
  }

  async initiateTransaction(payload: InitiateTransactionPayload): Promise<{
    body: TransactionResponse;
    response: APIResponse & { body: TransactionResponse };
  }> {
    const response = await this.callRoute.post<InitiateTransactionPayload, TransactionResponse>(
      API_ROUTES.INITIATE_TRANSACTION,
      payload
    );
    return { body: response.body, response };
  }
}
