import { ENV } from '@/lib/env.js';
import { connectDB } from '@/lib/mongodb.js';
import { listPublicBusinesses } from '@/services/profileService.js';

// Generated per request: the business list changes with onboarding, not with a deploy.
export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const origin = ENV.APP_URL.replace(/\/+$/, '');
  const now = new Date();

  const staticRoutes = [
    { url: `${origin}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${origin}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${origin}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  try {
    await connectDB();
    const businesses = await listPublicBusinesses();

    return [
      ...staticRoutes,
      ...businesses.map((business) => ({
        url: `${origin}/p/${business.slug}`,
        lastModified: business.updatedAt || now,
        changeFrequency: 'weekly',
        priority: 0.8,
      })),
    ];
  } catch (error) {
    // A sitemap must never 500 and take the whole SEO surface with it.
    console.error('[sitemap] falling back to static routes:', error.message);
    return staticRoutes;
  }
}
