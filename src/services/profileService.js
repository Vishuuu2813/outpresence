import mongoose from 'mongoose';
import { Business } from '@/models/Business.js';
import { Profile } from '@/models/Profile.js';
import { QrCodeAsset } from '@/models/QrCodeAsset.js';
import { AnalyticsService } from '@/services/analyticsService.js';
import { ANALYTICS_EVENTS } from '@/constants/index.js';

// Only what the public page and the redirect need: never leak ownerId or review settings.
const PUBLIC_BUSINESS_FIELDS = [
  'name',
  'slug',
  'qrPermanentId',
  'qrRedirectMode',
  'customRedirectUrl',
  'category',
  'description',
  'tagline',
  'logoUrl',
  'phone',
  'whatsapp',
  'email',
  'website',
  'address',
  'locationCoords',
  'openingHours',
  'socialLinks',
  'googleReviewUrl',
  'googlePlaces',
].join(' ');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Link previews and SEO crawlers must never land in scan or view counts.
const BOT_PATTERN =
  /bot|crawler|spider|crawling|facebookexternalhit|twitterbot|slackbot|telegrambot|linkedinbot|discordbot/i;
// WhatsApp's preview fetcher sends a bare `WhatsApp/2.x` UA; its in-app browser sends a
// full Mozilla/Chrome UA, and that is a real guest who must get the normal redirect.
const WHATSAPP_PREVIEW_PATTERN = /^whatsapp\/[\d.]+/i;

export function isCrawler(userAgent = '') {
  if (!userAgent) return false;
  return BOT_PATTERN.test(userAgent) || WHATSAPP_PREVIEW_PATTERN.test(userAgent.trim());
}

const normalizeUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

async function findBusinessExact(identifier) {
  const isObjectId = mongoose.Types.ObjectId.isValid(identifier);

  return Business.findOne({
    $or: [
      { qrPermanentId: identifier },
      { slug: identifier },
      { previousSlugs: identifier },
      ...(isObjectId ? [{ _id: identifier }] : []),
    ],
    isActive: true,
  })
    .select(PUBLIC_BUSINESS_FIELDS)
    .lean();
}

async function findBusinessByPrefix(identifier) {
  // Printed links and copy-pasted URLs truncate slugs; match on the first two words.
  const prefix = identifier.split('-').slice(0, 2).join('-');
  if (!prefix || prefix.length < 4) return null;

  const pattern = new RegExp(`^${escapeRegex(prefix)}`, 'i');
  return Business.findOne({
    $or: [{ qrPermanentId: pattern }, { slug: pattern }, { previousSlugs: pattern }],
    isActive: true,
  })
    .select(PUBLIC_BUSINESS_FIELDS)
    .lean();
}

async function findActiveBusiness(businessId) {
  return Business.findOne({ _id: businessId, isActive: true })
    .select(PUBLIC_BUSINESS_FIELDS)
    .lean();
}

async function findByAssetCode(code) {
  const asset = await QrCodeAsset.findOne({ code }).lean();
  if (!asset) return null;

  // A printed card was scanned: record it even when it has no business yet.
  QrCodeAsset.updateOne(
    { _id: asset._id },
    { $inc: { scanCount: 1 }, $set: { lastScannedAt: new Date() } }
  ).catch(() => {});

  return asset;
}

/**
 * Resolve any public identifier - slug, historical slug, permanent QR id, asset code -
 * to a business. An unassigned printed card resolves to `isUnassignedAsset` instead of
 * a 404: the card is already in a customer's hands.
 */
export async function resolvePublicTarget(identifier) {
  const cleanId = String(identifier || '')
    .trim()
    .toLowerCase();

  if (!cleanId) return { business: null, asset: null, isUnassignedAsset: false };

  // Exact match first, then the printed-asset registry, then the truncation heuristic.
  // The registry must win over fuzzy slug matching: a printed code is an exact identity.
  let business = await findBusinessExact(cleanId);
  let asset = null;

  if (!business) {
    asset = await findByAssetCode(cleanId);
    if (asset?.businessId) business = await findActiveBusiness(asset.businessId);
  }

  if (!business && !asset) business = await findBusinessByPrefix(cleanId);

  return {
    business: business || null,
    asset: asset || null,
    isUnassignedAsset: Boolean(asset && !asset.businessId),
  };
}

/** Read-only lookup for the public page and its metadata. */
export async function getPublicProfile(identifier) {
  const target = await resolvePublicTarget(identifier);
  if (!target.business) return { ...target, profile: null };

  const profile = await Profile.findOne({ businessId: target.business._id }).lean();
  return { ...target, profile: profile || null };
}

/** The page render creates the missing Profile document so the editor has something to load. */
export async function ensureProfile(businessId, profile) {
  if (profile) return profile;

  try {
    const created = await Profile.create({ businessId, isPublished: true });
    return created.toObject();
  } catch {
    return null;
  }
}

export function trackPublicVisit({
  business,
  source = 'direct',
  fingerprint = '',
  referrer = '',
  userAgent = '',
}) {
  if (!business?._id || isCrawler(userAgent)) return;

  const isMobile = /mobile|iphone|android|ipod|ipad|blackberry/i.test(userAgent);
  const fromQr = source === 'qr' || source === 'nfc';

  AnalyticsService.recordEvent({
    businessId: business._id,
    eventType: fromQr ? ANALYTICS_EVENTS.QR_VISIT : ANALYTICS_EVENTS.PROFILE_VIEW,
    source: source === 'nfc' ? 'nfc' : fromQr ? 'qr' : 'direct',
    deviceType: isMobile ? 'mobile' : 'desktop',
    visitorFingerprint: fingerprint,
    metadata: { referrer },
  });
}

/**
 * Where a scan should land: the profile funnel, Google, WhatsApp, the website or a
 * custom URL, depending on the business's `qrRedirectMode`.
 */
export function buildRedirectTarget(business, { forceDirect = false } = {}) {
  const mode = business.qrRedirectMode || 'smart_review';

  if ((mode === 'direct_google' || forceDirect) && business.googleReviewUrl) {
    return { type: 'external', url: business.googleReviewUrl };
  }

  if (mode === 'whatsapp' && business.whatsapp) {
    const digits = business.whatsapp.replace(/\D/g, '');
    const phone = digits.startsWith('91') || digits.length > 10 ? digits : `91${digits}`;
    const text = encodeURIComponent(`Hello ${business.name}, I scanned your QR standee!`);
    return { type: 'external', url: `https://wa.me/${phone}?text=${text}` };
  }

  if (mode === 'website' && business.website) {
    return { type: 'external', url: normalizeUrl(business.website) };
  }

  if (mode === 'custom' && business.customRedirectUrl) {
    return { type: 'external', url: normalizeUrl(business.customRedirectUrl) };
  }

  return { type: 'profile', slug: business.slug };
}

/** Sitemap input: published, active businesses only. */
export function listPublicBusinesses(limit = 5000) {
  return Business.find({ isActive: true })
    .select('slug updatedAt logoUrl')
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();
}
