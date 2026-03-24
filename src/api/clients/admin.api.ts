import { BaseApiClient } from '@api/base.client';
import { API_ROUTES } from '../routes/api.routes';
import { APIResponse } from '@playwright/test';

export interface CarouselItem {
  _id?: string;
  title?: string;
  imageUrl?: string;
  linkTo?: string;
  isActive?: boolean;
}

export interface CarouselResponse {
  status: boolean;
  data?: CarouselItem | CarouselItem[];
  message?: string;
}

export interface ArrivalItem {
  _id?: string;
  listing?: string;
}

export interface ArrivalResponse {
  status: boolean;
  data?: ArrivalItem;
  message?: string;
}

export interface ArrivalsResponse {
  status: boolean;
  data?: ArrivalItem[];
  message?: string;
}

export interface CustomerItem {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export interface CustomersResponse {
  status: boolean;
  data?: CustomerItem[];
  pagination?: { page: number; limit: number; total: number; totalPages: number; hasMore: boolean };
  message?: string;
}

export class AdminApi extends BaseApiClient {
  async listCarousels(): Promise<{
    body: CarouselResponse;
    response: APIResponse & { body: CarouselResponse };
  }> {
    const response = await this.callRoute.get<CarouselResponse>(API_ROUTES.LIST_CAROUSELS);
    return { body: response.body, response };
  }

  async createCarousel(payload: Partial<CarouselItem>): Promise<{
    body: CarouselResponse;
    response: APIResponse & { body: CarouselResponse };
  }> {
    const response = await this.callRoute.post<Partial<CarouselItem>, CarouselResponse>(
      API_ROUTES.CREATE_CAROUSEL,
      payload
    );
    return { body: response.body, response };
  }

  async listArrivals(): Promise<{
    body: ArrivalsResponse;
    response: APIResponse & { body: ArrivalsResponse };
  }> {
    const response = await this.callRoute.get<ArrivalsResponse>(API_ROUTES.LIST_ARRIVALS);
    return { body: response.body, response };
  }

  async createArrival(payload: Partial<ArrivalItem>): Promise<{
    body: ArrivalResponse;
    response: APIResponse & { body: ArrivalResponse };
  }> {
    const response = await this.callRoute.post<Partial<ArrivalItem>, ArrivalResponse>(
      API_ROUTES.CREATE_ARRIVAL,
      payload
    );
    return { body: response.body, response };
  }

  async listCustomers(query: { page?: number; limit?: number } = {}): Promise<{
    body: CustomersResponse;
    response: APIResponse & { body: CustomersResponse };
  }> {
    const params = Object.fromEntries(
      Object.entries(query).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])
    );
    const response = await this.callRoute.get<CustomersResponse, typeof params>(
      API_ROUTES.LIST_CUSTOMERS,
      params
    );
    return { body: response.body, response };
  }
}
