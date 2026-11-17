import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb.js';
import {
  buildRedirectTarget,
  isCrawler,
  resolvePublicTarget,
  trackPublicVisit,
} from '@/services/profileService.js';

export const dynamic = 'force-dynamic';

const redirectTo = (url) => {
  const response = NextResponse.redirect(url, 302);
  response.headers.set('Cache-Control', 'public, max-age=60');
  return response;
};

export async function GET(request, { params }) {
  const { slug } = await params;
  const { searchParams, origin } = new URL(request.url);
  const userAgent = request.headers.get('user-agent') || '';

  await connectDB();

  const attribution = new URLSearchParams();
  for (const key of ['src', 'fp']) {
    const value = searchParams.get(key);
    if (value) attribution.set(key, value);
  }
  const suffix = attribution.toString() ? `?${attribution}` : '';

  const { business, asset, isUnassignedAsset } = await resolvePublicTarget(slug);

  // Unknown code or an unassigned card: the profile route owns the 404 / activation UI.
  if (!business) {
    const target = isUnassignedAsset ? asset.code : slug;
    return redirectTo(new URL(`/p/${encodeURIComponent(target)}${suffix}`, origin));
  }

  // Crawlers must see the profile's OpenGraph tags, so they never get an external redirect.
  if (isCrawler(userAgent)) {
    return redirectTo(new URL(`/p/${business.slug}`, origin));
  }

  const target = buildRedirectTarget(business, {
    forceDirect: searchParams.get('direct') === 'true',
  });

  // The profile render records the qr_visit itself; the forwarded `src` keeps attribution.
  if (target.type === 'profile') {
    return redirectTo(new URL(`/p/${target.slug}${suffix}`, origin));
  }

  // An external destination never renders the profile, so the scan is counted here.
  trackPublicVisit({
    business,
    source: searchParams.get('src') || 'qr',
    fingerprint: searchParams.get('fp') || '',
    userAgent,
  });

  return redirectTo(target.url);
}
