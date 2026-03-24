import { APIResponse } from '@playwright/test';
import { API_ROUTES } from '../routes/api.routes';
import { CommonApi } from './common.client';
import { Listing } from 'src/test-data/factories/listing.factory';

export interface HistoryEntry {
  date: string; // ISO string
  event: string;
  _id: string;
}

export interface DocumentItem {
  name: string;
  type: 'report' | 'pdf' | 'image';
  _id: string;
}

export interface MediaItem {
  url: string;
  _id: string;
}

export interface InstallmentOptions {
  allowablePeriods: number[];
}

export interface ListingResponseData {
  vin?: string;
  slug: string;
  category: string; // categoryId
  brand: string; // brandId
  make: string;
  modelName: string;
  year: number;
  price: number;
  mileage: number;
  transmission: string;
  engine: string;
  color: string;
  sellerPhone: string;
  location: string;
  description: string;
  features: string[];
  commonIssues: string[];
  specificIssues: string[];
  history: HistoryEntry[];
  documents: DocumentItem[];
  imageUrl: string;
  mediaGallery: MediaItem[];
  onHomePageCarousel: boolean;
  isNewArrival: boolean;
  isAHotDeal: boolean;
  availableUnits: number;
  isAvailable: boolean;
  installmentOptions: InstallmentOptions;
  isApproved: boolean;
  isActive: boolean;
  _id: string;
  additionalSpecs: Record<string, unknown>[]; // updated
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface CreateListingResponse {
  status: boolean;
  message: string;
  data: ListingResponseData;
}

export interface ListingsResponse {
  status: boolean;
  data?: Array<ListingResponseData>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface SingleListingResponse {
  status: boolean;
  data?: ListingResponseData;
  message?: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface PlaywrightMultipartFile {
  name: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface FileData {
  appName: string;
  originalName: string;
  storedName: string;
  annotation?: string;
  mimeType: string;
  size: number;
  scope: 'public' | 'private';
  url: string;
  path: string;
  _id: string;
  createdAt: string;
}

export interface UploadAttachmentsResponse {
  status: boolean;
  code: number;
  data: {
    success: boolean;
    files: FileData[];
    _id: string;
  };
  message: string;
  _id: string;
}

export class ListingsApi extends CommonApi {
  async createListing(
    payload: Listing & {
      categoryId: string;
      brandId: string;
    }
  ): Promise<{
    body: CreateListingResponse;
    response: APIResponse & { body: CreateListingResponse };
  }> {
    const response = await this.callRoute.post<
      Listing & {
        categoryId: string;
        brandId: string;
      },
      CreateListingResponse
    >(API_ROUTES.CREATE_LISTING, payload);

    return { body: response.body, response };
  }

  async uploadImageUrl(paths: string[]): Promise<{
    body: UploadAttachmentsResponse;
    response: APIResponse & { body: UploadAttachmentsResponse };
  }> {
    const response = await this.uploadImageUrl(paths);
    return response;
  }

  async updateListing(
    id: string,
    payload: Record<string, unknown>
  ): Promise<{
    body: SingleListingResponse;
    response: APIResponse & { body: SingleListingResponse };
  }> {
    API_ROUTES.UPDATE_LISTING.URL = API_ROUTES.UPDATE_LISTING.URL.replace(':id', id);
    const route = API_ROUTES.UPDATE_LISTING;
    const response = await this.callRoute.put<Record<string, unknown>, SingleListingResponse>(
      route,
      payload
    );

    return { body: response.body, response };
  }

  async getAllListings(filter: { page?: number; limit?: number; searchTerm?: string } = {}): Promise<{
    body: ListingsResponse;
    response: APIResponse & { body: ListingsResponse };
  }> {
    const route = API_ROUTES.GET_LISTINGS;
    const response = await this.callRoute.get<ListingsResponse, { page?: number; limit?: number; searchTerm?: string }>(
      route,
      filter
    );

    return { body: response.body, response };
  }

  async getBySlug(slug: string): Promise<{
    body: SingleListingResponse;
    response: APIResponse & { body: SingleListingResponse };
  }> {
    API_ROUTES.GET_LISTING_BY_SLUG.URL = API_ROUTES.GET_LISTING_BY_SLUG.URL.replace(':slug', slug);
    const route = API_ROUTES.GET_LISTING_BY_SLUG;
    const response = await this.callRoute.get<SingleListingResponse>(route);
    return { body: response.body, response };
  }
}
