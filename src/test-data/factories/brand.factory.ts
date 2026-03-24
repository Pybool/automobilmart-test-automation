import fs from 'fs';
import path from 'path';

export type BrandSlug =
  | 'bmw'
  | 'mercedes-benz'
  | 'lexus'
  | 'toyota'
  | 'honda'
  | 'audi'
  | 'tesla'
  | 'porsche'
  | 'ford'
  | 'rivian'
  | 'cadillac';

export interface BrandDetails {
  name: string;
  images: string[]; // relative paths inside the project
}

export class BrandFactory {
  private readonly PROJECT_ROOT = path.resolve(__dirname, '../../..');

  private readonly brands: Record<BrandSlug, BrandDetails> = {
    bmw: {
      name: 'BMW',
      images: ['src/test-data/images/bmw/logos/bmw-logo.png'],
    },
    'mercedes-benz': {
      name: 'Mercedes-Benz',
      images: ['src/test-data/images/mercedes-benz/logos/benz-logo.png'],
    },
    lexus: {
      name: 'Lexus',
      images: ['src/test-data/images/lexus/logos/lexus-logo.png'],
    },
    toyota: {
      name: 'Toyota',
      images: ['src/test-data/images/toyota/logos/toyota-logo.png'],
    },
    honda: {
      name: 'Honda',
      images: ['src/test-data/images/honda/logos/honda-logo.png'],
    },
    audi: {
      name: 'Audi',
      images: ['src/test-data/images/audi/logos/audi-logo.png'],
    },
    tesla: {
      name: 'Tesla',
      images: ['src/test-data/images/tesla/logos/tesla-logo.png'],
    },
    porsche: {
      name: 'Porsche',
      images: ['src/test-data/images/porsche/logos/porsche-logo.png'],
    },
    ford: {
      name: 'Ford',
      images: ['src/test-data/images/ford/logos/ford-logo.png'],
    },
    rivian: {
      name: 'Rivian',
      images: ['src/test-data/images/rivian/logos/rivian-logo.png'],
    },
    cadillac: {
      name: 'Cadillac',
      images: ['src/test-data/images/cadillac/logos/cadillac-logo.png'],
    },
  };

  // pick random brand
  randomlySelectBrand(): BrandSlug {
    const keys = Object.keys(this.brands) as BrandSlug[];
    const randomIndex = Math.floor(Math.random() * keys.length);
    return keys[randomIndex];
  }

  // get brand details
  getBrandDetails(brand: BrandSlug): BrandDetails {
    return this.brands[brand];
  }

  getAllBrands(): Record<BrandSlug, BrandDetails> {
    return this.brands;
  }

  // detect mime type
  private getMimeType(filePath: string): string {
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
  }

  // return multipart files for upload
  getMultipartFiles(filePaths: string[]): {
    name: string;
    fileName: string;
    mimeType: string;
    buffer: Buffer;
  }[] {
    return filePaths.map((relativePath) => {
      // remove leading slash if exists
      const cleanedPath = relativePath.replace(/^[/\\]+/, '');
      const absolutePath = path.resolve(this.PROJECT_ROOT, cleanedPath);

      if (!fs.existsSync(absolutePath)) {
        throw new Error(`File not found: ${absolutePath}`);
      }

      return {
        name: path.basename(absolutePath),
        fileName: path.basename(absolutePath),
        mimeType: this.getMimeType(absolutePath),
        buffer: fs.readFileSync(absolutePath),
      };
    });
  }
}
