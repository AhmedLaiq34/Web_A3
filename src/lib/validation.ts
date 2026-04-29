import { NextRequest, NextResponse } from 'next/server';

export function validateRequestBody<T extends Record<string, any>>(
  body: any,
  schema: {
    required?: string[];
    optional?: string[];
    fields: Record<string, { type: 'string' | 'number' | 'boolean' | 'email' | 'phone' | 'date'; required?: boolean }>;
  }
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Request body must be a valid JSON object'] };
  }

  const requiredFields = schema.required || [];
  for (const field of requiredFields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      errors.push(`Field '${field}' is required`);
    }
  }

  for (const [field, config] of Object.entries(schema.fields)) {
    const value = body[field];

    if (value !== undefined && value !== null && value !== '') {
      switch (config.type) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push(`Field '${field}' must be a string`);
          }
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            errors.push(`Field '${field}' must be a valid number`);
          }
          break;
        case 'email':
          if (typeof value !== 'string' || !/^\S+@\S+\.\S+$/.test(value)) {
            errors.push(`Field '${field}' must be a valid email address`);
          }
          break;
        case 'phone':
          if (typeof value !== 'string' || !/^[\d\s\-+()]+$/.test(value)) {
            errors.push(`Field '${field}' must be a valid phone number`);
          }
          break;
        case 'date':
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            errors.push(`Field '${field}' must be a valid date`);
          }
          break;
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateQueryParams(
  searchParams: URLSearchParams,
  allowedParams: string[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const key of searchParams.keys()) {
    if (!allowedParams.includes(key)) {
      errors.push(`Invalid query parameter: '${key}'`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

export const leadValidationSchema = {
  required: ['name', 'email', 'phone', 'propertyInterest', 'budget'],
  fields: {
    name: { type: 'string', required: true },
    email: { type: 'email', required: true },
    phone: { type: 'phone', required: true },
    propertyInterest: { type: 'string', required: true },
    budget: { type: 'number', required: true },
    status: { type: 'string' },
    notes: { type: 'string' },
    source: { type: 'string' },
    assignedTo: { type: 'string' },
    followUpDate: { type: 'date' },
  },
};

export const userValidationSchema = {
  required: ['name', 'email', 'password'],
  fields: {
    name: { type: 'string', required: true },
    email: { type: 'email', required: true },
    password: { type: 'string', required: true },
    phone: { type: 'phone' },
    role: { type: 'string' },
  },
};
