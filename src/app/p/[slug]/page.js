import { cache } from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { PublicProfilePage } from '@/components/profile/PublicProfilePage.jsx';
import { UnassignedAssetPage } from '@/components/profile/UnassignedAssetPage.jsx';
import { ENV, resolvePublicOrigin } from '@/lib/env.js';
import { connectDB } from '@/lib/mongodb.js';
import { ensureProfile, getPublicProfile, trackPublicVisit } from '@/services/profileService.js';

// Profile data is per-business and per-scan: never prerender at build time.
export const dynamic = 'force-dynamic';

// One DB read per request even though generateMetadata and the page both need it.
const loadProfile = cache(async (slug) => {
  await connectDB();
  return getPublicProfile(slug);
});

function localBusinessJsonLd(business, profile, canonicalUrl) {
  const address = business.address || {};
  const socials = business.socialLinks || {};
  const places = business.googlePlaces || {};
  const coords = business.locationCoords || {};
  const hasGeo = Number.isFinite(coords.lat) && Number.isFinite(coords.lng);
  const hasRating = Number(places.rating) > 0 && Number(places.userRatingCount) > 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': canonicalUrl,
    name: business.name,
    url: canonicalUrl,
    description: profile?.seo?.metaDescription || business.description || business.tagline || undefined,
    image: profile?.seo?.ogImageUrl || profile?.branding?.coverImageUrl || business.logoUrl || undefined,
    logo: business.logoUrl || undefined,
    telephone: business.phone || undefined,
    email: business.email || undefined,
    hasMap: coords.googleMapsUrl || places.mapsUri || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street || undefined,
      addressLocality: address.city || undefined,
      addressRegion: address.state || undefined,
      postalCode: address.zip || undefined,
      addressCountry: address.country || undefined,
    },
    ...(hasGeo
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: coords.lat,
            longitude: coords.lng,
          },
        }
      : {}),
    ...(hasRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(places.rating),
            reviewCount: Number(places.userRatingCount),
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    openingHoursSpecification: (business.openingHours || [])
      .filter((entry) => entry?.day && !entry.isClosed)
      .map((entry) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: entry.day,
        opens: entry.open,
        closes: entry.close,
      })),
    sameAs: [socials.instagram, socials.facebook, socials.youtube, socials.twitter].filter(Boolean),
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { business, profile } = await loadProfile(slug);

  if (!business) {
    return {
      title: 'Profile not found',
      robots: { index: false, follow: false },
    };
  }

  const origin = ENV.APP_URL.replace(/\/+$/, '');
  const canonicalUrl = `${origin}/p/${business.slug}`;
  const location = business.address?.city ? ` in ${business.address.city}` : '';
  const ratingSnippet =
    business.googlePlaces?.rating > 0 && business.googlePlaces?.userRatingCount > 0
      ? `Rated ${business.googlePlaces.rating}★ (${business.googlePlaces.userRatingCount}+ reviews). `
      : '';
  const title =
    profile?.seo?.metaTitle ||
    `${business.name}${location} — Verified Reviews, Hours & Contact`;
  const description =
    profile?.seo?.metaDescription ||
    `${ratingSnippet}${business.tagline || business.description || `Visit ${business.name}${location}. Check hours, contact info, and share a verified Google review in seconds.`}`.slice(
      0,
      160
    );
  const image =
    profile?.seo?.ogImageUrl || profile?.branding?.coverImageUrl || business.logoUrl || '';
  const keywords = [
    business.name,
    business.category,
    business.address?.city,
    business.address?.state,
    ...(Array.isArray(business.reviewKeywords) ? business.reviewKeywords : []),
    'Google reviews',
    'verified business profile',
  ].filter(Boolean);

  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: canonicalUrl },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      // Next only accepts its own OG type union ('website' | 'profile' | 'article' ...);
      // the schema.org LocalBusiness identity comes from the JSON-LD block below.
      type: 'website',
      url: canonicalUrl,
      siteName: business.name,
      title,
      description,
      ...(image ? { images: [{ url: image, alt: business.name }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function PublicProfileRoute({ params, searchParams }) {
  const { slug } = await params;
  const query = (await searchParams) || {};
  const { business, profile: storedProfile, asset, isUnassignedAsset } = await loadProfile(slug);

  // A printed card with no business yet: activation, not a 404.
  if (isUnassignedAsset) return <UnassignedAssetPage asset={asset} />;

  if (!business) notFound();

  const profile = await ensureProfile(business._id, storedProfile);

  const requestHeaders = await headers();
  trackPublicVisit({
    business,
    source: query.src || 'direct',
    fingerprint: query.fp || '',
    referrer: requestHeaders.get('referer') || '',
    userAgent: requestHeaders.get('user-agent') || '',
  });

  if (query.preview !== '1') {
    let target = '';
    if (business.qrRedirectMode === 'direct_google' && business.googleReviewUrl) {
      target = business.googleReviewUrl;
    } else if (business.qrRedirectMode === 'whatsapp' && business.whatsapp) {
      const digits = business.whatsapp.replace(/[^0-9]/g, '');
      if (digits) target = `https://wa.me/${digits}`;
    } else if (business.qrRedirectMode === 'website' && business.website) {
      target = business.website;
    } else if (business.qrRedirectMode === 'custom' && business.customRedirectUrl) {
      target = business.customRedirectUrl;
    }
    if (target && /^https?:\/\//i.test(target)) {
      redirect(target);
    }
  }

  const canonicalUrl = `${resolvePublicOrigin({ headers: requestHeaders })}/p/${business.slug}`;
  const autoOpenReview = query.preview !== '1';

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(business, profile, canonicalUrl)) }}
      />
      <PublicProfilePage business={business} profile={profile} autoOpenReview={autoOpenReview} />
    </>
  );
}
