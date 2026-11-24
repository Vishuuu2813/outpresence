// Central configuration for server-side code.
// Values come from .env.local (never committed). Keep defaults safe for local dev.

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_URL: process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:5173',
  // Same origin as APP_URL in a single Next.js deployment; kept as a separate
  // key because the ported controllers still reference CLIENT_URL.
  CLIENT_URL:
    process.env.CLIENT_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:5173',
  PUBLIC_PROFILE_DOMAIN:
    process.env.PUBLIC_PROFILE_DOMAIN ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'http://localhost:5173',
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
