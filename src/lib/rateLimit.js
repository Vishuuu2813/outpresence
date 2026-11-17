import { ENV } from './env.js';
import { ApiError } from './http.js';

// Lightweight in-memory fixed-window limiter.
// Note: state is per-instance (per lambda / per dev process). For strict global
// limits move this to Redis or MongoDB - see plan.md.
const buckets = new Map();

function sweep(now) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function consume(key, { limit, windowMs }) {
  const now = Date.now();
  sweep(now);

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
    retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
  };
}

export function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

/** Throws a 429 ApiError when the caller exceeded the window. */
export function enforceRateLimit(request, { keyPrefix = 'api', limit, windowMs } = {}) {
  const resolvedLimit = limit ?? ENV.RATE_LIMIT_MAX_REQUESTS;
  const resolvedWindow = windowMs ?? ENV.RATE_LIMIT_WINDOW_MS;
  const key = `${keyPrefix}:${clientIp(request)}`;

  const result = consume(key, { limit: resolvedLimit, windowMs: resolvedWindow });
  if (!result.allowed) {
    throw new ApiError('Too many requests. Please slow down and try again shortly.', 429, {
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }

  return result;
}

export const apiLimiter = (request) => enforceRateLimit(request, { keyPrefix: 'api' });
export const authLimiter = (request) =>
  enforceRateLimit(request, { keyPrefix: 'auth', limit: 20 });
export const aiLimiter = (request) =>
  enforceRateLimit(request, { keyPrefix: 'ai', limit: ENV.AI_RATE_LIMIT_MAX_REQUESTS });
