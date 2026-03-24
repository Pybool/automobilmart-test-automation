import { API_ROUTES } from '../routes/api.routes';
import { BaseApiClient } from '@api/base.client';
import { APIResponse } from '@playwright/test';
import { BrandDetails, BrandFactory, BrandSlug } from 'src/test-data/factories/brand.factory';

interface CreateBrandPayload {
  name?: string;
  logoUrl?: string;
}

export interface CreateBrandResponse {
  status: boolean;
  data?: { success?: boolean; message?: string; _id: string };
  message: string;
}

export interface GetAllBrandsResponse {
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

export class BrandsApi extends BaseApiClient {
  private factory = new BrandFactory();

  async createBrand(
    brand: BrandSlug,
    action: 'invalid-name' | 'missing-name' | 'invalid-url' | 'missing-url' | null = null
  ): Promise<{
    body: CreateBrandResponse;
    response: APIResponse & { body: CreateBrandResponse };
  }> {
    const brandDetails: BrandDetails = this.factory.getBrandDetails(brand);
    console.log("brandDetails ",brand , brandDetails)
    const uploadResponse = await this.uploadBrandLogo(brandDetails.images);
    const route = API_ROUTES.CREATE_BRAND;
    let data: CreateBrandPayload | null = null;

    if (action !== 'missing-url') {
      if (
        uploadResponse.body.message !== 'Files uploaded successfully' ||
        !uploadResponse.body.data.success ||
        uploadResponse.body.code !== 200
      ) {
        throw new Error('File attachment upload failed');
      }
    }

    data = {
      name: brandDetails.name,
      logoUrl: uploadResponse.body.data?.files[0]?.url, // usedd nullish coaleasing for case action === 'missing-url'
    };

    if (action === 'invalid-name') {
      data.name = '@@@@';
    }

    if (action === 'missing-name') {
      delete data.name;
    }

    if (action === 'invalid-url') {
      data.logoUrl = 'SELECT * FROM BRANDS'; //Invalid url
    }

    if (action === 'missing-url') {
      try {
        delete data.logoUrl;
      } catch {
        void 0;
      }
    }

    const response = await this.callRoute.post<CreateBrandPayload, CreateBrandResponse>(
      route,
      data
    );
    return { body: response.body, response };
  }

  async bulkCreateBrands(n: number = 6): Promise<number> {
    const brands = this.factory.getAllBrands();

    const brandKeys = Object.values(brands).slice(0, n);

    await Promise.all(
      brandKeys.map((brand) =>
        this.createBrand(brand.name.toLowerCase() as BrandSlug, 'missing-url')
      )
    );
    return brandKeys.length;
  }

  async uploadBrandLogo(paths: string[]): Promise<{
    body: UploadAttachmentsResponse;
    response: APIResponse & { body: UploadAttachmentsResponse };
  }> {
    const multipartFiles: PlaywrightMultipartFile[] = this.factory.getMultipartFiles(paths);
    const route = API_ROUTES.UPLOAD_ATTACHMENTS;

    const form = new FormData();
    form.append('scope', 'public');

    for (const file of multipartFiles) {
      const blob = new Blob([file.buffer], { type: file.mimeType });
      form.append('files', blob, file.fileName);
    }

    const response = await this.callRoute.postMultipart<UploadAttachmentsResponse>(route, form);
    return { body: response.body, response };
  }

  async getAllBrands(filter: { page?: number; limit?: number } = {}): Promise<{
    body: GetAllBrandsResponse;
    response: APIResponse & { body: GetAllBrandsResponse };
  }> {
    const route = API_ROUTES.GET_ALL_BRANDS;

    const response = await this.callRoute.get<
      GetAllBrandsResponse,
      { page?: number; limit?: number }
    >(route, filter);

    return { body: response.body, response };
  }

  async deleteBrand(
    id: string,
    value: boolean = false
  ): Promise<
    APIResponse & {
      body: {
        status: boolean;
        data?: unknown;
      };
    }
  > {
    return this.callRoute.delete<{ status: boolean; data?: unknown }>(API_ROUTES.DELETE_BRAND, {
      id,
      val: String(value),
    });
  }
}
