import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { Business } from '@/models/Business.js';
import { User } from '@/models/User.js';
import { ReviewDraft } from '@/models/ReviewDraft.js';
import { AnalyticsEvent } from '@/models/AnalyticsEvent.js';
import { AuditLog } from '@/models/AuditLog.js';
import { Subscription } from '@/models/Subscription.js';
import { SystemSetting } from '@/models/SystemSetting.js';
import { Profile } from '@/models/Profile.js';
import { ENV, resolvePublicOrigin } from '@/lib/env.js';
import { bakeStandArtwork } from '@/lib/utils/cardCompositor.js';
import { scrapeGoogleProfile } from '@/lib/utils/googleProfileScraper.js';
import { getAiConfig, maskKey, parseKeys, sanitizeApiKey, invalidateAiConfigCache } from '@/services/aiProviderService.js';

export async function getSystemOverview(req, res, next) {
  try {
    const [
      totalBusinesses,
      totalUsers,
      totalReviewsDrafted,
      totalGoogleClicks,
      totalQrScans,
      activeSubscriptions,
      recentBusinesses,
    ] = await Promise.all([
      Business.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      ReviewDraft.countDocuments(),
      AnalyticsEvent.countDocuments({ eventType: 'google_review_link_click' }),
      AnalyticsEvent.countDocuments({ eventType: 'qr_visit' }),
      Subscription.countDocuments({ status: 'active' }),
      Business.find()
        .select('name slug category qrPermanentId logoUrl isActive ownerId createdAt')
        .populate('ownerId', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    res.json({
      success: true,
      data: {
        metrics: {
          totalBusinesses,
          totalUsers,
          totalReviewsDrafted,
          totalGoogleClicks,
          totalQrScans,
          activeSubscriptions,
        },
        recentBusinesses,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '30', 10);

    const [logs, total] = await Promise.all([
      AuditLog.find()
        .select('action resourceType resourceId details ipAddress createdAt userId businessId')
        .populate('userId', 'name email role')
        .populate('businessId', 'name slug')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    const [users, allBusinesses] = await Promise.all([
      User.find()
        .select('-password')
        .populate('businesses', 'name slug category phone whatsapp qrPermanentId businessCode isActive expiresAt address googleReviewUrl createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      Business.find()
        .select('name slug category phone whatsapp qrPermanentId businessCode isActive expiresAt ownerId address googleReviewUrl createdAt')
        .lean(),
    ]);

    const bizByOwner = new Map();
    for (const biz of allBusinesses) {
      if (!biz.ownerId) continue;
      const key = String(biz.ownerId);
      if (!bizByOwner.has(key)) bizByOwner.set(key, []);
      bizByOwner.get(key).push(biz);
    }

    const enriched = users.map((u) => {
      const mergedMap = new Map();
      for (const b of u.businesses || []) mergedMap.set(String(b._id), b);
      for (const b of bizByOwner.get(String(u._id)) || []) mergedMap.set(String(b._id), b);
      return {
        ...u,
        businesses: Array.from(mergedMap.values()),
      };
    });

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAiSettings(req, res, next) {
  try {
    const config = await getAiConfig();
    const maskKeysArray = (keys = []) => keys.map(maskKey);
    const imageOrder = config.imageProviderPriority || ['gemini', 'openai', 'zlm', 'grok'];
    const effectiveImagePrimary =
      imageOrder.find((p) => config.providers?.[p]?.enabledForImages && config.providers?.[p]?.apiKeys?.length > 0) ||
      imageOrder.find((p) => config.providers?.[p]?.enabledForImages) ||
      config.imagePrimaryProvider ||
      'openai';

    res.json({
      success: true,
      data: {
        reviewPrimaryProvider: config.reviewPrimaryProvider || 'zlm',
        imagePrimaryProvider: effectiveImagePrimary,
        reviewProviderPriority: config.reviewProviderPriority || ['zlm', 'openai', 'gemini', 'grok'],
        imageProviderPriority: imageOrder,
        imageModel: config.imageModel || 'imagen-3.0-generate-002',
        defaultAspectRatio: config.defaultAspectRatio || '2:3',
        providers: {
          zlm: {
            name: 'ZLM (GLM / Zhipu / OpenAI-Compatible)',
            enabledForReviews: config.providers.zlm.enabledForReviews,
            enabledForImages: config.providers.zlm.enabledForImages,
            apiKeysMasked: maskKeysArray(config.providers.zlm.apiKeys),
            apiKeysText: maskKeysArray(config.providers.zlm.apiKeys).join('\n'),
            keysCount: config.providers.zlm.apiKeys.length,
            baseUrl: config.providers.zlm.baseUrl,
            model: config.providers.zlm.model,
          },
          openai: {
            name: 'OpenAI (ChatGPT)',
            enabledForReviews: config.providers.openai.enabledForReviews,
            enabledForImages: config.providers.openai.enabledForImages,
            apiKeysMasked: maskKeysArray(config.providers.openai.apiKeys),
            apiKeysText: maskKeysArray(config.providers.openai.apiKeys).join('\n'),
            keysCount: config.providers.openai.apiKeys.length,
            baseUrl: config.providers.openai.baseUrl,
            model: config.providers.openai.model,
            imageModel: config.providers.openai.imageModel,
          },
          gemini: {
            name: 'Google Gemini',
            enabledForReviews: config.providers.gemini.enabledForReviews,
            enabledForImages: config.providers.gemini.enabledForImages,
            apiKeysMasked: maskKeysArray(config.providers.gemini.apiKeys),
            apiKeysText: maskKeysArray(config.providers.gemini.apiKeys).join('\n'),
            keysCount: config.providers.gemini.apiKeys.length,
            model: config.providers.gemini.model,
            imageModel: config.providers.gemini.imageModel,
          },
          grok: {
            name: 'xAI Grok',
            enabledForReviews: config.providers.grok.enabledForReviews,
            enabledForImages: config.providers.grok.enabledForImages,
            apiKeysMasked: maskKeysArray(config.providers.grok.apiKeys),
            apiKeysText: maskKeysArray(config.providers.grok.apiKeys).join('\n'),
            keysCount: config.providers.grok.apiKeys.length,
            baseUrl: config.providers.grok.baseUrl,
            model: config.providers.grok.model,
          },
        },
        // Legacy compatibility
        activeProvider: effectiveImagePrimary,
        geminiApiKeyMasked: maskKey(config.providers.gemini.apiKeys[0]),
        openaiApiKeyMasked: maskKey(config.providers.openai.apiKeys[0]),
        grokApiKeyMasked: maskKey(config.providers.grok.apiKeys[0]),
        hasGeminiKey: config.providers.gemini.apiKeys.length > 0,
        hasOpenAiKey: config.providers.openai.apiKeys.length > 0,
        hasGrokKey: config.providers.grok.apiKeys.length > 0,
        hasZlmKey: config.providers.zlm.apiKeys.length > 0,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAiSettings(req, res, next) {
  try {
    let setting = await SystemSetting.findOne({ key: 'ai_providers' });
    if (!setting) {
      setting = new SystemSetting({ key: 'ai_providers', value: {} });
    }

    const currentVal = setting.value || {};
    const body = req.body || {};

    if (Array.isArray(body.reviewProviderPriority) && body.reviewProviderPriority.length > 0) {
      currentVal.reviewProviderPriority = [...new Set([...body.reviewProviderPriority, 'zlm', 'openai', 'gemini', 'grok'])];
      currentVal.reviewPrimaryProvider = currentVal.reviewProviderPriority[0];
    } else if (body.reviewPrimaryProvider) {
      currentVal.reviewPrimaryProvider = body.reviewPrimaryProvider;
    }

    if (Array.isArray(body.imageProviderPriority) && body.imageProviderPriority.length > 0) {
      currentVal.imageProviderPriority = [...new Set([...body.imageProviderPriority, 'gemini', 'openai', 'zlm', 'grok'])];
      currentVal.imagePrimaryProvider = currentVal.imageProviderPriority[0];
    } else if (body.imagePrimaryProvider) {
      currentVal.imagePrimaryProvider = body.imagePrimaryProvider;
    }

    if (body.activeProvider) currentVal.activeProvider = body.activeProvider;
    if (body.imageModel) currentVal.imageModel = body.imageModel;
    if (body.defaultAspectRatio) currentVal.defaultAspectRatio = body.defaultAspectRatio;

    if (!currentVal.providers) currentVal.providers = {};

    const providerKeys = ['zlm', 'openai', 'gemini', 'grok'];
    for (const p of providerKeys) {
      if (!currentVal.providers[p]) currentVal.providers[p] = {};
      const incoming = body.providers?.[p] || {};

      if (incoming.enabledForReviews !== undefined) {
        currentVal.providers[p].enabledForReviews = Boolean(incoming.enabledForReviews);
      }
      if (incoming.enabledForImages !== undefined) {
        currentVal.providers[p].enabledForImages = Boolean(incoming.enabledForImages);
      }
      if (incoming.baseUrl !== undefined) {
        currentVal.providers[p].baseUrl = incoming.baseUrl.trim();
      }
      if (incoming.model !== undefined) {
        currentVal.providers[p].model = incoming.model.trim();
      }
      if (incoming.imageModel !== undefined) {
        currentVal.providers[p].imageModel = incoming.imageModel.trim();
      }

      // Handle updating API keys (support array or comma/newline text, preserving existing if masked)
      if (incoming.apiKeys !== undefined || incoming.apiKeysText !== undefined) {
        const rawList = parseKeys(incoming.apiKeys !== undefined ? incoming.apiKeys : incoming.apiKeysText);
        const existingKeys = currentVal.providers[p].apiKeys || [];
        const mergedKeys = [];

        for (let i = 0; i < rawList.length; i++) {
          const item = rawList[i];
          if (item.includes('••••')) {
            if (existingKeys[i]) mergedKeys.push(existingKeys[i]);
          } else if (item.length > 5) {
            mergedKeys.push(item);
          }
        }
        currentVal.providers[p].apiKeys = mergedKeys;
      }
    }

    // Legacy direct fields compatibility
    if (body.geminiApiKey !== undefined && !body.geminiApiKey.includes('••••')) {
      const k = sanitizeApiKey(body.geminiApiKey);
      if (k) {
        currentVal.geminiApiKey = k;
        if (!currentVal.providers.gemini.apiKeys) currentVal.providers.gemini.apiKeys = [];
        if (!currentVal.providers.gemini.apiKeys.includes(k)) currentVal.providers.gemini.apiKeys.unshift(k);
      }
    }
    if (body.openaiApiKey !== undefined && !body.openaiApiKey.includes('••••')) {
      const k = sanitizeApiKey(body.openaiApiKey);
      if (k) {
        currentVal.openaiApiKey = k;
        if (!currentVal.providers.openai.apiKeys) currentVal.providers.openai.apiKeys = [];
        if (!currentVal.providers.openai.apiKeys.includes(k)) currentVal.providers.openai.apiKeys.unshift(k);
      }
    }
    if (body.grokApiKey !== undefined && !body.grokApiKey.includes('••••')) {
      const k = sanitizeApiKey(body.grokApiKey);
      if (k) {
        currentVal.grokApiKey = k;
        if (!currentVal.providers.grok.apiKeys) currentVal.providers.grok.apiKeys = [];
        if (!currentVal.providers.grok.apiKeys.includes(k)) currentVal.providers.grok.apiKeys.unshift(k);
      }
    }

    setting.value = currentVal;
    setting.markModified('value');
    await setting.save();

    // Invalidate in-memory AI config cache so next review request picks up new settings
    invalidateAiConfigCache();

    return getAiSettings(req, res, next);
  } catch (error) {
    next(error);
  }
}

export async function generateBusinessAiPrompt(req, res, next) {
  try {
    const { businessId, format = '4x6_acrylic_stand' } = req.body;
    const business = await Business.findById(businessId).lean();
    if (!business) {
      return res.status(404).json({ success: false, error: { message: 'Business not found' } });
    }

    const profile = await Profile.findOne({ businessId }).lean();
    const hasCoverImage = Boolean(profile?.branding?.coverImageUrl);
    const hasLogo = Boolean(profile?.branding?.logoUrl || business.logoUrl);

    const cat = (business.category || '').toLowerCase();
    let visualTheme = '';
    let focalSubject = '';
    let moodLighting = '';
    let colorPalette = '';

    if (cat.includes('food') || cat.includes('restaurant') || cat.includes('cafe')) {
      visualTheme = 'Artisan organic culinary display, farm-to-table gourmet dining';
      focalSubject = hasCoverImage
        ? `the client's signature dishes and culinary presentation for ${business.name}`
        : 'a vibrant fresh artisan salad bowl with colorful heirloom ingredients, microgreens, and delicate edible flowers, presented on a natural slate board';
      moodLighting = 'bright soft diffused daylight, morning cafe ambiance';
      colorPalette = 'deep emerald green (#15803D), crisp white, warm wood';
    } else if (cat.includes('real') || cat.includes('estate') || cat.includes('property') || cat.includes('jameen')) {
      visualTheme = 'High-end architectural luxury showcase, contemporary residential development';
      focalSubject = hasCoverImage
        ? `the premier luxury architectural development portfolio of ${business.name}`
        : 'a stunning modern architectural villa with expansive glass facades, infinity pool, manicured minimalist landscape';
      moodLighting = 'golden hour twilight lighting with warm interior glow and clear sky';
      colorPalette = 'slate navy (#0F172A), warm champagne gold, limestone white';
    } else if (cat.includes('dental') || cat.includes('clinic') || cat.includes('health') || cat.includes('doctor')) {
      visualTheme = 'High-tech pristine wellness sanctuary, state-of-the-art medical clinic';
      focalSubject = hasCoverImage
        ? `the advanced modern clinic facilities and gentle patient care of ${business.name}`
        : 'an ultra-clean contemporary clinic aesthetic, minimalist aesthetic consultation lounge with calm soothing natural plants';
      moodLighting = 'clean balanced medical studio lighting, soft gentle radiance';
      colorPalette = 'clinical teal (#0F766E), pure hygienic white, soothing aqua';
    } else if (cat.includes('salon') || cat.includes('spa') || cat.includes('beauty')) {
      visualTheme = 'Luxury boutique beauty lounge, high-fashion salon aesthetic';
      focalSubject = hasCoverImage
        ? `the signature boutique styling and luxury salon atmosphere of ${business.name}`
        : 'chic modern grooming mirrors with warm perimeter glow, luxury aesthetic beauty bottles, elegant plush velvet armchairs';
      moodLighting = 'editorial vanity glow, soft warm ambient spotlights';
      colorPalette = 'deep rose gold (#831843), muted champagne, warm ivory';
    } else if (cat.includes('gym') || cat.includes('fitness')) {
      visualTheme = 'Premium elite athletic club, performance fitness studio';
      focalSubject = hasCoverImage
        ? `the elite training floor and athletic conditioning facility of ${business.name}`
        : 'sleek matte-black high-end gym equipment, dynamic clean modern training floor with polished concrete';
      moodLighting = 'dramatic rim lighting, high-energy contrast, motivational neon accents';
      colorPalette = 'crimson red (#B91C1C), matte obsidian black, titanium steel';
    } else {
      visualTheme = 'Prestigious commercial storefront, contemporary bespoke boutique';
      focalSubject = hasCoverImage
        ? `the premier commercial showcase and verified customer experience of ${business.name}`
        : `an inviting, stylish premium customer reception lounge for ${business.name}, representing superior quality and trust`;
      moodLighting = 'warm architectural lighting, sophisticated natural shadows';
      colorPalette = 'midnight slate (#0F172A), refined gold accents, pure marble white';
    }

    const logoMention = 'a completely BLANK and EMPTY white circular logo placeholder frame (clean round outline only, ABSOLUTELY NO symbols, NO fake logos, NO drawings, NO letters inside the circle — kept hollow and empty for digital logo overlay)';

    const isPvc = format === 'pvc_card' || format === 'cr80_card';

    const midjourneyPrompt = isPvc
      ? `Direct-to-print 2D graphic design print artwork, horizontal CR80 PVC Card (85.6 × 53.98 mm, landscape ratio) for "${business.name}" (${business.category}). MANDATORY DESIGN RULES: (1) Balanced edge-to-edge layout with ZERO empty dead white space, NO awkward blank margins, evenly distributing elements across the card. (2) Professional accurate vector icons: official Google 'G' emblem inside QR code, accurate location pin, telephone handset, clock dial, WhatsApp green pill, and Instagram gradient pill. Clean vector contact icons only, NO smartphones, NO hands, NO NFC symbols or signal waves. (3) Crisp white background, completely flat 2D print design, NOT a 3D mockup, NO wooden table, NO desk surface. (4) DUAL PLACEHOLDER RULE: Features ${logoMention}, bold modern typography with "${business.name}", official Google Reviews badge with 5 gold stars, centered square QR code with corner scanning brackets (completely blank white inside, NO pixels). BOTH the logo circle and QR box must remain completely empty blank spaces for digital overlay. CMYK 300 DPI print-ready --ar 16:9 --v 6.1 --style raw --q 2`
      : `Direct-to-print 2D graphic design print artwork, vertical 4×6 inch (101.6 × 152.4 mm, 2:3 aspect ratio) commercial table stand insert for "${business.name}" (${business.category}). MANDATORY DESIGN RULES: (1) Perfectly balanced full composition evenly filling the entire vertical card height with ZERO blank dead white space. No unoccupied gaps between sections. (2) Professional accurate vector icons only: official Google 'G' emblem inside center of QR code, accurate location pin, telephone handset icon, analog clock dial, WhatsApp green badge, Instagram gradient pill, and fresh green botanical leaf corners (#2E7D32). Clean vector contact icons only, NO smartphones, NO hands holding phones, NO NFC symbols or signal waves. (3) Pure white background, completely flat 2D front-facing print layout, NOT a 3D mockup, NO wooden table, NO counter, NO desk, NO acrylic stand reflections. (4) DUAL PLACEHOLDER RULE: Top header features ${logoMention}, bold uppercase business name, and cursive slogan. Mid-body contains contact details alongside a large prominent arch photograph of ${focalSubject}. Centerpiece highlights official Google Reviews branding with "REVIEW US ON Google", 5 golden stars, a large precision QR code with corner brackets (completely blank white inside, NO pixels, NO icons inside). BOTH the circular logo frame and the QR square MUST be completely empty blank placeholders for digital overlay. Bottom features an organic curved wave in ${colorPalette} with professional vector pills. Vector crispness, completely flat 2D presentation, 300 DPI print-ready --ar 2:3 --v 6.1 --style raw --q 2`;

    const dallePrompt = isPvc
      ? `Completely flat 2D graphic design print layout for a physical CR80 PVC Card (85.6 × 53.98 mm) for "${business.name}" (${business.category}). STRICT DESIGN RULES: (1) Zero empty dead white space; full balanced layout distributing all elements evenly. (2) Professional accurate vector icons: official Google 'G' inside QR code, accurate location pin, telephone handset, clock, WhatsApp, and Instagram. Clean vector icons only, NO smartphones, NO hands, NO NFC symbols or waves. (3) Pure white background, flat 2D vector style, NO 3D mockup, NO wooden table, NO desk, NO perspective angle. (4) DUAL PLACEHOLDER RULE: Includes ${logoMention}, bold uppercase typography, 5 gold stars, and high-contrast square QR placeholder with corner brackets (clean blank white inside). Both logo circle and QR square must be completely empty blank placeholders for digital overlay.`
      : `Completely flat 2D graphic design print layout for a 4×6 inch vertical commercial stand insert (101.6 × 152.4 mm) for "${business.name}" (${business.category}). STRICT DESIGN RULES: (1) Zero blank dead white space; full harmonious composition filling the entire vertical card height without awkward voids. (2) Professional accurate vector icons: official Google 'G' emblem inside QR code center, accurate location pin, telephone handset, clock dial, WhatsApp green pill, Instagram gradient pill, and natural green botanical leaf corners. Clean vector icons only, NO smartphones, NO hands holding phones, NO NFC symbols or waves. (3) Pure white background, flat 2D front view, NO 3D mockup, NO wooden table, NO desk, NO acrylic reflections. (4) DUAL PLACEHOLDER RULE: Displays ${logoMention}, bold typography, large arch photo of ${focalSubject}, official Google Reviews branding with 5 gold stars, large centered QR code square with corner brackets (completely clean empty white inside). BOTH the logo circle and QR box must remain completely empty blank spaces for digital overlay. Bottom curved wave in ${colorPalette}.`;

    const imagenPrompt = isPvc
      ? `Flat 2D print-ready CR80 PVC card design for "${business.name}". Strict rules: Zero empty dead white space, perfectly balanced edge-to-edge layout, blank circular logo placeholder frame (empty white interior, no drawings, for digital logo overlay), blank QR square placeholder with corner brackets, professional accurate vector icons (official Google G logo, authentic contact and social pills, NO smartphones, NO hands, NO NFC symbols), pure white background, ready for direct PVC printing, no 3D desk mockup, no wooden table, aspect ratio 16:9.`
      : `Flat 2D print-ready 4×6 vertical stand insert design for "${business.name}". Strict rules: Zero blank dead white space, harmonious full-height vertical distribution, blank circular logo placeholder frame (empty white circle inside, no fake logos, for digital logo overlay), blank QR square placeholder with corner brackets, professional accurate vector icons (official Google G emblem in QR code center, accurate location and phone handset icons, green botanical corner leaves, NO smartphones, NO hands holding phones, NO NFC symbols), large arch photo of ${focalSubject}, pure white background, ready for direct print, no 3D table mockup, aspect ratio 2:3.`;

    const negativePrompt = 'smartphone, mobile phone, cell phone, hand holding phone, phone screen, tapping phone, hand tapping, nfc, nfc waves, contactless waves, radio waves, signal arcs, tap icon, phone graphic, hand illustration, fake logo, distorted logo, text inside logo circle, drawings inside logo circle, filled logo placeholder, QR pixels inside QR placeholder, large empty white space, blank dead space, awkward vertical gap, excessive white space, calendar icon, 3D mockup, table, desk, countertop, wooden table, angled perspective, blurry, oversaturated, deformed, watermark, low quality, warped acrylic, unreadable QR code, artifacts, shadows on desk, room background';

    res.json({
      success: true,
      data: {
        businessName: business.name,
        category: business.category,
        format: isPvc ? 'CR80 PVC Card (85.6 × 53.98 mm)' : '4 × 6 Inch Stand (101.6 × 152.4 mm)',
        analysis: {
          visualTheme,
          focalSubject,
          moodLighting,
          colorPalette,
        },
        prompts: {
          midjourney: midjourneyPrompt,
          dalle: dallePrompt,
          imagen: imagenPrompt,
          negative: negativePrompt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function generateStandImage(req, res, next) {
  try {
    const { businessId, customPrompt, variationIndex = 0 } = req.body;
    const business = await Business.findById(businessId).lean();
    if (!business) {
      return res.status(404).json({ success: false, error: { message: 'Business not found' } });
    }

    const cat = (business.category || 'business').toLowerCase();

    // Category Variations Catalog (Curated 4K Photography, Quotes, Highlights & Colors)
    const VARIATIONS_MAP = {
      food: [
        {
          style: 'Artisan Gourmet Bowl',
          imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=85',
          quote: 'Good Food, Brighter Days â™¡',
          highlights: 'ORGANIC GREENS | CHEF CURATED | FARM FRESH',
          accentColor: '#15803D',
        },
        {
          style: 'Rustic Espresso & Cafe',
          imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=85',
          quote: 'Brewed With Love & Passion â™¡',
          highlights: 'ARTISANAL ROASTS | COZY AMBIANCE | 100% ARABICA',
          accentColor: '#B45309',
        },
        {
          style: 'Wood-Fired Gourmet Craft',
          imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=85',
          quote: 'Taste The Craft In Every Bite â™¡',
          highlights: 'AUTHENTIC RECIPES | WOOD FIRED | FIVE STAR TASTE',
          accentColor: '#991B1B',
        },
        {
          style: 'Fresh Superfood & Wellness',
          imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=85',
          quote: 'Nourish Your Body & Soul â™¡',
          highlights: 'CLEAN EATING | SUPERFOOD BLENDS | DAILY WELLNESS',
          accentColor: '#0D9488',
        },
        {
          style: 'Candlelit Luxury Dining',
          imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=85',
          quote: 'Unforgettable Dining Memories â™¡',
          highlights: 'CHEF SPECIALS | CANDLELIT VIBES | VERIFIED QUALITY',
          accentColor: '#0F172A',
        },
      ],
      real_estate: [
        {
          style: 'Ghar Jameen Master Table Stand (ChatGPT DALL-E 3)',
          imageUrl: '/stands/ghar_jameen_stand.jpg',
          quote: 'Live In Luxury â™¡',
          highlights: 'PRIME RESIDENCES | VERIFIED TITLES | LUXURY LIVING',
          accentColor: '#0F172A',
        },
        {
          style: 'Modern Sunset Villa',
          imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=85',
          quote: 'Dream Spaces, Better Living â™¡',
          highlights: 'VERIFIED SITES | LEGAL CLEAR | TRUSTED EXPERTS',
          accentColor: '#0F172A',
        },
        {
          style: 'Panoramic Luxury Penthouse',
          imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=85',
          quote: 'Elevate Your Lifestyle â™¡',
          highlights: 'PRIME LOCATIONS | HIGH ROI | RERA APPROVED',
          accentColor: '#1E3A8A',
        },
        {
          style: 'Marble & Warm Wood Interior',
          imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=85',
          quote: 'Where Luxury Meets Comfort â™¡',
          highlights: 'PREMIUM INTERIORS | SMART HOMES | ZERO COMPROMISE',
          accentColor: '#78350F',
        },
        {
          style: 'Botanical Architectural Estate',
          imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=85',
          quote: 'Building Legacies That Last â™¡',
          highlights: 'GATED COMMUNITIES | GREEN LIVING | MASTER PLANNED',
          accentColor: '#14532D',
        },
      ],
      salon: [
        {
          style: 'Chic Boutique Salon & Glow',
          imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=85',
          quote: 'Glow With Pure Confidence â™¡',
          highlights: 'MASTER STYLISTS | ORGANIC PRODUCTS | BESPOKE CARE',
          accentColor: '#831843',
        },
        {
          style: 'Serene Zen Spa Sanctuary',
          imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=85',
          quote: 'Relax, Recharge, Rejuvenate â™¡',
          highlights: 'HOLISTIC THERAPY | AROMATHERAPY | PEACEFUL LUXURY',
          accentColor: '#065F46',
        },
        {
          style: 'Modern Minimalist Hair Lounge',
          imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=85',
          quote: 'Your Style, Your Signature â™¡',
          highlights: 'TRENDSETTING CUTS | PREMIUM COLOR | VIP EXPERIENCE',
          accentColor: '#18181B',
        },
      ],
      clinic: [
        {
          style: 'Pristine Modern Dental Lounge',
          imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=85',
          quote: 'Gentle Care, Confident Smiles â™¡',
          highlights: 'PAINLESS PROCEDURES | DIGITAL SCANNING | TRUSTED CARE',
          accentColor: '#0369A1',
        },
        {
          style: 'State-of-the-Art Medical Suite',
          imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=85',
          quote: 'Your Health, Our Priority â™¡',
          highlights: 'EXPERT DOCTORS | ZERO WAIT TIME | PATIENT FIRST',
          accentColor: '#0F766E',
        },
      ],
      fitness: [
        {
          style: 'High-Performance Athletic Floor',
          imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=85',
          quote: 'Transform Mind & Body â™¡',
          highlights: 'CERTIFIED TRAINERS | STATE OF ART | 24/7 ACCESS',
          accentColor: '#B91C1C',
        },
        {
          style: 'Sleek Functional Studio',
          imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=85',
          quote: 'Stronger Every Single Day â™¡',
          highlights: 'FUNCTIONAL FIT | HIIT STUDIOS | COMMUNITY DRIVEN',
          accentColor: '#0F172A',
        },
      ],
      default: [
        {
          style: 'Commercial Luxury Showroom',
          imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=85',
          quote: 'Excellence In Every Service â™¡',
          highlights: 'GENUINE QUALITY | 5-STAR RATED | VERIFIED PARTNER',
          accentColor: '#0F172A',
        },
        {
          style: 'Modern Architectural Studio',
          imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=85',
          quote: 'Crafted For Perfection â™¡',
          highlights: 'INNOVATIVE DESIGN | TRUSTED EXPERTISE | CLIENT FIRST',
          accentColor: '#1E3A8A',
        },
        {
          style: 'Warm Artisan Workspace',
          imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=85',
          quote: 'Quality You Can Trust â™¡',
          highlights: 'DEDICATED TEAM | TOP NOTCH SERVICE | FIVE STARS',
          accentColor: '#B45309',
        },
      ],
    };

    // Determine category key
    let catKey = 'default';
    if (cat.includes('food') || cat.includes('restaurant') || cat.includes('cafe')) catKey = 'food';
    else if (cat.includes('real') || cat.includes('estate') || cat.includes('property') || cat.includes('jameen')) catKey = 'real_estate';
    else if (cat.includes('salon') || cat.includes('beauty') || cat.includes('spa')) catKey = 'salon';
    else if (cat.includes('clinic') || cat.includes('dental') || cat.includes('health') || cat.includes('doctor')) catKey = 'clinic';
    else if (cat.includes('fit') || cat.includes('gym')) catKey = 'fitness';

    const categoryList = VARIATIONS_MAP[catKey] || VARIATIONS_MAP.default;
    const selectedVar = categoryList[Math.abs(parseInt(variationIndex, 10) || 0) % categoryList.length];

    const setting = await SystemSetting.findOne({ key: 'ai_providers' });
    const rawConfig = setting?.value || {};

    // Auto-save API key if provided in request body (strictly sanitized)
    const { apiKey, provider, requireApiKey = false, format = 'stand_4x6', model: requestedModel } = req.body;
    const cleanReqKey = sanitizeApiKey(apiKey);
    if (cleanReqKey) {
      const detectedProvider = provider || (cleanReqKey.startsWith('sk-') ? 'openai' : 'gemini');
      let sett = await SystemSetting.findOne({ key: 'ai_providers' });
      if (!sett) sett = new SystemSetting({ key: 'ai_providers', value: {} });
      if (!sett.value) sett.value = {};
      if (!sett.value.providers) sett.value.providers = {};

      if (detectedProvider === 'openai') {
        sett.value.openaiApiKey = cleanReqKey;
        if (!sett.value.providers.openai) sett.value.providers.openai = {};
        sett.value.providers.openai.enabledForImages = true;
        if (!Array.isArray(sett.value.providers.openai.apiKeys)) sett.value.providers.openai.apiKeys = [];
        if (!sett.value.providers.openai.apiKeys.includes(cleanReqKey)) {
          sett.value.providers.openai.apiKeys.unshift(cleanReqKey);
        }
        sett.value.activeProvider = 'openai';
        sett.value.imagePrimaryProvider = 'openai';
        if (requestedModel) sett.value.providers.openai.imageModel = requestedModel;
      } else {
        sett.value.geminiApiKey = cleanReqKey;
        if (!sett.value.providers.gemini) sett.value.providers.gemini = {};
        sett.value.providers.gemini.enabledForImages = true;
        if (!Array.isArray(sett.value.providers.gemini.apiKeys)) sett.value.providers.gemini.apiKeys = [];
        if (!sett.value.providers.gemini.apiKeys.includes(cleanReqKey)) {
          sett.value.providers.gemini.apiKeys.unshift(cleanReqKey);
        }
        sett.value.activeProvider = 'gemini';
        sett.value.imagePrimaryProvider = 'gemini';
      }
      sett.markModified('value');
      await sett.save();
      invalidateAiConfigCache();
    }

    const aiConfig = await getAiConfig();
    const config = { ...rawConfig, ...aiConfig };
    const isHorizontal = format === 'pvc_card' || format === 'cr80_card' || format === 'horizontal';

    // Respect the Images Queue waterfall and each provider's `enabledForImages` toggle.
    // Disabled providers (e.g., Gemini Artwork OFF) are strictly skipped unless a one-off key was pasted.
    const supportedImageProviders = ['openai', 'gemini'];
    const baseQueue = (aiConfig.imageProviderPriority || ['openai', 'gemini']).filter((p) =>
      supportedImageProviders.includes(p)
    );
    for (const p of supportedImageProviders) {
      if (!baseQueue.includes(p)) baseQueue.push(p);
    }

    let providerQueue = baseQueue.filter((p) => aiConfig.providers?.[p]?.enabledForImages === true);

    if (cleanReqKey) {
      const keyProvider = provider || (cleanReqKey.startsWith('sk-') ? 'openai' : 'gemini');
      if (supportedImageProviders.includes(keyProvider)) {
        providerQueue = [keyProvider, ...providerQueue.filter((p) => p !== keyProvider)];
      }
    } else if (provider && supportedImageProviders.includes(provider) && aiConfig.providers?.[provider]?.enabledForImages === true) {
      providerQueue = [provider, ...providerQueue.filter((p) => p !== provider)];
    }

    if (providerQueue.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message:
            'No AI provider is enabled for Artwork / Image generation. Enable OpenAI or Google Gemini Artwork in Admin Settings -> AI Providers.',
        },
      });
    }

    let generatedImageUrl = '';
    let isSample = false;
    let providerUsed = '';
    let errorMessage = '';

    // Prepare Direct-to-Print Flat 2D Graphic Design Prompt
    let finalPrompt = customPrompt?.trim();
    if (finalPrompt) {
      // Strip any accidental NFC or phone-tapping mentions from user custom prompt
      finalPrompt = finalPrompt
        .replace(/\b(nfc|contactless wave|contactless waves|phone tap|tapping nfc|nfc enabled|nfc tap|tap card)\b/gi, '')
        .trim();
    }

    const strictNegative = ` STRICT NEGATIVE INSTRUCTIONS: Absolutely DO NOT draw any QR codes, barcodes, pixel grids, or corner scanning brackets anywhere in the artwork. DO NOT write "SCAN TO EXPLORE", "SCAN TO REVIEW", "SCAN HERE", or any scan-related callouts. Absolutely DO NOT draw any smartphones, mobile phones, hands holding a phone, phone screens, tapping phone gestures, NFC icons, NFC waves, contactless signal waves, or radio arcs anywhere in the artwork. DO NOT write "NFC", "TAP", "TAP HERE", or "NFC ENABLED". The QR code area must be a completely solid, plain flat white blank rectangle with zero drawings or markings inside or around it. The brand logo circle must be an empty, hollow white circle with zero letters or drawings. Zero 3D mockup, zero table background, pure flat 2D print layout.`;

    if (!finalPrompt) {
      finalPrompt = isHorizontal
        ? `Direct-to-print 2D graphic design artwork for a physical CR80 PVC Card (85.6 × 53.98 mm, landscape). MANDATORY RULES: Full balanced composition filling the entire card with ZERO empty dead white space. Professional accurate vector contact icons (official Google 'G' emblem inside QR code center, accurate location pin, telephone handset icon, clock, WhatsApp green pill, and Instagram gradient pill. Clean vector icons only, NO smartphones, NO hands, NO NFC symbols). Pure crisp white background, completely flat 2D print layout ready for direct PVC card printing. NO 3D mockup, NO wooden table, NO desk, NO angled counter, NO depth of field, NO plastic card reflection. Features official Google Reviews branding with 5 gold stars, bold modern typography for "${business.name}" (${business.category}), designated square QR code placement zone (completely solid clean blank white surface inside), blank circular logo placeholder frame with empty white interior (NO icons, NO letters inside the logo circle so brand logo can be overlaid digitally), contact details. Both logo circle and QR square must remain completely empty blank white spaces for digital overlay. Vector precision, clean flat front view, 300 DPI print-ready.${strictNegative}`
        : `Direct-to-print 2D graphic design artwork for a physical 4×6 inch vertical stand insert (101.6 × 152.4 mm, 2:3 ratio). MANDATORY RULES: Full harmonious composition evenly filling the entire vertical card height with ZERO empty dead white space. Professional accurate vector contact icons (official Google 'G' emblem in QR center, verified location pin, telephone handset icon, clock dial, WhatsApp icon, Instagram icon, and fresh green botanical leaf corners. Clean vector icons only, NO smartphones, NO hands, NO NFC symbols). Pure crisp white background, completely flat 2D print layout ready for direct printing. NO 3D mockup, NO wooden table, NO counter, NO desk, NO acrylic stand display, NO room shadows. Features official Google Reviews branding with "REVIEW US ON Google", 5 gold stars, bold modern typography for "${business.name}" (${business.category}), large culinary/business showcase atmosphere photo on LEFT side, designated scannable QR code zone on RIGHT side in a dedicated solid clean blank white rectangle container with ZERO overlap over food, blank circular logo badge frame with hollow empty white interior (NO fake symbols, NO drawings, NO letters inside circle for digital logo overlay). BOTH the circular logo frame and QR zone must remain completely empty blank white spaces for digital overlay. Completely flat front-facing 2D print artwork, 300 DPI print-ready.${strictNegative}`;
    } else if (!finalPrompt.toLowerCase().includes('strictly do not draw any qr codes')) {
      finalPrompt += strictNegative;
    }

    const isOpenAiImageModel = (m = '') => /^(gpt-image|dall-e)/i.test(String(m || '').trim());
    const providerErrors = [];

    for (const activeImgProvider of providerQueue) {
      if (generatedImageUrl) break;

      if (activeImgProvider === 'openai') {
        const candidateKeys = [
          cleanReqKey && cleanReqKey.startsWith('sk-') ? cleanReqKey : '',
          ...(Array.isArray(aiConfig.providers?.openai?.apiKeys) ? aiConfig.providers.openai.apiKeys : []),
          rawConfig.openaiApiKey,
          ENV.OPENAI_API_KEY,
        ]
          .map((k) => sanitizeApiKey(k))
          .filter((k) => k && k.length > 5);

        const uniqueKeys = [...new Set(candidateKeys)];
        if (uniqueKeys.length === 0) {
          providerErrors.push('OpenAI API key is not configured.');
          continue;
        }

        const configuredOpenAiModel = aiConfig.providers?.openai?.imageModel || rawConfig.openaiModel;
        const chosenModel = isOpenAiImageModel(requestedModel)
          ? requestedModel.trim()
          : isOpenAiImageModel(configuredOpenAiModel)
            ? configuredOpenAiModel.trim()
            : 'gpt-image-1';

        const rawBase = (aiConfig.providers?.openai?.baseUrl || rawConfig.openaiBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
        const endpoint = rawBase.endsWith('/images/generations') ? rawBase : `${rawBase}/images/generations`;

        const getQualityForModel = (modelName) => {
          const m = (modelName || '').toLowerCase();
          if (m.startsWith('gpt-image')) {
            if (m.includes('mini')) return 'auto';
            return 'high';
          }
          if (m.includes('dall-e-3')) return 'standard';
          return undefined;
        };

        const getSizeForModel = (modelName, isHorizontalLayout) => {
          const m = (modelName || '').toLowerCase();
          if (m.startsWith('gpt-image')) {
            return isHorizontalLayout ? '1536x1024' : '1024x1536';
          }
          if (m === 'dall-e-2') {
            return '1024x1024';
          }
          return isHorizontalLayout ? '1792x1024' : '1024x1792';
        };

        const extractImageUrl = (item) => {
          if (!item) return '';
          if (item.url) return item.url;
          if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
          return '';
        };

        for (let kIdx = 0; kIdx < uniqueKeys.length; kIdx++) {
          const currentKey = uniqueKeys[kIdx];
          try {
            const modelQuality = getQualityForModel(chosenModel);
            const reqPayload = {
              model: chosenModel,
              prompt: finalPrompt,
              n: 1,
              size: getSizeForModel(chosenModel, isHorizontal),
              ...(modelQuality ? { quality: modelQuality } : {}),
            };

            const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${currentKey}`,
              },
              body: JSON.stringify(reqPayload),
            });

            const data = await response.json();
            if (data.error) {
              const rawError = data.error.message || 'Image generation failed';
              console.warn(`OpenAI key #${kIdx + 1} (${chosenModel}) error:`, rawError);

              const isAuthOrQuotaError =
                rawError.includes('Incorrect API key') ||
                rawError.includes('invalid_api_key') ||
                rawError.includes('quota') ||
                rawError.includes('insufficient_quota') ||
                response.status === 401 ||
                response.status === 429;

              if (isAuthOrQuotaError && kIdx < uniqueKeys.length - 1) {
                continue;
              }

              const fallbackCandidates = [
                'gpt-image-1',
                'gpt-image-1-mini',
                'dall-e-3',
                'gpt-image-1.5',
                'dall-e-2',
              ].filter((m) => m !== chosenModel);

              let fallbackSuccess = false;
              if (
                rawError.includes('does not exist') ||
                rawError.includes('not found') ||
                rawError.includes('model') ||
                rawError.includes('access') ||
                rawError.includes('Invalid value') ||
                rawError.includes('Invalid size') ||
                rawError.includes('organization must be verified')
              ) {
                for (const fbModel of fallbackCandidates) {
                  try {
                    const isDalle2 = fbModel === 'dall-e-2';
                    const fbQuality = getQualityForModel(fbModel);
                    const fbResponse = await fetch(endpoint, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${currentKey}`,
                      },
                      body: JSON.stringify({
                        model: fbModel,
                        prompt: isDalle2 ? finalPrompt.substring(0, 950) : finalPrompt,
                        n: 1,
                        size: getSizeForModel(fbModel, isHorizontal),
                        ...(fbQuality ? { quality: fbQuality } : {}),
                      }),
                    });
                    const fbData = await fbResponse.json();
                    const fbImgUrl = extractImageUrl(fbData.data?.[0]);
                    if (fbImgUrl) {
                      generatedImageUrl = fbImgUrl;
                      isSample = false;
                      providerUsed = `OpenAI (${fbModel})`;
                      errorMessage = '';
                      fallbackSuccess = true;
                      SystemSetting.updateOne(
                        { key: 'ai_providers' },
                        { $set: { 'value.openaiApiKey': currentKey, 'value.providers.openai.imageModel': fbModel } }
                      ).catch(() => {});
                      invalidateAiConfigCache();
                      break;
                    }
                  } catch {
                    // Continue to next candidate
                  }
                }
              }

              if (fallbackSuccess) break;
              if (kIdx < uniqueKeys.length - 1) continue;

              const msg = `OpenAI Error (${chosenModel}): ${rawError}`;
              errorMessage = msg;
              providerErrors.push(msg);
            } else {
              const mainImgUrl = extractImageUrl(data.data?.[0]);
              if (mainImgUrl) {
                generatedImageUrl = mainImgUrl;
                isSample = false;
                providerUsed = `OpenAI (${chosenModel})`;
                errorMessage = '';
                SystemSetting.updateOne(
                  { key: 'ai_providers' },
                  { $set: { 'value.openaiApiKey': currentKey } }
                ).catch(() => {});
                break;
              } else {
                const msg = `OpenAI Error: No image returned by ${chosenModel}.`;
                errorMessage = msg;
                providerErrors.push(msg);
              }
            }
          } catch (err) {
            console.warn(`OpenAI key #${kIdx + 1} exception:`, err.message);
            if (kIdx < uniqueKeys.length - 1) continue;
            const msg = `OpenAI Request Error: ${err.message}`;
            errorMessage = msg;
            providerErrors.push(msg);
          }
        }
      } else if (activeImgProvider === 'gemini') {
        const candidateGeminiKeys = [
          cleanReqKey && !cleanReqKey.startsWith('sk-') ? cleanReqKey : '',
          ...(Array.isArray(aiConfig.providers?.gemini?.apiKeys) ? aiConfig.providers.gemini.apiKeys : []),
          rawConfig.geminiApiKey,
          ENV.GEMINI_API_KEY,
        ]
          .map((k) => sanitizeApiKey(k))
          .filter((k) => k && k.length > 5);

        const uniqueGeminiKeys = [...new Set(candidateGeminiKeys)];
        if (uniqueGeminiKeys.length === 0) {
          providerErrors.push('Google Gemini API key is not configured.');
          continue;
        }

        const configuredGeminiModel = aiConfig.providers?.gemini?.imageModel || '';
        const geminiImageModels = [
          ...(configuredGeminiModel && configuredGeminiModel.startsWith('gemini-') ? [configuredGeminiModel] : []),
          'gemini-2.5-flash-image',
          'gemini-3.1-flash-image',
        ].filter((m, idx, arr) => arr.indexOf(m) === idx);

        for (let kIdx = 0; kIdx < uniqueGeminiKeys.length; kIdx++) {
          const currentGeminiKey = uniqueGeminiKeys[kIdx];
          for (const gModel of geminiImageModels) {
            try {
              const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${gModel}:generateContent?key=${currentGeminiKey}`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    contents: [
                      {
                        parts: [{ text: `Generate a high quality commercial photograph: ${finalPrompt}` }],
                      },
                    ],
                  }),
                }
              );

              const data = await response.json();
              if (data.candidates && data.candidates[0]?.content?.parts) {
                for (const part of data.candidates[0].content.parts) {
                  if (part.inlineData?.data) {
                    generatedImageUrl = `data:${part.inlineData.mimeType || 'image/jpeg'};base64,${part.inlineData.data}`;
                    isSample = false;
                    providerUsed = `Google ${gModel}`;
                    errorMessage = '';
                    break;
                  }
                }
                if (generatedImageUrl) break;
              } else if (data.error) {
                const rawMsg = data.error.message || '';
                console.warn(`Gemini key #${kIdx + 1} (${gModel}) notice:`, rawMsg);
                if (rawMsg.includes('quota') || rawMsg.includes('limit: 0') || rawMsg.includes('free_tier')) {
                  errorMessage = 'Google Gemini Notice: Free tier has 0 quota for image models (requires Pay-as-you-go billing enabled in Google Cloud Console / AI Studio).';
                } else {
                  errorMessage = `Google Gemini Error: ${rawMsg}`;
                }
              }
            } catch (gErr) {
              console.warn(`Gemini key #${kIdx + 1} (${gModel}) exception:`, gErr.message);
            }
          }
          if (generatedImageUrl) break;
        }
        if (!generatedImageUrl && errorMessage) {
          providerErrors.push(errorMessage);
        }
      }
    }

    // If generation failed across all enabled image providers, return clear error
    if (!generatedImageUrl) {
      const combinedError = providerErrors[0] || errorMessage;
      return res.status(400).json({
        success: false,
        error: {
          message:
            combinedError ||
            'Image generation could not be completed. Please verify your enabled image provider key and model in Admin Settings -> AI Providers.',
        },
      });
    }

    // Persist design variation to Profile branding
    const profileFilter = mongoose.Types.ObjectId.isValid(businessId)
      ? { $or: [{ businessId: new mongoose.Types.ObjectId(businessId) }, { businessId }] }
      : { businessId };

    // Automatically bake real scannable QR code and business logo into the artwork
    let finalImageUrl = generatedImageUrl;
    let bakedLayout = null;

    try {
      const uploadsDir = path.resolve(process.cwd(), 'uploads');
      const filename = `stand_${business._id}_${Date.now()}.png`;
      const outputPath = path.join(uploadsDir, filename);
      const qrDestinationUrl = `${resolvePublicOrigin(req)}/p/${business.slug}`;

      const profile = await Profile.findOne(profileFilter).lean();
      const resolvedLogo = business.logoUrl || profile?.branding?.logoUrl || '';

      const baked = await bakeStandArtwork({
        backgroundPath: generatedImageUrl,
        outputPath,
        qrDestinationUrl,
        logoPath: resolvedLogo,
        businessName: business.name,
        format: format || 'stand_4x6',
      });

      if (baked && fs.existsSync(outputPath)) {
        finalImageUrl = `/uploads/${filename}`;
        bakedLayout = {
          qrCoords: baked.qrCoords || { x: 73.5, y: 55.0 },
          qrWidth: 134,
          qrHeight: 134,
          logoCoords: baked.logoCoords || { x: 18.5, y: 12.3 },
          logoSize: 84,
          heroImageUrl: generatedImageUrl,
          masterImageUrl: generatedImageUrl,
          bakedImageUrl: finalImageUrl,
          canvasMode: 'ai_full',
          showQrOverlay: true,
          showLogoOverlay: true,
          isBaked: false,
        };
      }
    } catch (bakeErr) {
      console.warn('Auto-bake artwork notice:', bakeErr.message);
    }

    const updateFields = {
      // NOTE: Do NOT overwrite branding.coverImageUrl with the card stand artwork!
      // branding.coverImageUrl is the website/public profile cover banner and must remain independent.
      'branding.accentColor': selectedVar.accentColor,
    };
    if (bakedLayout) {
      updateFields['cardDesign.qrLayout'] = bakedLayout;
    } else {
      updateFields['cardDesign.qrLayout.heroImageUrl'] = finalImageUrl;
      updateFields['cardDesign.qrLayout.canvasMode'] = 'ai_full';
    }

    await Profile.findOneAndUpdate(
      profileFilter,
      { $set: updateFields },
      { new: true }
    );

    res.json({
      success: true,
      data: {
        imageUrl: generatedImageUrl,
        masterImageUrl: generatedImageUrl,
        bakedImageUrl: finalImageUrl,
        bakedLayout,
        quote: selectedVar.quote,
        highlights: selectedVar.highlights,
        accentColor: selectedVar.accentColor,
        styleName: selectedVar.style,
        variationIndex: parseInt(variationIndex, 10) || 0,
        isSample,
        providerUsed,
        apiError: errorMessage || null,
        message: isSample
          ? (errorMessage
            ? `âš ï¸ API Error: "${errorMessage}". Showing curated fallback with working QR & logo baked in.`
            : `âœ¨ Variation #${((parseInt(variationIndex, 10) || 0) % categoryList.length) + 1} Applied with working QR & logo baked in!`)
          : `ðŸŽ‰ Live AI Image Generated with ${providerUsed} (Working QR Code & Logo Fitted)!`,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin Endpoint: Bake any current artwork with working QR and Logo
 */
export async function bakeStandArtworkHandler(req, res, next) {
  try {
    const {
      businessId,
      backgroundUrl,
      format = 'stand_4x6',
      logoCoords,
      qrCoords,
      qrWidth,
      logoSize,
      logoUrl,
    } = req.body;

    const business = await Business.findById(businessId).lean();
    if (!business) {
      return res.status(404).json({ success: false, error: { message: 'Business not found' } });
    }

    const profile = await Profile.findOne({ businessId }).lean();
    const effectiveLogo = logoUrl || business.logoUrl || profile?.branding?.logoUrl || '';

    const uploadsDir = path.resolve(process.cwd(), 'uploads');
    const filename = `stand_${business._id}_${Date.now()}.png`;
    const outputPath = path.join(uploadsDir, filename);
    const qrDestinationUrl = `${resolvePublicOrigin(req)}/p/${business.slug}`;

    const baked = await bakeStandArtwork({
      backgroundPath: backgroundUrl,
      outputPath,
      qrDestinationUrl,
      logoPath: effectiveLogo,
      businessName: business.name,
      format,
      coordinates: {
        logoX: logoCoords?.x,
        logoY: logoCoords?.y,
        qrX: qrCoords?.x,
        qrY: qrCoords?.y,
        qrWidth: qrWidth,
        qrHeight: req.body.qrHeight || qrWidth,
        logoSize: logoSize,
      },
    });

    const finalImageUrl = `/uploads/${filename}`;
    const bakedLayout = {
      qrCoords: logoCoords?.x ? qrCoords : baked.qrCoords,
      qrWidth: qrWidth || baked.qrWidth,
      qrHeight: qrWidth || baked.qrWidth,
      logoCoords: logoCoords?.x ? logoCoords : baked.logoCoords,
      logoSize: logoSize || baked.logoSize,
      heroImageUrl: finalImageUrl,
      masterImageUrl: backgroundUrl, // Keep reference to clean unbaked template
      canvasMode: 'ai_full',
      showQrOverlay: false, // The image has the QR burned in, so hide the duplicate overlay
      showLogoOverlay: false, // The image has the Logo burned in, so hide the duplicate overlay
      isBaked: true,
    };

    const profileFilter = mongoose.Types.ObjectId.isValid(businessId)
      ? { $or: [{ businessId: new mongoose.Types.ObjectId(businessId) }, { businessId }] }
      : { businessId };

    await Profile.findOneAndUpdate(
      profileFilter,
      {
        $set: {
          // Store card artwork exclusively in cardDesign.qrLayout â€” NOT in branding.coverImageUrl
          // branding.coverImageUrl is the website/public profile hero banner and must remain independent.
          'cardDesign.qrLayout': bakedLayout,
        },
      },
      { new: true }
    );

    res.json({
      success: true,
      data: {
        imageUrl: finalImageUrl,
        bakedLayout,
        message: 'âœ“ Stand artwork baked successfully with working QR code and logo!',
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin Endpoint: Scrapes Google Business Profile, Maps URL, or Web listing
 * Auto-extracts full business metadata so users never have to enter anything manually.
 */
export async function scrapeGoogleProfileHandler(req, res, next) {
  try {
    const { input } = req.body;
    if (!input || !input.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please provide a Google Maps URL, website link, or business name to scrape.' },
      });
    }

    const scraped = await scrapeGoogleProfile(input);
    res.json(scraped);
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin Endpoint: Direct reset/change password for any user
 */
export async function updateUserPassword(req, res, next) {
  try {
    const { userId } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: { message: 'Password must be at least 6 characters long.' },
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found.' },
      });
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      userId: req.user._id,
      action: 'ADMIN_USER_PASSWORD_RESET',
      resourceType: 'User',
      resourceId: user._id.toString(),
      details: { targetUserEmail: user.email },
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: `Password updated successfully for ${user.email}`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Super Admin Endpoint: Toggle user account active status
 */
export async function toggleUserStatus(req, res, next) {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { isActive: Boolean(isActive) } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found.' },
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}



