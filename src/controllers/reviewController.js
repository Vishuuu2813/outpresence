import { Business } from '@/models/Business.js';
import { ReviewDraft } from '@/models/ReviewDraft.js';
import { generatePolishedReview, generateReadyReviewForBusiness, computeHash } from '@/services/aiReviewService.js';
import { AnalyticsService } from '@/services/analyticsService.js';

export async function getReadyReview(req, res, next) {
  try {
    const businessId = req.params.businessId || req.body.businessId;
    if (!businessId) {
      return res.status(400).json({
        success: false,
        error: { message: 'Business ID is required.' },
      });
    }

    // â”€â”€ Fetch business + recent drafts in parallel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const rotationDaysHint = 14; // we'll override after business fetch
    const cooldownHint = new Date(Date.now() - rotationDaysHint * 24 * 60 * 60 * 1000);

    const [business, recentDraftsRaw] = await Promise.all([
      Business.findById(businessId).select(
        'name category address googleReviewUrl reviewKeywords reviewSettings isActive tagline description'
      ),
      ReviewDraft.find({ businessId, createdAt: { $gte: cooldownHint } })
        .select('generatedDraft')
        .lean(),
    ]);

    if (!business || !business.isActive) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found or inactive.' },
      });
    }

    const reviewSettings = business.reviewSettings || {
      languages: ['hinglish', 'english', 'hindi'],
      rotationDays: 14,
      maxWords: 50,
      defaultLanguage: 'hinglish',
    };

    const rotationDays = reviewSettings.rotationDays || 14;
    const maxWords = reviewSettings.maxWords || 50;
    const allowedLanguages = Array.isArray(reviewSettings.languages) && reviewSettings.languages.length > 0
      ? reviewSettings.languages
      : ['hinglish', 'english', 'hindi'];

    const requestedLanguage = req.body?.language || req.query?.language || reviewSettings.defaultLanguage || allowedLanguages[0] || 'hinglish';

    const recentDraftsList = recentDraftsRaw.map((d) => d.generatedDraft);

    // â”€â”€ Generate AI review â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const result = await generateReadyReviewForBusiness({
      business,
      recentDraftsList,
      forceNew: Boolean(req.body.forceNew),
      language: requestedLanguage,
      maxWords,
      rotationDays,
    });

    let targetGoogleUrl = business.googleReviewUrl;
    if (!targetGoogleUrl) {
      const city = business.address?.city || '';
      targetGoogleUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        business.name + (city ? ' ' + city : '')
      )}`;
    }

    // â”€â”€ Respond immediately, save draft in background â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    res.json({
      success: true,
      data: {
        draftId: null, // will be updated client-side if needed; draft saves async
        reviewText: result.reviewText,
        characterCount: result.characterCount,
        rating: 5,
        googleReviewUrl: targetGoogleUrl,
        businessName: business.name,
        language: requestedLanguage,
        allowedLanguages,
        rotationDays,
        maxWords,
      },
    });

    // Fire-and-forget: persist the draft for rotation/dedup logic â€” doesn't block response
    ReviewDraft.create({
      businessId,
      originalFeedback: `Auto-suggested 5-Star SEO Review (${requestedLanguage})`,
      generatedDraft: result.reviewText,
      characterCount: result.characterCount,
      fingerprintHash: req.body.visitorFingerprint ? computeHash(req.body.visitorFingerprint) : '',
      visitorIpHash: req.ip ? computeHash(req.ip) : '',
      ratingHint: 5,
      isAutoSuggested: true,
    }).catch(() => {});

  } catch (error) {
    next(error);
  }
}


export async function generateDraft(req, res, next) {
  try {
    const { businessId, userFeedback, ratingHint, visitorFingerprint } = req.body;

    if (!businessId || !userFeedback) {
      return res.status(400).json({
        success: false,
        error: { message: 'Business ID and user feedback are required.' },
      });
    }

    const business = await Business.findById(businessId).select('name category googleReviewUrl reviewKeywords isActive');
    if (!business || !business.isActive) {
      return res.status(404).json({
        success: false,
        error: { message: 'Business not found or inactive.' },
      });
    }

    const result = await generatePolishedReview({
      businessId,
      businessName: business.name,
      businessCategory: business.category,
      reviewKeywords: business.reviewKeywords || [],
      userFeedback,
      visitorIp: req.ip || '',
      ratingHint: ratingHint || 5,
    });

    // Record review draft telemetry
    AnalyticsService.recordEvent({
      businessId,
      eventType: 'review_draft_generated',
      visitorFingerprint: visitorFingerprint || '',
      metadata: { characterCount: result.characterCount, ratingHint: ratingHint || 5 },
    }).catch(() => {});

    res.json({
      success: true,
      data: {
        draftId: result.id,
        generatedDraft: result.generatedDraft,
        characterCount: result.characterCount,
        googleReviewUrl: business.googleReviewUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function markCopied(req, res, next) {
  try {
    const { draftId } = req.params;
    const draft = await ReviewDraft.findByIdAndUpdate(
      draftId,
      { $set: { copiedAt: new Date() } },
      { new: true }
    );

    if (!draft) {
      return res.status(404).json({
        success: false,
        error: { message: 'Review draft not found.' },
      });
    }

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function markOpenedGoogle(req, res, next) {
  try {
    const { draftId } = req.params;
    const { visitorFingerprint } = req.body;

    const draft = await ReviewDraft.findByIdAndUpdate(
      draftId,
      { $set: { openedGoogleAt: new Date() } },
      { new: true }
    );

    if (draft) {
      AnalyticsService.recordEvent({
        businessId: draft.businessId,
        eventType: 'google_review_link_click',
        visitorFingerprint: visitorFingerprint || '',
      }).catch(() => {});
    }

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function getBusinessReviewDrafts(req, res, next) {
  try {
    const { businessId } = req.params;
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);

    const drafts = await ReviewDraft.find({ businessId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await ReviewDraft.countDocuments({ businessId });

    res.json({
      success: true,
      data: drafts,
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
