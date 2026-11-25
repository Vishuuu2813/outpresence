// Central configuration for server-side code.
// Values come from .env.local (never committed). Keep defaults safe for local dev.

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeOrigin = (value) => String(value || '').trim().replace(/\/+$/, '');

const normalizeOriginWithScheme = (value, defaultScheme = 'https') => {
  const trimmed = normalizeOrigin(value);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${defaultScheme}://${trimmed}`;
};

export const isLocalOrigin = (value) => {
  if (!value) return true;
  try {
    const { hostname } = new URL(normalizeOriginWithScheme(value));
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname === '[::1]'
    );
  } catch {
    return true;
  }
};

const coolifyOrigin = (() => {
  const candidates = [
    ...(process.env.COOLIFY_URL || '').split(','),
    ...(process.env.COOLIFY_FQDN || '').split(','),
  ]
    .map((v) => normalizeOriginWithScheme(v, 'https'))
    .filter(Boolean);

  // Prefer custom HTTPS domain over Coolify's auto-generated *.sslip.io preview URL.
  return (
    candidates.find((c) => !c.includes('.sslip.io') && c.startsWith('https://')) ||
    candidates.find((c) => !c.includes('.sslip.io')) ||
    candidates[0] ||
    ''
  );
})();

const defaultLocalOrigin = 'http://localhost:5173';
const envPublicOrigin =
  normalizeOrigin(process.env.APP_URL) ||
  normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
  coolifyOrigin ||
  defaultLocalOrigin;

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_URL: envPublicOrigin,
  // Same origin as APP_URL in a single Next.js deployment; kept as a separate
  // key because the ported controllers still reference CLIENT_URL.
  CLIENT_URL:
    normalizeOrigin(process.env.CLIENT_URL) ||
    normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
    envPublicOrigin,
  PUBLIC_PROFILE_DOMAIN:
    normalizeOrigin(process.env.PUBLIC_PROFILE_DOMAIN) ||
    normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
    envPublicOrigin,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/outpresence',
  JWT_SECRET: process.env.JWT_SECRET || 'outpresence_dev_secret_change_before_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  AI_PROVIDER: process.env.AI_PROVIDER || 'openai',
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY || '',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RATE_LIMIT_WINDOW_MS: toInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: toInt(process.env.RATE_LIMIT_MAX_REQUESTS, 200),
  AI_RATE_LIMIT_MAX_REQUESTS: toInt(process.env.AI_RATE_LIMIT_MAX_REQUESTS, 20),
};

export const isProduction = ENV.NODE_ENV === 'production';

export function getRequestOrigin(reqOrRequest) {
  if (!reqOrRequest) return '';

  const readHeader = (name) => {
    const headers = reqOrRequest.headers;
    if (!headers) return '';
    if (typeof headers.get === 'function') return headers.get(name) || '';
    return headers[name.toLowerCase()] || headers[name] || '';
  };

  const rawHost = (readHeader('x-forwarded-host') || readHeader('host')).split(',')[0].trim();
  if (!rawHost) return '';

  const rawProto = readHeader('x-forwarded-proto').split(',')[0].trim().toLowerCase();
  const proto =
    rawProto === 'http' || rawProto === 'https'
      ? rawProto
      : isLocalOrigin(rawHost)
        ? 'http'
        : 'https';

  return `${proto}://${rawHost}`;
}

/**
 * Resolves the canonical public origin for QR/NFC URLs and uploaded media.
 * Prefers an explicit non-localhost env domain, then the live request's
 * Forwarded/Host headers, and only falls back to Coolify/local defaults.
 */
export function resolvePublicOrigin(reqOrRequest) {
  const explicit = [
    process.env.PUBLIC_PROFILE_DOMAIN,
    process.env.APP_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.CLIENT_URL,
  ]
    .map((candidate) => normalizeOriginWithScheme(candidate, 'https'))
    .find((candidate) => candidate && !isLocalOrigin(candidate) && !candidate.includes('.sslip.io'));

  if (explicit) return explicit;

  const requestOrigin = normalizeOrigin(getRequestOrigin(reqOrRequest));
  if (requestOrigin && !isLocalOrigin(requestOrigin)) return requestOrigin;

  if (coolifyOrigin) return coolifyOrigin;
  if (requestOrigin) return requestOrigin;

  return normalizeOrigin(ENV.PUBLIC_PROFILE_DOMAIN || ENV.APP_URL || ENV.CLIENT_URL);
}
