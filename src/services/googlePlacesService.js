import { badRequest, notFound } from '@/lib/http.js';
import { ENV } from '@/lib/env.js';
import { Business } from '@/models/Business.js';
import { ReviewReply } from '@/models/ReviewReply.js';
import { AuditLog } from '@/models/AuditLog.js';
import { generateReviewReply } from '@/services/aiReplyService.js';

export function extractPlaceIdFromInput(input = '') {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (/^ChIJ[A-Za-z0-9_-]{10,}$/.test(raw)) return raw;
  const match = raw.match(/(ChIJ[A-Za-z0-9_-]{10,})/);
  return match ? match[1] : '';
}

async function fetchPlaceDetailsV1(placeId, apiKey) {
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const res = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,googleMapsUri,reviews',
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Google Places API error (${res.status})`);
  }
  return data;
}

async function searchPlaceIdV1(textQuery, apiKey) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.reviews',
    },
    body: JSON.stringify({ textQuery }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Google Places Search error (${res.status})`);
  }
  return data?.places?.[0] || null;
}

function normalizePlacesReviews(reviews = []) {
  return (Array.isArray(reviews) ? reviews : []).slice(0, 10).map((r) => ({
    authorName: r.authorAttribution?.displayName || r.authorName || 'Google Reviewer',
    authorPhotoUrl: r.authorAttribution?.photoUri || r.authorPhotoUrl || '',
    rating: Number(r.rating) || 5,
    text: r.text?.text || r.originalText?.text || r.text || '',
    relativeTime: r.relativePublishTimeDescription || r.relativeTime || '',
    publishTime: r.publishTime || '',
    googleReviewName: r.name || r.googleReviewName || '',
  }));
}

/**
 * Sync live rating, review count, and latest top reviews using Google Places API (New).
 * Falls back cleanly to saving manual/known snapshot + Place ID when API key is not configured yet.
 */
export async function syncGooglePlaces(businessId, payload = {}, { actor = null, ipAddress = '' } = {}) {
  const business = await Business.findById(businessId);
  if (!business) throw notFound('Business not found.');

  let placeId =
    extractPlaceIdFromInput(payload.placeId) ||
    extractPlaceIdFromInput(business.googlePlaces?.placeId) ||
    extractPlaceIdFromInput(business.locationCoords?.googleMapsUrl) ||
    extractPlaceIdFromInput(business.googleReviewUrl);

  const apiKey = ENV.GOOGLE_PLACES_API_KEY;
  let syncSource = 'manual';
  let syncedRating = business.googlePlaces?.rating ?? null;
  let syncedCount = business.googlePlaces?.userRatingCount ?? 0;
  let mapsUri = business.googlePlaces?.mapsUri || business.locationCoords?.googleMapsUrl || '';
  let normalizedReviews = business.googlePlaces?.reviews || [];
  let statusMessage = '';

  if (apiKey) {
    let placeData = null;
    if (placeId) {
      placeData = await fetchPlaceDetailsV1(placeId, apiKey);
    } else {
      const q = `${business.name} ${business.address?.city || business.address?.fullAddress || ''}`.trim();
      if (!q) throw badRequest('Provide a Google Place ID (ChIJ...) or business address to sync.');
      placeData = await searchPlaceIdV1(q, apiKey);
      if (placeData?.id) placeId = placeData.id;
    }

    if (!placeData) {
      throw notFound('Matching Google Place could not be found. Check the Place ID and try again.');
    }

    syncSource = 'google_places_api';
    syncedRating = typeof placeData.rating === 'number' ? placeData.rating : syncedRating;
    syncedCount = Number(placeData.userRatingCount) || syncedCount;
    mapsUri = placeData.googleMapsUri || mapsUri;
    normalizedReviews = normalizePlacesReviews(placeData.reviews);
    statusMessage = `Synced live from Google Places API (${syncedRating ?? '-'}★ · ${syncedCount} reviews).`;
  } else {
    // Allow storing Place ID + optional manual seed snapshot when GOOGLE_PLACES_API_KEY is absent.
    if (payload.rating !== undefined && payload.rating !== null && payload.rating !== '') {
      syncedRating = Math.min(5, Math.max(1, Number(payload.rating)));
    }
    if (payload.userRatingCount !== undefined && payload.userRatingCount !== '') {
      syncedCount = Math.max(0, Number(payload.userRatingCount) || 0);
    }
    if (Array.isArray(payload.reviews) && payload.reviews.length > 0) {
      normalizedReviews = normalizePlacesReviews(payload.reviews);
    }
    statusMessage = placeId
      ? 'Saved Google Place ID. Add GOOGLE_PLACES_API_KEY in .env.local to pull live Google rating & reviews automatically.'
      : 'Add GOOGLE_PLACES_API_KEY in .env.local (or paste a ChIJ... Place ID) to fetch live Google ratings & reviews.';
  }

  business.googlePlaces = {
    placeId,
    rating: syncedRating,
    userRatingCount: syncedCount,
    mapsUri,
    lastSyncedAt: new Date(),
    syncSource,
    reviews: normalizedReviews,
  };
  await business.save();

  // If auto-reply drafting is enabled, automatically queue AI reply drafts for new qualifying reviews
  let autoDraftedCount = 0;
  if (business.replySettings?.autoReplyEnabled && normalizedReviews.length > 0) {
    const minStars = Number(business.replySettings.autoReplyMinStars) || 4;
    const tone = business.replySettings.defaultTone || 'warm';
    const language = business.replySettings.defaultLanguage || 'english';

    for (const review of normalizedReviews) {
      if (!review.text || Number(review.rating) < minStars) continue;
      const extId =
        review.googleReviewName ||
        `${review.authorName}:${review.publishTime || review.relativeTime || review.text.slice(0, 32)}`;
      const exists = await ReviewReply.exists({ businessId: business._id, externalReviewId: extId });
      if (exists) continue;

      await generateReviewReply({
        business,
        reviewerName: review.authorName,
        rating: review.rating,
        reviewText: review.text,
        tone,
        language,
        source: 'google_sync',
        externalReviewId: extId,
        status: 'queued_auto',
        actor,
      }).catch(() => null);
      autoDraftedCount += 1;
    }
  }

  if (actor?._id) {
    AuditLog.create({
      userId: actor._id,
      businessId: business._id,
      action: 'GOOGLE_PLACES_SYNCED',
      resourceType: 'Business',
      resourceId: String(business._id),
      details: { placeId, syncSource, rating: syncedRating, reviewCount: syncedCount, autoDraftedCount },
      ipAddress,
    }).catch(() => {});
  }

  return {
    googlePlaces: business.googlePlaces,
    hasApiKey: Boolean(apiKey),
    autoDraftedCount,
    message: statusMessage,
  };
}
