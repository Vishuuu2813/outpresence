import { headers } from 'next/headers';
import { resolvePublicOrigin } from '@/lib/env.js';
import { connectDB } from '@/lib/mongodb.js';
import { listPublicBusinesses } from '@/services/profileService.js';

// Generated per request: the business list changes with onboarding, not with a deploy.
export const dynamic = 'force-dynamic';

function toAbsoluteImage(origin, rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  if (rawUrl.startsWith('/')) return `${origin}${rawUrl}`;
  return '';
}

export default async function sitemap() {
  const origin = resolvePublicOrigin({ headers: await headers() });
  const now = new Date();

  const staticRoutes = [
    {
      url: `${origin}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
      images: [`${origin}/icons/og-logo.png`],
    },
  ];

  try {
    await connectDB();
    const businesses = await listPublicBusinesses();

    return [
      ...staticRoutes,
      ...businesses.map((business) => {
        const logo = toAbsoluteImage(origin, business.logoUrl);
        return {
          url: `${origin}/p/${business.slug}`,
          lastModified: business.updatedAt || now,
          changeFrequency: 'daily',
          priority: 0.85,
          ...(logo ? { images: [logo] } : {}),
        };
      }),
    ];
  } catch (error) {
    // A sitemap must never 500 and take the whole SEO surface with it.
    console.error('[sitemap] falling back to static routes:', error.message);
    return staticRoutes;
  }
}
