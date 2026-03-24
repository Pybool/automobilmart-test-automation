import { BaseApiClient } from '@api/base.client';
import { API_ROUTES } from '../routes/api.routes';
import { APIResponse } from '@playwright/test';

export interface HomepageResponse {
  status: boolean;
  data?: {
    carousels?: unknown[];
    arrivals?: unknown[];
    hotDeals?: unknown[];
    featuredListings?: unknown[];
  };
  message?: string;
}

export class HomeApi extends BaseApiClient {
  async getHomepage(): Promise<{
    body: HomepageResponse;
    response: APIResponse & { body: HomepageResponse };
  }> {
    const response = await this.callRoute.get<HomepageResponse>(API_ROUTES.GET_HOMEPAGE);
    return { body: response.body, response };
  }
}
