/**
 * Lightweight JSON schema validator for API response validation.
 * Used in API tests to assert response structure without external dependencies.
 */

type SchemaType = 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null';

interface Schema {
  type: SchemaType | SchemaType[];
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  nullable?: boolean;
}

export function validateSchema(data: unknown, schema: Schema, path = 'root'): string[] {
  const errors: string[] = [];

  if (data === null || data === undefined) {
    if (!schema.nullable) {
      errors.push(`${path}: expected value but got ${data}`);
    }
    return errors;
  }

  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  const actualType = Array.isArray(data) ? 'array' : typeof data;

  if (!types.includes(actualType as SchemaType)) {
    errors.push(`${path}: expected type ${types.join('|')} but got ${actualType}`);
    return errors;
  }

  if (schema.type === 'object' && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;

    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in obj)) {
          errors.push(`${path}.${key}: required field missing`);
        }
      }
    }

    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (key in obj) {
          errors.push(...validateSchema(obj[key], propSchema, `${path}.${key}`));
        }
      }
    }
  }

  if (schema.type === 'array' && Array.isArray(data)) {
    if (schema.items) {
      data.forEach((item, i) => {
        errors.push(...validateSchema(item, schema.items!, `${path}[${i}]`));
      });
    }
  }

  if (schema.type === 'number' && typeof data === 'number') {
    if (schema.minimum !== undefined && data < schema.minimum) {
      errors.push(`${path}: ${data} is less than minimum ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && data > schema.maximum) {
      errors.push(`${path}: ${data} is greater than maximum ${schema.maximum}`);
    }
  }

  return errors;
}

// Pre-defined schemas for common API responses
export const API_SCHEMAS = {
  paginatedResponse: {
    type: 'object' as const,
    required: ['status', 'pagination'],
    properties: {
      status: { type: 'boolean' as const },
      data: { type: 'array' as const, nullable: true },
      pagination: {
        type: 'object' as const,
        required: ['page', 'limit', 'total', 'totalPages', 'hasMore'],
        properties: {
          page: { type: 'number' as const, minimum: 1 },
          limit: { type: 'number' as const, minimum: 1 },
          total: { type: 'number' as const, minimum: 0 },
          totalPages: { type: 'number' as const, minimum: 0 },
          hasMore: { type: 'boolean' as const },
        },
      },
    },
  },
  authTokenResponse: {
    type: 'object' as const,
    required: ['status', 'data'],
    properties: {
      status: { type: 'boolean' as const },
      data: {
        type: 'object' as const,
        required: ['accessToken', 'refreshToken'],
        properties: {
          accessToken: { type: 'string' as const, minLength: 10 },
          refreshToken: { type: 'string' as const, minLength: 10 },
        },
      },
    },
  },
  vehicleListingResponse: {
    type: 'object' as const,
    required: ['status', 'data'],
    properties: {
      status: { type: 'boolean' as const },
      data: {
        type: 'object' as const,
        required: ['_id', 'make', 'modelName', 'year', 'price', 'slug'],
        properties: {
          _id: { type: 'string' as const },
          make: { type: 'string' as const },
          modelName: { type: 'string' as const },
          year: { type: 'number' as const, minimum: 1886, maximum: 2030 },
          price: { type: 'number' as const, minimum: 0 },
          slug: { type: 'string' as const },
        },
      },
    },
  },
};
