import { API_ROUTES } from '../routes/api.routes';
import { BaseApiClient } from '@api/base.client';
import { APIResponse } from '@playwright/test';
import { BrandDetails, BrandFactory, BrandSlug } from 'src/test-data/factories/brand.factory';

interface CreateBrandPayload {
  name: string;
  logoUrl: string;
}

interface CreateBrandResponse {
  status: boolean;
  data: { success: boolean; message?: string };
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

  async createBrand(brand: BrandSlug): Promise<{
    body: CreateBrandResponse;
    response: APIResponse & { body: CreateBrandResponse };
  }> {
    const brandDetails: BrandDetails = this.factory.getBrandDetails(brand);
    const uploadResponse = await this.uploadBrandLogo(brandDetails.images);

    if (
      uploadResponse.body.message !== 'Files uploaded successfully' ||
      !uploadResponse.body.data.success ||
      uploadResponse.body.code !== 200
    ) {
      throw new Error('File attachment upload failed');
    }

    const route = API_ROUTES.CREATE_BRAND;
    const data: CreateBrandPayload = {
      name: brandDetails.name,
      logoUrl: uploadResponse.body.data.files[0].url,
    };

    const response = await this.callRoute.post<CreateBrandPayload, CreateBrandResponse>(
      route,
      data
    );
    return { body: response.body, response };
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
}
