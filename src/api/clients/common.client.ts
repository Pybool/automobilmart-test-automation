import { APIResponse } from '@playwright/test';
import { BaseApiClient } from '@api/base.client';
import { API_ROUTES } from '../routes/api.routes';
import { ListingFactory } from 'src/test-data/factories/listing.factory';
import fs from 'fs';
import path from 'path';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');

export interface CreateListingResponse {
  status: boolean;
  message: string;
  data?: any;
}

export interface ListListingsResponse {
  status: boolean;
  data: any[];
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

// detect mime type
const getMimeType = (filePath: string): string => {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    default:
      return 'application/octet-stream';
  }
};

// return multipart files for upload
export const getMultipartFiles = (
  filePaths: string[]
): {
  name: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}[] => {
  return filePaths.map((relativePath) => {
    // remove leading slash if exists
    const cleanedPath = relativePath.replace(/^[/\\]+/, '');
    const absolutePath = path.resolve(PROJECT_ROOT, cleanedPath);

    if (!fs.existsSync(absolutePath)) {
      throw new Error(`File not found: ${absolutePath}`);
    }

    return {
      name: path.basename(absolutePath),
      fileName: path.basename(absolutePath),
      mimeType: getMimeType(absolutePath),
      buffer: fs.readFileSync(absolutePath),
    };
  });
};

export class CommonApi extends BaseApiClient {
  async uploadImageUrl(paths: string[]): Promise<{
    body: UploadAttachmentsResponse;
    response: APIResponse & { body: UploadAttachmentsResponse };
  }> {
    const multipartFiles: PlaywrightMultipartFile[] = getMultipartFiles(paths);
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
