import { API_ROUTES } from '../routes/api.routes';
import { BaseApiClient } from '@api/base.client';
import { APIResponse } from '@playwright/test';

interface CreateCategoryPayload {
  name?: string;
}

export interface CreateCategoryResponse {
  status: boolean;
  data?: { _id: string; isActive?: boolean };
  message: string;
}

export interface GetAllCategoriesResponse {
  status: boolean;
  data?: {
    data: Array<unknown>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasMore: boolean;
    };
  };
  message: string;
}

export const randomlySelectCategory = <T extends { _id: string }>(categories: T[]): T => {
  if (!categories || categories.length === 0) {
    throw new Error('No categories available to select from');
  }

  const randomIndex = Math.floor(Math.random() * categories.length);
  return categories[randomIndex];
};

export class CategoryApi extends BaseApiClient {
  async createCategory(
    name: string,
    action:
      | 'invalid-name'
      | 'missing-name'
      | null = null
  ): Promise<{
    body: CreateCategoryResponse;
    response: APIResponse & { body: CreateCategoryResponse };
  }> {
    const route = API_ROUTES.CREATE_CATEGORY;

    let data: CreateCategoryPayload = {
      name,
    };

    if (action === 'invalid-name') {
      data.name = '@@@@';
    }

    if (action === 'missing-name') {
      delete data.name;
    }

    const response =
      await this.callRoute.post<
        CreateCategoryPayload,
        CreateCategoryResponse
      >(route, data);

    return { body: response.body, response };
  }

  async deleteCategory(
    id: string,
    value: boolean = false
  ) {
    return this.callRoute.delete<
      { status: boolean; data?: unknown }
    >(API_ROUTES.DELETE_CATEGORY, {
      id,
      val: String(value),
    });
  }

  async getAllCategories(filter: {
    page?: number;
    limit?: number;
  } = {}) {
    return this.callRoute.get<
      GetAllCategoriesResponse,
      { page?: number; limit?: number }
    >(API_ROUTES.GET_ALL_CATEGORIES, filter);
  }
}