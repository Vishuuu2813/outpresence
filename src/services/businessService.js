import mongoose from 'mongoose';
import { Business } from '@/models/Business.js';
import { Profile } from '@/models/Profile.js';
import { Plan } from '@/models/Plan.js';
import { Subscription } from '@/models/Subscription.js';
import { AuditLog } from '@/models/AuditLog.js';
import { ReviewDraft } from '@/models/ReviewDraft.js';
import { AnalyticsEvent } from '@/models/AnalyticsEvent.js';
import { User } from '@/models/User.js';
import { forbidden, notFound, badRequest, ApiError } from '@/lib/http.js';
import { slugify, uniqueSlug } from '@/lib/slugify.js';
import { USER_ROLES } from '@/lib/auth.js';
import { parseOptionalExpiry } from '@/lib/date.js';

const DEFAULT_HOURS = [
  { day: 'Monday', open: '09:00 AM', close: '10:00 PM', isClosed: false },
  { day: 'Tuesday', open: '09:00 AM', close: '10:00 PM', isClosed: false },
  { day: 'Wednesday', open: '09:00 AM', close: '10:00 PM', isClosed: false },
  { day: 'Thursday', open: '09:00 AM', close: '10:00 PM', isClosed: false },
  { day: 'Friday', open: '09:00 AM', close: '11:00 PM', isClosed: false },
  { day: 'Saturday', open: '10:00 AM', close: '11:00 PM', isClosed: false },
  { day: 'Sunday', open: '10:00 AM', close: '09:00 PM', isClosed: false },
];

const DEFAULT_REVIEW_SETTINGS = {
  languages: ['hinglish', 'english', 'hindi'],
  rotationDays: 14,
  maxWords: 50,
  defaultLanguage: 'hinglish',
};

function scopeFor(user) {
  return user.role === USER_ROLES.SUPER_ADMIN ? {} : { ownerId: user._id, isActive: true };
}

