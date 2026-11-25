import { headers } from 'next/headers';
import { resolvePublicOrigin } from '@/lib/env.js';

export const dynamic = 'force-dynamic';

export default async function robots() {
  const origin = resolvePublicOrigin({ headers: await headers() });

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/p/', '/uploads/', '/icons/'],
        disallow: ['/dashboard', '/admin', '/api/', '/login', '/register'],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
