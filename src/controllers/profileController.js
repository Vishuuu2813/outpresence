import mongoose from 'mongoose';
import { Business } from '@/models/Business.js';
import { Profile } from '@/models/Profile.js';
import { AnalyticsService } from '@/services/analyticsService.js';
import { AuditLog } from '@/models/AuditLog.js';
import { resolvePublicOrigin } from '@/lib/env.js';

export async function getPublicProfile(req, res, next) {
  try {
    // Allow CDN/browser to cache public profile for 30 seconds â€” dramatically speeds up
    // repeated QR scans of the same business without impacting data freshness.
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.setHeader('Vary', 'Accept-Encoding');

    const { slug } = req.params;
    const { src, fp } = req.query; // src: 'qr' | 'nfc' | 'direct', fp: visitor fingerprint

    const cleanSlug = slug.toLowerCase().trim();
    const isObjectId = mongoose.Types.ObjectId.isValid(cleanSlug);

    // 1. Search by Permanent QR ID, primary slug, previous historical slugs, or _id
    let business = await Business.findOne({
      $or: [
        { qrPermanentId: cleanSlug },
        { slug: cleanSlug },
        { previousSlugs: cleanSlug },
        ...(isObjectId ? [{ _id: cleanSlug }] : []),
      ],
      isActive: true,
    })
      .select('name slug qrPermanentId qrRedirectMode customRedirectUrl previousSlugs category description tagline phone whatsapp email website address locationCoords openingHours socialLinks googleReviewUrl')
      .lean();

    // 2. Resilient fallback for partial slug or renamed variations (e.g. surabhi-dental-hospital vs surabhi-dental-hospi)
    if (!business) {
      const prefix = cleanSlug.split('-').slice(0, 2).join('-');
      if (prefix && prefix.length >= 4) {
        business = await Business.findOne({
          $or: [
            { qrPermanentId: { $regex: new RegExp(`^${prefix}`, 'i') } },
            { slug: { $regex: new RegExp(`^${prefix}`, 'i') } },
            { previousSlugs: { $regex: new RegExp(`^${prefix}`, 'i') } },
          ],
          isActive: true,
        })
          .select('name slug qrPermanentId qrRedirectMode customRedirectUrl previousSlugs category description tagline phone whatsapp email website address locationCoords openingHours socialLinks googleReviewUrl')
          .lean();
      }
    }

    // 3. Check Bulk Physical QR & NFC Asset registry
    if (!business) {
      const { QrCodeAsset } = await import('../models/QrCodeAsset.js');
      const qrAsset = await QrCodeAsset.findOne({ code: cleanSlug }).lean();

      if (qrAsset) {
        QrCodeAsset.updateOne(
          { _id: qrAsset._id },
          { $inc: { scanCount: 1 }, $set: { lastScannedAt: new Date() } }
        ).catch(() => {});

        if (qrAsset.businessId) {
          business = await Business.findOne({ _id: qrAsset.businessId, isActive: true })
            .select('name slug qrPermanentId qrRedirectMode customRedirectUrl previousSlugs category description tagline phone whatsapp email website address locationCoords openingHours socialLinks googleReviewUrl')
            .lean();
        } else {
          // Unassigned NFC card / QR stand scanned
          return res.status(200).json({
            success: true,
            data: {
              isUnassignedAsset: true,
              assetCode: qrAsset.code,
              batchName: qrAsset.batchName || 'NFC Smart Card',
              cardType: qrAsset.cardType || 'nfc_card',
              message: 'This physical NFC card or QR stand is ready for activation and not yet assigned to any business.',
            },
          });
        }
      }
    }

    if (!business) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business profile not found or inactive.' },
      });
    }

    let profile = await Profile.findOne({ businessId: business._id }).lean();

    if (!profile) {
      try {
        const created = await Profile.create({
          businessId: business._id,
          isPublished: true,
        });
        profile = created.toObject ? created.toObject() : created;
      } catch (_) {
        profile = { businessId: business._id, isPublished: true };
      }
    }

    // Determine visitor device type
    const userAgent = req.headers['user-agent'] || '';
    const isMobile = /mobile|iphone|android|ipod|ipad|blackberry/i.test(userAgent);
    const deviceType = isMobile ? 'mobile' : 'desktop';

    // Record visit telemetry asynchronously without blocking response
    const eventType = src === 'qr' ? 'qr_visit' : 'profile_view';
    try {
      const eventPromise = AnalyticsService.recordEvent({
        businessId: business._id,
        eventType,
        source: src === 'qr' ? 'qr' : src === 'nfc' ? 'nfc' : 'direct',
        deviceType,
        visitorFingerprint: fp || '',
        metadata: { referrer: req.headers.referer || '' },
      });
      if (eventPromise && typeof eventPromise.catch === 'function') {
        eventPromise.catch(() => {});
      }
    } catch (_) {}

    res.json({
      success: true,
      data: {
        business,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getProfileByBusinessId(req, res, next) {
  try {
    const { businessId } = req.params;

    const profile = await Profile.findOne({ businessId }).lean();
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { message: 'Profile not found for this business.' },
      });
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { businessId } = req.params;

    // Filter incoming updates to prevent overriding businessId
    const updates = { ...req.body };
    delete updates.businessId;

    const profile = await Profile.findOneAndUpdate(
      { businessId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { message: 'Profile not found.' },
      });
    }

    await AuditLog.create({
      userId: req.user._id,
      businessId,
      action: 'PROFILE_UPDATED',
      resourceType: 'Profile',
      resourceId: profile._id.toString(),
      details: { updatedFields: Object.keys(updates) },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handles /p/:slug on the server:
 * If accessed by social crawlers (WhatsApp, Facebook, Twitter, Slack, Telegram, Discord, Googlebot),
 * renders rich OpenGraph, Twitter Cards, and Schema.org LocalBusiness metadata.
 * If accessed by standard browsers, seamlessly redirects to the client profile page.
 */
export async function renderSocialPreviewOrRedirect(req, res, next) {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const slug = (req.params.slug || '').trim();
    const cleanSlug = slug.toLowerCase();
    const isObjectId = mongoose.Types.ObjectId.isValid(cleanSlug);

    let business = await Business.findOne({
      $or: [
        { qrPermanentId: cleanSlug },
        { slug: cleanSlug },
        { previousSlugs: cleanSlug },
        ...(isObjectId ? [{ _id: cleanSlug }] : []),
      ],
      isActive: true,
    }).lean();

    let isUnassigned = false;
    if (!business) {
      const { QrCodeAsset } = await import('../models/QrCodeAsset.js');
      const qrAsset = await QrCodeAsset.findOne({ code: cleanSlug }).lean();
      if (qrAsset) {
        QrCodeAsset.updateOne(
          { _id: qrAsset._id },
          { $inc: { scanCount: 1 }, $set: { lastScannedAt: new Date() } }
        ).catch(() => {});

        if (qrAsset.businessId) {
          business = await Business.findOne({ _id: qrAsset.businessId, isActive: true }).lean();
        } else {
          isUnassigned = true;
        }
      }
    }

    const queryPart = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
    const baseUrl = resolvePublicOrigin(req);

    if (!business) {
      return res.redirect(302, `${baseUrl}/p/${slug}${queryPart}`);
    }

    const userAgent = req.headers['user-agent'] || '';
    const isBot = /bot|crawler|spider|crawling|facebookexternalhit|whatsapp|twitterbot|slackbot|telegrambot|linkedinbot|discordbot|googlebot|bingbot/i.test(userAgent);

    const redirectMode = business.qrRedirectMode || 'smart_review';
    const isMobile = /mobile|iphone|android|ipod|ipad/i.test(userAgent);
    const src = req.query.src || 'qr';

    // Track visit telemetry asynchronously
    AnalyticsService.recordEvent({
      businessId: business._id,
      eventType: 'qr_visit',
      source: src === 'nfc' ? 'nfc' : 'qr',
      deviceType: isMobile ? 'mobile' : 'desktop',
      visitorFingerprint: req.query.fp || '',
    }).catch(() => {});

    // For human users scanning or clicking, redirect immediately with 0 delay (HTTP 302):
    if (!isBot) {
      // 1. Direct Google Review
      if ((redirectMode === 'direct_google' || req.query.direct === 'true') && business.googleReviewUrl) {
        return res.redirect(302, business.googleReviewUrl);
      }

      // 2. Direct WhatsApp Chat
      if (redirectMode === 'whatsapp' && business.whatsapp) {
        const cleanPhone = business.whatsapp.replace(/[^0-9]/g, '');
        const phoneWithCode = cleanPhone.startsWith('91') || cleanPhone.length > 10 ? cleanPhone : `91${cleanPhone}`;
        const waUrl = `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(`Hello ${business.name}, I scanned your QR standee!`)}`;
        return res.redirect(302, waUrl);
      }

      // 3. Direct Website
      if (redirectMode === 'website' && business.website) {
        const webUrl = business.website.startsWith('http') ? business.website : `https://${business.website}`;
        return res.redirect(302, webUrl);
      }

      // 4. Custom Forwarding URL
      if (redirectMode === 'custom' && business.customRedirectUrl) {
        const customUrl = business.customRedirectUrl.startsWith('http') ? business.customRedirectUrl : `https://${business.customRedirectUrl}`;
        return res.redirect(302, customUrl);
      }

      // 5. Smart Review Funnel: Open the latest assigned business slug on the client
      const targetSlug = business.slug || slug;
      return res.redirect(302, `${baseUrl}/p/${targetSlug}${queryPart}`);
    }

    // Crawlers & Social Bots: Render OpenGraph & Twitter Cards
    const profile = await Profile.findOne({ businessId: business._id, isPublished: true }).lean();
    const destinationUrl = `${baseUrl}/p/${business.slug || slug}${queryPart}`;

    const rawTitle = (
      profile?.seo?.metaTitle || `${business.name} - Reviews & Location - OutPresence`
    ).replace(/\s*[—–]\s*/g, ' - ');
    const locationStr = business.address?.city ? ` in ${business.address.city}` : '';
    const rawDescription = profile?.seo?.metaDescription ||
      business.description?.substring(0, 160) ||
      business.tagline ||
      `Visit ${business.name}${locationStr}. Read verified customer reviews and share your feedback.`;

    const rawImage = profile?.seo?.ogImageUrl || profile?.branding?.coverImageUrl || business.logoUrl || `${baseUrl}/icons/og-logo.png`;
    const escapedTitle = rawTitle.replace(/"/g, '&quot;');
    const escapedDesc = rawDescription.replace(/"/g, '&quot;');
    const safeBizName = business.name.replace(/"/g, '\\"');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapedTitle}</title>
  <meta name="description" content="${escapedDesc}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${destinationUrl}">
  <meta property="og:type" content="business.business">
  <meta property="og:title" content="${escapedTitle}">
  <meta property="og:description" content="${escapedDesc}">
  <meta property="og:image" content="${rawImage}">
  <meta property="og:url" content="${destinationUrl}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapedTitle}">
  <meta name="twitter:description" content="${escapedDesc}">
  <meta name="twitter:image" content="${rawImage}">
</head>
<body>
  <h1>${business.name}</h1>
  <p>${escapedDesc}</p>
  <p><a href="${destinationUrl}">Continue to Profile</a></p>
</body>
</html>`;
    return res.status(200).type('text/html').send(html);
  } catch (error) {
    return res.redirect(302, `${resolvePublicOrigin(req)}/p/${req.params.slug}`);
  }
}

/**
 * Public On-the-Fly Pairing:
 * When an unassigned physical QR stand or NFC card is scanned,
 * the owner/admin enters the Business ID or Slug on mobile to pair it immediately.
 */
export async function pairAsset(req, res, next) {
  try {
    const { assetCode, businessIdentifier, notes } = req.body;

    if (!assetCode || !assetCode.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Asset QR Code is required.' },
      });
    }

    if (!businessIdentifier || !businessIdentifier.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Business ID, Slug, or Code is required.' },
      });
    }

    const cleanCode = assetCode.trim().toLowerCase();
    const cleanId = businessIdentifier.trim();
    const upperId = cleanId.toUpperCase();
    const lowerId = cleanId.toLowerCase();
    const isObjectId = mongoose.Types.ObjectId.isValid(cleanId);

    // Find business by businessCode (e.g. BIZ-1234), slug, _id, or exact name
    const business = await Business.findOne({
      $or: [
        { businessCode: upperId },
        { slug: lowerId },
        { previousSlugs: lowerId },
        ...(isObjectId ? [{ _id: cleanId }] : []),
        { name: new RegExp(`^${cleanId}$`, 'i') },
      ],
      isActive: true,
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        error: {
          message: `No active business found matching "${businessIdentifier}". Please check your Business ID.`,
        },
      });
    }

    const { QrCodeAsset } = await import('../models/QrCodeAsset.js');
    let asset = await QrCodeAsset.findOne({ code: cleanCode });

    if (!asset) {
      asset = new QrCodeAsset({
        code: cleanCode,
        batchName: 'Scan Activated Asset',
        groupName: 'Scan Activated Asset',
        status: 'assigned',
        businessId: business._id,
        assignedAt: new Date(),
        notes: (notes || 'Paired on-the-fly via scan activation').trim(),
      });
    } else {
      asset.businessId = business._id;
      asset.status = 'assigned';
      asset.assignedAt = new Date();
      if (notes) asset.notes = notes.trim();
    }

    await asset.save();

    // Link business permanent QR ID
    business.qrPermanentId = cleanCode;
    await business.save();

    await AuditLog.create({
      action: 'QR_PAIRED_ON_SCAN',
      resourceType: 'Business',
      resourceId: business._id.toString(),
      details: {
        code: cleanCode,
        businessId: business._id,
        businessName: business.name,
        businessCode: business.businessCode,
      },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: `Successfully paired physical stand with ${business.name}!`,
      data: {
        business: {
          _id: business._id,
          name: business.name,
          slug: business.slug,
          businessCode: business.businessCode,
        },
        assetCode: cleanCode,
        redirectUrl: `/p/${business.slug}`,
      },
    });
  } catch (error) {
    next(error);
  }
}