export async function listBusinesses(user) {
  const businesses = await Business.find(scopeFor(user))
    .populate('ownerId', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  return { count: businesses.length, businesses };
}

export async function getBusiness(user, businessId) {
  if (!mongoose.Types.ObjectId.isValid(businessId)) throw badRequest('Invalid business id.');

  const business = await Business.findById(businessId).populate('ownerId', 'name email').lean();
  if (!business) throw notFound('Business not found.');

  const isOwner = String(business.ownerId?._id || business.ownerId) === String(user._id);
  if (user.role !== USER_ROLES.SUPER_ADMIN && !isOwner) {
    throw forbidden('Access denied to this business.');
  }

  return business;
}

export async function createBusiness(user, payload, { ipAddress = '' } = {}) {
  const { name } = payload;
  if (!name) throw badRequest('Business name is required.');

  const slug = await uniqueSlug(payload.slug || name, async (candidate) =>
    Boolean(await Business.exists({ slug: candidate }))
  );

  const parsedExpiresAt =
    payload.expiresAt !== undefined ? parseOptionalExpiry(payload.expiresAt) : null;
  const applyExpiryToOwner = payload.applyExpiryToOwner !== false;

  // Owner resolution: owners own what they create; a super admin can either
  // attach an existing account or provision a brand new owner on the spot.
  let ownerId = user._id;
  let ownerAccount = null;

  if (user.role === USER_ROLES.SUPER_ADMIN && payload.ownerCredentials) {
    const { name: ownerName, email: ownerEmail, password: ownerPassword } = payload.ownerCredentials;
    if (ownerEmail && ownerPassword) {
      const cleanEmail = String(ownerEmail).trim().toLowerCase();
      const existingUser = await User.findOne({ email: cleanEmail });

      if (existingUser) {
        ownerId = existingUser._id;
        if (parsedExpiresAt && payload.applyExpiryToOwner === true) {
          await User.findByIdAndUpdate(existingUser._id, { $set: { expiresAt: parsedExpiresAt } });
        }
        ownerAccount = {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          isExisting: true,
        };
      } else {
        const newUser = await User.create({
          name: ownerName?.trim() || `${name} Owner`,
          email: cleanEmail,
          password: ownerPassword,
          role: USER_ROLES.BUSINESS_OWNER,
          isActive: true,
          expiresAt: applyExpiryToOwner ? parsedExpiresAt : null,
        });
        ownerId = newUser._id;
        ownerAccount = {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          tempPassword: ownerPassword,
          expiresAt: newUser.expiresAt,
          isNew: true,
        };
      }
    }
  } else if (user.role === USER_ROLES.SUPER_ADMIN && payload.ownerId) {
    ownerId = payload.ownerId;
    if (parsedExpiresAt && payload.applyExpiryToOwner === true) {
      await User.findByIdAndUpdate(ownerId, { $set: { expiresAt: parsedExpiresAt } });
    }
  }

  const business = await Business.create({
    name,
    slug,
    category: payload.category || 'restaurant',
    description: payload.description || '',
    tagline: payload.tagline || '',
    logoUrl: payload.logoUrl || '',
    phone: payload.phone || '',
    whatsapp: payload.whatsapp || '',
    email: payload.email || '',
    website: payload.website || '',
    address: payload.address || {},
    locationCoords: payload.locationCoords || {},
    openingHours: payload.openingHours?.length ? payload.openingHours : DEFAULT_HOURS,
    socialLinks: payload.socialLinks || {},
    googleReviewUrl: payload.googleReviewUrl || '',
    qrRedirectMode: payload.qrRedirectMode || 'smart_review',
    customRedirectUrl: payload.customRedirectUrl || '',
    qrPermanentId: payload.qrPermanentId || undefined,
    reviewKeywords: payload.reviewKeywords || [],
    reviewSettings: payload.reviewSettings || DEFAULT_REVIEW_SETTINGS,
    expiresAt: parsedExpiresAt,
    ownerId,
  });

  const [defaultPlan, profile] = await Promise.all([
    Plan.findOneAndUpdate(
      { code: 'starter' },
      {
        $setOnInsert: {
          name: 'Starter Plan',
          code: 'starter',
          priceMonthly: 249,
          description: 'Ideal for local businesses getting started with QR stands and smart reviews.',
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ),
    Profile.create({
      businessId: business._id,
      theme: payload.theme || 'editorial_clean',
      branding: {
        accentColor: payload.branding?.accentColor || '#0F172A',
        logoUrl: payload.branding?.logoUrl || payload.logoUrl || '',
        coverImageUrl: payload.branding?.coverImageUrl || '',
        typographyPreset: payload.branding?.typographyPreset || 'inter',
      },
      customDesign: payload.customDesign || undefined,
      sectionsConfig: {
        hero: {
          enabled: true,
          title: business.name,
          subtitle: business.tagline || business.description || 'Welcome to our space.',
          ctaText: 'Share Your Experience',
        },
        about: {
          enabled: true,
          title: 'Our Story',
          content:
            business.description ||
            `Welcome to ${business.name}. We take pride in delivering exceptional experiences with dedicated service and care.`,
          highlights: [
            'Locally Owned & Operated',
            'Dedicated Customer Experience',
            'Verified Quality',
          ],
        },
        services: { enabled: false, title: 'Services & Offerings', items: [] },
        productsMenu: { enabled: true, title: 'Featured Specialties', items: [] },
        gallery: { enabled: true, title: 'Atmosphere & Moments', images: [] },
        quickActions: {
          enabled: true,
          showWhatsapp: Boolean(business.whatsapp),
          showCall: Boolean(business.phone),
          showDirections: Boolean(business.address?.fullAddress || business.address?.street),
          showInstagram: Boolean(business.socialLinks?.instagram),
          showWebsite: Boolean(business.website),
        },
        locationHours: { enabled: true, title: 'Location & Visiting Hours' },
        reviewAssistant: {
          enabled: true,
          title: 'Share Your Genuine Experience',
          subtitle: 'Tell others what you enjoyed during your visit.',
          buttonText: 'Leave a Review',
          promptGuidance:
            'Mention your favorite dish, service received, or what stood out to you.',
        },
      },
      seo: {
        metaTitle: `${business.name} | Official Business Profile & Reviews`,
        metaDescription:
          business.tagline ||
          business.description ||
          `Visit ${business.name} and share your genuine review.`,
      },
    }),
    User.findByIdAndUpdate(ownerId, { $addToSet: { businesses: business._id } }),
  ]);

  Subscription.create({
    businessId: business._id,
    planId: defaultPlan._id,
    status: 'active',
    currentPeriodStart: new Date(),
    currentPeriodEnd: parsedExpiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  }).catch(() => {});

  AuditLog.create({
    userId: user._id,
    businessId: business._id,
    action: 'BUSINESS_CREATED',
    resourceType: 'Business',
    resourceId: String(business._id),
    details: { name: business.name, slug: business.slug },
    ipAddress,
  }).catch(() => {});

  return { business, profile, ownerAccount };
}

export async function updateBusiness(user, businessId, payload, { ipAddress = '' } = {}) {
  if (!mongoose.Types.ObjectId.isValid(businessId)) throw badRequest('Invalid business id.');

  const business = await Business.findById(businessId);
  if (!business) throw notFound('Business not found.');

  const isOwner = Boolean(
    (business.ownerId && String(business.ownerId) === String(user._id)) ||
      (Array.isArray(user.businesses) &&
        user.businesses.some((id) => String(id) === String(business._id)))
  );
  if (user.role !== USER_ROLES.SUPER_ADMIN && !isOwner) {
    throw forbidden('Unauthorized to modify this business.');
  }

  const updates = { ...payload };
  if (payload.expiresAt !== undefined) {
    updates.expiresAt = parseOptionalExpiry(payload.expiresAt);
  }
  const updateOps = { $set: updates };

  // A renamed slug must keep the old one so printed QR codes keep resolving.
  if (updates.slug && updates.slug !== business.slug) {
    const cleanSlug = slugify(updates.slug);
    const collision = await Business.findOne({ slug: cleanSlug, _id: { $ne: business._id } });
    if (collision) throw new ApiError('This slug is already taken. Please choose another.', 409);

    updates.slug = cleanSlug;
    updateOps.$set = updates;
    updateOps.$addToSet = { previousSlugs: business.slug };
  }

  const updated = await Business.findByIdAndUpdate(businessId, updateOps, {
    new: true,
    runValidators: true,
  });

  if (payload.expiresAt !== undefined && updates.expiresAt) {
    Subscription.updateMany(
      { businessId },
      { $set: { currentPeriodEnd: updates.expiresAt } }
    ).catch(() => {});
  }

  AuditLog.create({
    userId: user._id,
    businessId: business._id,
    action: 'BUSINESS_UPDATED',
    resourceType: 'Business',
    resourceId: String(business._id),
    details: { updatedFields: Object.keys(payload) },
    ipAddress,
  }).catch(() => {});

  return updated;
}

export async function deleteBusiness(user, businessId, { ipAddress = '' } = {}) {
  if (!mongoose.Types.ObjectId.isValid(businessId)) throw badRequest('Invalid business id.');

  const business = await Business.findById(businessId);
  if (!business) throw notFound('Business not found.');

  if (user.role !== USER_ROLES.SUPER_ADMIN && String(business.ownerId) !== String(user._id)) {
    throw forbidden('Unauthorized to delete this business.');
  }

  await Promise.all([
    Business.findByIdAndDelete(businessId),
    Profile.deleteMany({ businessId }),
    Subscription.deleteMany({ businessId }),
    ReviewDraft.deleteMany({ businessId }),
    AnalyticsEvent.deleteMany({ businessId }),
    User.updateMany({ businesses: business._id }, { $pull: { businesses: business._id } }),
  ]);

  AuditLog.create({
    userId: user._id,
    businessId: business._id,
    action: 'BUSINESS_DELETED',
    resourceType: 'Business',
    resourceId: String(business._id),
    details: { name: business.name, slug: business.slug },
    ipAddress,
  }).catch(() => {});

  return { name: business.name };
}
