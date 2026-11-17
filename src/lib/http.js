import { NextResponse } from 'next/server';
import { connectDB } from './mongodb.js';

/**
 * Typed error used across route handlers. Thrown inside services/controllers and
 * converted to a JSON response by errorResponse().
 */
export class ApiError extends Error {
  constructor(message, status = 400, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (message, details) => new ApiError(message, 400, details);
export const unauthorized = (message = 'Authentication required.') => new ApiError(message, 401);
export const forbidden = (message = 'Access denied.') => new ApiError(message, 403);
export const notFound = (message = 'Resource not found.') => new ApiError(message, 404);

/** Successful envelope: { success: true, data, message?, ...extra } */
export function success(data = null, { status = 200, message, extra } = {}) {
  return NextResponse.json(
    { success: true, ...(message ? { message } : {}), ...(extra || {}), data },
    { status }
  );
}

/** Failure envelope: { success: false, error: { message, details? } } */
export function failure(message, status = 400, details = null) {
  return NextResponse.json(
    { success: false, error: { message, ...(details ? { details } : {}) } },
    { status }
  );
}

/** Map any thrown value to the API error envelope. */
export function errorResponse(error) {
  if (error instanceof ApiError) {
    return failure(error.message, error.status, error.details);
  }

  if (error?.name === 'ValidationError' && error.errors) {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, issue]) => [field, issue.message])
    );
    return failure('Validation failed.', 400, details);
  }

  if (error?.name === 'CastError') {
    return failure(`Invalid value for "${error.path}".`, 400);
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'field';
    return failure(`A record with this ${field} already exists.`, 409);
  }

  console.error('[api] unhandled error:', error);
  return failure(error?.message || 'Internal server error.', 500);
}

/**
 * Wrap a route handler: connects to MongoDB once per request and turns thrown
 * errors into the standard error envelope.
 *
 *   export const GET = handler(async (request, { params }) => success(await list()));
 */
export function handler(fn) {
  return async (request, context) => {
    try {
      await connectDB();
      return await fn(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Parse a JSON body, tolerating an empty body. */
export async function readJson(request) {
  try {
    const text = await request.text();
    return text ? JSON.parse(text) : {};
  } catch {
    throw badRequest('Request body must be valid JSON.');
  }
}
