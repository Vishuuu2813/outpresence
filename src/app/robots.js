import { ENV } from '@/lib/env.js';

export default function robots() {
  const origin = ENV.APP_URL.replace(/\/+$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/admin', '/api/', '/uploads/', '/login', '/register'],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
