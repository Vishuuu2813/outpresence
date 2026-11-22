import { SystemSetting } from '@/models/SystemSetting.js';
import { ENV } from '@/lib/env.js';
import { logger } from '@/lib/utils/logger.js';

// â”€â”€ In-memory config cache (60-second TTL) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Eliminates a MongoDB round-trip on every single review generation request.
let _aiConfigCache = null;
let _aiConfigCachedAt = 0;
const AI_CONFIG_CACHE_TTL_MS = 60_000; // 60 seconds

/**
 * Invalidate the cached AI config â€” call this whenever admin saves new AI settings.
 */
export function invalidateAiConfigCache() {
  _aiConfigCache = null;
  _aiConfigCachedAt = 0;
  logger.info('[AI Engine] Config cache invalidated');
}

/**
 * Universal Multi-Provider AI Engine (ZLM, OpenAI, Gemini, Grok)
 * Supports:
 * - Multi-key automatic fallback / round-robin per provider
 * - Configurable Primary Provider priority for Reviews
 * - Dedicated toggles: enabledForReviews / enabledForImages
 * - Graceful fallback chain (Primary -> Secondary -> Tertiary -> Human Pool)
 */

export const DEFAULT_AI_CONFIG = {
  reviewPrimaryProvider: 'zlm',
  imagePrimaryProvider: 'gemini',
  reviewProviderPriority: ['zlm', 'openai', 'gemini', 'grok'],
  imageProviderPriority: ['gemini', 'openai', 'zlm', 'grok'],
  imageModel: 'imagen-3.0-generate-002',
  defaultAspectRatio: '2:3',
  providers: {
    zlm: {
      name: 'ZLM (GLM / Zhipu / OpenAI-Compatible)',
      enabledForReviews: true,
      enabledForImages: false,
      apiKeys: [],
      baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
      model: 'glm-4-flash',
    },
    openai: {
      name: 'OpenAI (ChatGPT)',
      enabledForReviews: true,
      enabledForImages: true,
      apiKeys: [],
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      imageModel: 'gpt-image-2.5-sunburst',
    },
    gemini: {
      name: 'Google Gemini',
      enabledForReviews: true,
      enabledForImages: true,
      apiKeys: [],
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      model: 'gemini-1.5-flash',
      imageModel: 'gemini-2.5-flash-image',
    },
    grok: {
      name: 'xAI Grok',
      enabledForReviews: false,
      enabledForImages: false,
      apiKeys: [],
      baseUrl: 'https://api.x.ai/v1',
      model: 'grok-beta',
    },
  },
};

/**
 * Sanitize an API key string, completely stripping all embedded newlines, carriage returns,
 * spaces, tabs, and enclosing quotes.
 */
export function sanitizeApiKey(key) {
  if (!key) return '';
  return String(key).replace(/[\r\n\s"'`]/g, '').trim();
}

/**
 * Mask an API key string for safe frontend display
 */
export function maskKey(key) {
  if (!key || typeof key !== 'string') return '';
  const clean = sanitizeApiKey(key);
  if (clean.length < 8) return '••••••••';
  return `${clean.slice(0, 4)}••••••••${clean.slice(-4)}`;
}

/**
 * Parse single string, comma-separated, or newline-separated keys into an array of clean strings.
 * Intelligently reassembles keys that were accidentally split/wrapped across multiple lines.
 */
export function parseKeys(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input
      .map((k) => (typeof k === 'string' ? sanitizeApiKey(k) : ''))
      .filter((k) => k.length > 5);
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [];

    // Split on comma first if present
    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((k) => sanitizeApiKey(k))
        .filter((k) => k.length > 5);
    }

    // Split by newlines
    const rawLines = trimmed.split(/[\r\n]+/).map((l) => sanitizeApiKey(l)).filter(Boolean);
    if (rawLines.length <= 1) {
      return rawLines.filter((k) => k.length > 5);
    }

    // Check if lines are separate keys or a single key wrapped across lines
    const parsed = [];
    for (const line of rawLines) {
      const isKnownPrefix =
        line.startsWith('sk-') ||
        line.startsWith('AIza') ||
        line.startsWith('xai-') ||
        line.startsWith('gsk_');

      // If line does NOT start with a known key prefix, and previous line exists and is likely an incomplete fragment:
      if (parsed.length > 0 && !isKnownPrefix) {
        parsed[parsed.length - 1] = parsed[parsed.length - 1] + line;
      } else {
        parsed.push(line);
      }
    }

    return parsed.filter((k) => k.length > 5);
  }
  return [];
}

/**
 * Load normalized AI settings from database, merging with environment variables.
 * Results are cached in memory for 60 seconds to avoid a DB hit on every review request.
 */
export async function getAiConfig() {
  // Return cached config if still fresh
  if (_aiConfigCache && Date.now() - _aiConfigCachedAt < AI_CONFIG_CACHE_TTL_MS) {
    return _aiConfigCache;
  }

  try {
    const setting = await SystemSetting.findOne({ key: 'ai_providers' }).lean();
    const raw = setting?.value || {};

    const config = {
      reviewPrimaryProvider: raw.reviewPrimaryProvider || 'zlm',
      imagePrimaryProvider: raw.imagePrimaryProvider || raw.activeProvider || 'gemini',
      reviewProviderPriority: Array.isArray(raw.reviewProviderPriority) && raw.reviewProviderPriority.length > 0
        ? [...new Set([...raw.reviewProviderPriority, 'zlm', 'openai', 'gemini', 'grok'])]
        : (raw.reviewPrimaryProvider
            ? [...new Set([raw.reviewPrimaryProvider, 'zlm', 'openai', 'gemini', 'grok'])]
            : DEFAULT_AI_CONFIG.reviewProviderPriority),
      imageProviderPriority: Array.isArray(raw.imageProviderPriority) && raw.imageProviderPriority.length > 0
        ? [...new Set([...raw.imageProviderPriority, 'gemini', 'openai', 'zlm', 'grok'])]
        : (raw.imagePrimaryProvider
            ? [...new Set([raw.imagePrimaryProvider, 'gemini', 'openai', 'zlm', 'grok'])]
            : DEFAULT_AI_CONFIG.imageProviderPriority),
      imageModel: raw.imageModel || DEFAULT_AI_CONFIG.imageModel,
      defaultAspectRatio: raw.defaultAspectRatio || DEFAULT_AI_CONFIG.defaultAspectRatio,
      providers: {
        zlm: {
          name: 'ZLM (GLM / Zhipu / OpenAI-Compatible)',
          enabledForReviews: raw.providers?.zlm?.enabledForReviews ?? true,
          enabledForImages: raw.providers?.zlm?.enabledForImages ?? false,
          apiKeys: parseKeys(raw.providers?.zlm?.apiKeys || raw.zlmApiKeys || raw.zlmApiKey),
          baseUrl: (raw.providers?.zlm?.baseUrl || raw.zlmBaseUrl || 'https://open.bigmodel.cn/api/paas/v4').trim(),
          model: (raw.providers?.zlm?.model || raw.zlmModel || 'glm-4-flash').trim(),
        },
        openai: {
          name: 'OpenAI (ChatGPT)',
          enabledForReviews: raw.providers?.openai?.enabledForReviews ?? true,
          enabledForImages: raw.providers?.openai?.enabledForImages ?? true,
          apiKeys: parseKeys(raw.providers?.openai?.apiKeys || raw.openaiApiKey || (ENV.OPENAI_API_KEY ? [ENV.OPENAI_API_KEY] : [])),
          baseUrl: (raw.providers?.openai?.baseUrl || raw.openaiBaseUrl || 'https://api.openai.com/v1').trim(),
          model: (raw.providers?.openai?.model || raw.openaiModel || 'gpt-4o-mini').trim(),
          imageModel: (raw.providers?.openai?.imageModel || 'gpt-image-2.5-sunburst').trim(),
        },
        gemini: {
          name: 'Google Gemini',
          enabledForReviews: raw.providers?.gemini?.enabledForReviews ?? true,
          enabledForImages: raw.providers?.gemini?.enabledForImages ?? true,
          apiKeys: parseKeys(raw.providers?.gemini?.apiKeys || raw.geminiApiKey || (ENV.GEMINI_API_KEY ? [ENV.GEMINI_API_KEY] : [])),
          baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
          model: (raw.providers?.gemini?.model || raw.geminiModel || 'gemini-1.5-flash').trim(),
          imageModel: (raw.providers?.gemini?.imageModel || 'imagen-3.0-generate-002').trim(),
        },
        grok: {
          name: 'xAI Grok',
          enabledForReviews: raw.providers?.grok?.enabledForReviews ?? false,
          enabledForImages: raw.providers?.grok?.enabledForImages ?? false,
          apiKeys: parseKeys(raw.providers?.grok?.apiKeys || raw.grokApiKey),
          baseUrl: (raw.providers?.grok?.baseUrl || 'https://api.x.ai/v1').trim(),
          model: (raw.providers?.grok?.model || 'grok-beta').trim(),
        },
      },
    };

    // Cache the freshly built config
    _aiConfigCache = config;
    _aiConfigCachedAt = Date.now();
    return config;
  } catch (err) {
    logger.error('Failed to load AI config from database:', err.message);
    // Return stale cache if available â€” better than crashing
    return _aiConfigCache || DEFAULT_AI_CONFIG;
  }
}

/**
 * Call OpenAI-compatible chat completion endpoint (used for ZLM, OpenAI, Grok)
 */
async function callOpenAiCompatible({ baseUrl, model, apiKey, systemPrompt, userPrompt, temperature = 0.78 }) {
  const cleanBase = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const url = `${cleanBase}/chat/completions`;

  const controller = new AbortController();
  // 6s timeout: fast models (glm-4-flash, gpt-4o-mini) respond in 2-4s
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 250,
        temperature,
      }),
      signal: controller.signal,
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      const errDetail = data.error?.message || `HTTP ${response.status} ${response.statusText}`;
      throw new Error(errDetail);
    }

    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty response from model');
    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Call Google Gemini generateContent endpoint
 */
async function callGeminiGenerateContent({ model, apiKey, systemPrompt, userPrompt, temperature = 0.78 }) {
  const rawModel = (model || 'gemini-1.5-flash').trim();
  const chosenModel = rawModel.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${chosenModel}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  // 6s timeout: gemini-1.5-flash typically responds in 2-3s
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const combinedPrompt = `${systemPrompt}\n\nTask:\n${userPrompt}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: combinedPrompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 250,
          temperature,
        },
      }),
      signal: controller.signal,
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      const errDetail = data.error?.message || `HTTP ${response.status} ${response.statusText}`;
      throw new Error(errDetail);
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error('Empty response from Gemini');
    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Clean up raw keywords to remove literal brand clutter or meta search tags
 * (e.g. "Google rating", "reviews", business name prefixes, etc.)
 * so both LLM prompts and fallback templates flow 100% naturally and conversationally.
 */
export function sanitizeKeywordsForPrompt(rawKeywords = [], businessName = '') {
  const cleaned = [];
  const bLower = (businessName || '').toLowerCase().trim();
  const bParts = bLower ? bLower.split(/[\s,.-]+/).filter((p) => p.length >= 3 && !['real', 'estate', 'store', 'shop', 'services'].includes(p)) : [];

  for (const k of rawKeywords) {
    if (!k || typeof k !== 'string') continue;
    let s = k.trim();
    const sLower = s.toLowerCase();

    if (
      /google rating|official google|reviews?|5 star review|customer experience|contact and address|why choose|search page|official page|visiting/i.test(sLower)
    ) {
      continue;
    }

    if (bLower && sLower.includes(bLower)) continue;
    if (bParts.length > 0 && bParts.some((part) => sLower.includes(part))) continue;

    s = s.replace(/\s+/g, ' ').trim();
    if (s.length >= 4 && !cleaned.includes(s)) {
      cleaned.push(s);
    }
  }

  if (cleaned.length === 0) {
    cleaned.push('excellent service', 'fair pricing', 'prompt response', 'professional staff');
  }

  return cleaned.slice(0, 15);
}

export function stripRatingSuffix(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\s*(?:[-â€“â€”:]?\s*)?(?:(?:solid\s*)?[1-5]\s*stars?|[1-5]-stars?|[1-5]\s*star\s*rating|[1-5]\s*star|à¥«\s*à¤¸à¥à¤Ÿà¤¾à¤°|à¥«-à¤¸à¥à¤Ÿà¤¾à¤°)[.!]*/gi, '.')
    .replace(/[â˜…â­]+/g, '')
    .replace(/\s+([.!?])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/!{2,}/g, '!')
    .trim();
}

/**
 * Build a richly detailed, category-specific system prompt for review generation.
 * KEY INSIGHT: Each business category has specific SENSORY / EXPERIENTIAL details
 * that a real customer would actually mention:
 *   - Restaurant â†’ specific dish taste / texture / spice level
 *   - Salon â†’ how hair felt / skin glowed / service received
 *   - Real Estate â†’ process / documentation / site visit experience
 *   - Clinic â†’ treatment relief / doctor's bedside manner / hygiene
 * This drastically improves review authenticity and keyword relevance.
 */
function buildCategorySystemPrompt({
  businessName, category, city, locality,
  sanitizedKw, languageInstruction, maxWords,
  recentDraftsList,
}) {
  // Pick ONE keyword via time-based rotation so each review uses a different keyword
  const kwPool = sanitizedKw.slice(0, 12);
  const kwRotationIndex = Math.floor(Date.now() / 60000) % Math.max(1, kwPool.length);
  const targetKeyword = kwPool[kwRotationIndex] || kwPool[0] || '';

  const categoryContexts = {
    salon: {
      rule: 'BUSINESS CATEGORY: SALON / SPA / BEAUTY WELLNESS.',
      experiencePrompt: 'The reviewer MUST mention ONE specific sensory experience â€” e.g., how their hair felt (silky, bouncy, smooth), how their skin glowed after a facial, how relaxing the head massage was, the pleasant aroma in the salon, or the skilled and gentle hands of the stylist. Mention which specific service they got (haircut, hair color, facial, bridal makeup, spa, etc.). NEVER mention doctors, clinic, or medicines.',
    },
    clinic: {
      rule: 'BUSINESS CATEGORY: MEDICAL CLINIC / DENTAL / SPECIALIST DOCTOR.',
      experiencePrompt: 'The reviewer MUST mention ONE specific treatment-related experience â€” e.g., how quickly the pain reduced after dental treatment, how clearly the doctor explained the diagnosis, how gentle the procedure was, the cleanliness of the clinic, short waiting time, or a specific treatment received (root canal, tooth cleaning, skin consultation, etc.). Mention the compassionate and reassuring behavior of the doctor.',
    },
    hospital: {
      rule: 'BUSINESS CATEGORY: HOSPITAL / DIAGNOSTIC CENTER / HEALTHCARE.',
      experiencePrompt: 'The reviewer MUST mention ONE specific care experience â€” e.g., emergency response speed, bedside manner of nursing staff, accuracy of diagnostics, which department they visited. Mention warmth, compassionate care, and relief felt during recovery or treatment.',
    },
    restaurant: {
      rule: 'BUSINESS CATEGORY: RESTAURANT / CAFÃ‰ / FINE DINING / DHABA / FOOD.',
      experiencePrompt: 'The reviewer MUST describe ONE specific taste or food experience â€” e.g., how a dish tasted (smoky, rich, spicy, creamy, melt-in-mouth), texture of food, freshness of ingredients, or name a specific dish they loved (biryani, pizza, dal makhani, dessert, coffee, etc.). Also mention ONE aspect of service or ambience. Use specific food adjectives like "perfectly spiced", "rich and creamy gravy", "freshly ground spices". NEVER be generic.',
    },
    bakery: {
      rule: 'BUSINESS CATEGORY: BAKERY / CAKE SHOP / SWEETS / PATISSERIE.',
      experiencePrompt: 'The reviewer MUST mention a specific baked item (chocolate truffle cake, red velvet, croissant, sourdough, etc.) and describe its taste/texture â€” e.g., "melt-in-mouth", "perfectly moist", "not overly sweet", "crispy golden edges". Also mention the fresh aroma from the oven or beautiful cake decoration they noticed.',
    },
    realestate: {
      rule: 'BUSINESS CATEGORY: REAL ESTATE / PROPERTY DEALERS / BUILDERS / CHANNEL PARTNER.',
      experiencePrompt: 'The reviewer MUST mention ONE specific process-related experience â€” e.g., how transparent the documentation was, how the team explained every legal step patiently, how they found the perfect property within budget, how the site visit was organized professionally, or exceptional post-sale support. Use specific real estate terms like "RERA approved", "clear title", "registry process", "site visit", "loan assistance". NEVER mention food, restaurant, or clinic.',
    },
    fitness: {
      rule: 'BUSINESS CATEGORY: GYM / FITNESS CENTER / YOGA / CROSSFIT.',
      experiencePrompt: 'The reviewer MUST mention ONE specific fitness result or experience â€” e.g., how much weight they lost, how motivating the trainer is, quality of machines, energetic gym atmosphere, a class they enjoyed (Zumba, CrossFit, yoga, etc.), or how their stamina improved. Mention the professional and personalized guidance received.',
    },
    clothing: {
      rule: 'BUSINESS CATEGORY: CLOTHING BOUTIQUE / FASHION STORE / ETHNIC WEAR.',
      experiencePrompt: 'The reviewer MUST mention ONE specific outfit or fabric experience â€” e.g., the perfect fitting of a lehenga, quality of silk fabric, variety in bridal collection, how a specific outfit looked on them, or the patience of staff in showing options. Mention excellent stitching quality or perfect alterations.',
    },
    jewellery: {
      rule: 'BUSINESS CATEGORY: JEWELLERY SHOWROOM / GOLD & DIAMOND STORE.',
      experiencePrompt: 'The reviewer MUST mention ONE specific jewellery purchase experience â€” e.g., quality of hallmarked gold, clarity of diamonds, craftsmanship of a specific ornament, or the transparent billing and buyback policy. Mention the luxurious showroom atmosphere or helpful guidance in choosing jewellery.',
    },
    hotel: {
      rule: 'BUSINESS CATEGORY: HOTEL / RESORT / HOMESTAY.',
      experiencePrompt: 'The reviewer MUST mention ONE specific stay experience â€” e.g., comfort of the bed, view from the room, quality of breakfast, pool/spa facilities, or prompt room service. Mention the warm check-in hospitality and overall peace and comfort of the stay.',
    },
    auto: {
      rule: 'BUSINESS CATEGORY: CAR SERVICE CENTER / GARAGE / AUTOMOTIVE.',
      experiencePrompt: 'The reviewer MUST mention ONE specific service they got â€” ceramic coating, PPF wrapping, wheel alignment, car AC repair, oil change, etc. Describe the quality outcome â€” how the car looks or runs after service. Mention the honest estimate given before work and on-time delivery.',
    },
    education: {
      rule: 'BUSINESS CATEGORY: COACHING INSTITUTE / SCHOOL / TRAINING CENTER.',
      experiencePrompt: 'The reviewer MUST mention ONE specific learning outcome â€” e.g., rank achieved in exam, how clearly a subject was taught, quality of study material, supportive faculty, or improvement in child\'s performance. Mention the structured and result-oriented teaching approach.',
    },
    events: {
      rule: 'BUSINESS CATEGORY: EVENT PLANNER / WEDDING DECORATOR / PHOTOGRAPHY.',
      experiencePrompt: 'The reviewer MUST mention ONE specific event experience â€” e.g., stunning mandap/stage decoration, how the photographer captured candid moments, the floral arrangements, timely execution on the wedding day, or how stress-free the planning process was with their team.',
    },
    interior_design: {
      rule: 'BUSINESS CATEGORY: INTERIOR DESIGN / HOME DECOR.',
      experiencePrompt: 'The reviewer MUST mention ONE specific design outcome â€” e.g., how the living room was transformed, the quality of materials used, the creative use of space, the lighting design, or the perfect coordination between furniture and wall colors. Mention the designer\'s ability to understand and execute the exact vision.',
    },
  };

  const catKey = (category || '').toLowerCase();
  const catCtx = categoryContexts[catKey] || {
    rule: `BUSINESS CATEGORY: ${(category || 'Local Business').toUpperCase()}.`,
    experiencePrompt: 'The reviewer MUST mention ONE specific positive personal interaction, service outcome, or quality they directly noticed. Be specific and genuine â€” not generic.',
  };

  const kwInstruction = targetKeyword
    ? `8. KEYWORD INTEGRATION (MANDATORY): You MUST weave this exact keyword phrase naturally into the review once, as a real customer would say it: "${targetKeyword}". Do NOT paste it abruptly â€” integrate it as part of a natural sentence.`
    : '';

  const systemPrompt = `You are a genuine, happy local customer in India writing an authentic, high-quality Google Maps review for "${businessName}" in ${locality ? locality + ', ' : ''}${city}.

CRITICAL RULES FOR HIGH-QUALITY AUTHENTIC REVIEW:
1. TONE: 100% human, warm, and conversational. Sound exactly like a real Indian customer talking to friends â€” not a marketing brochure.
2. NO ROBOTIC AI CLICHÃ‰S: NEVER use: "testament to excellence", "unparalleled", "I am writing this review", "hidden gem", "pleased to announce", "I would like to", "in conclusion", "I must say", "needless to say", "overall experience was".
${languageInstruction}
4. WORD COUNT: Write exactly 2 to 3 natural, flowing sentences. Stay under ${maxWords || 55} words total.
5. ${catCtx.rule}
6. SPECIFIC EXPERIENCE (MANDATORY): ${catCtx.experiencePrompt}
7. NO STAR MENTIONS: NEVER write "5 star", "5-star", "five stars", "rating", "â˜…", "â­" â€” Google shows stars separately.
${kwInstruction}
9. ANTI-DUPLICATION: Your review MUST start with a completely different word and use different sentence structure from these recent reviews:
${recentDraftsList.slice(0, 8).join('\n---\n') || 'None'}

Output ONLY the raw review text. No quotes, no preamble, no explanation.`;

  return { systemPrompt, targetKeyword };
}

/**
 * Generate a top-tier authentic 5-star review using configured AI providers
 * with multi-key round-robin and multi-provider fallback chain.
 */
export async function generateAiReviewWithFallback({
  businessName,
  category = 'services',
  city = 'Jaipur',
  locality = '',
  reviewKeywords = [],
  recentDraftsList = [],
  forceNew = false,
  language = 'hinglish',
  maxWords = 55,
  rotationDays = 14,
}) {
  const config = await getAiConfig();
  const sanitizedKw = sanitizeKeywordsForPrompt(reviewKeywords, businessName);

  let languageInstruction = '';
  if (language === 'hinglish') {
    languageInstruction = '3. LANGUAGE (STRICT HINGLISH): Write in genuine, casual Indian Hinglish â€” conversational Hindi written in Roman English letters. Example style: "Yaha ka dal makhani ekdam rich aur creamy tha, ek baar khao toh dobara zaroor aana chahta hai! Staff bhi bahut friendly aur attentive tha. Highly recommend karunga." DO NOT write in pure formal English.';
  } else if (language === 'hindi') {
    languageInstruction = '3. LANGUAGE (STRICT HINDI): Write in fluent, polite conversational Hindi in Devanagari script. Example: "à¤¯à¤¹à¤¾à¤ à¤•à¤¾ à¤–à¤¾à¤¨à¤¾ à¤¬à¥‡à¤¹à¤¦ à¤¤à¤¾à¤œà¤¼à¤¾ à¤”à¤° à¤¸à¥à¤µà¤¾à¤¦à¤¿à¤·à¥à¤Ÿ à¤¥à¤¾ â€” à¤–à¤¾à¤¸à¤•à¤° à¤¦à¤¾à¤² à¤®à¤–à¤¨à¥€ à¤à¤•à¤¦à¤® à¤•à¥à¤°à¥€à¤®à¥€ à¤”à¤° à¤ªà¤°à¤«à¥‡à¤•à¥à¤Ÿ à¤¥à¥€à¥¤ à¤•à¤°à¥à¤®à¤šà¤¾à¤°à¤¿à¤¯à¥‹à¤‚ à¤•à¤¾ à¤µà¥à¤¯à¤µà¤¹à¤¾à¤° à¤­à¥€ à¤¬à¤¹à¥à¤¤ à¤µà¤¿à¤¨à¤®à¥à¤° à¤”à¤° à¤¸à¤¹à¤¾à¤¯à¤• à¤°à¤¹à¤¾à¥¤"';
  } else {
    languageInstruction = '3. LANGUAGE (ENGLISH): Write in clear, warm, natural Indian English â€” conversational, not overly formal.';
  }

  const { systemPrompt, targetKeyword } = buildCategorySystemPrompt({
    businessName,
    category,
    city,
    locality,
    sanitizedKw,
    languageInstruction,
    maxWords,
    recentDraftsList,
  });

  const userPrompt = `Write a unique, realistic 5-star Google Maps review in ${language} for "${businessName}" (${category}) in ${locality ? locality + ', ' : ''}${city}. Max ${maxWords || 55} words. The review MUST describe a specific personal sensory/process experience and naturally include the phrase "${targetKeyword}".`;

  // Determine provider priority order
  const providerOrder = Array.isArray(config.reviewProviderPriority) && config.reviewProviderPriority.length > 0
    ? config.reviewProviderPriority
    : ['zlm', 'openai', 'gemini', 'grok'];

  const recentNormalized = new Set(
    (recentDraftsList || []).map((t) => t.trim().toLowerCase().replace(/[^\w\s]/g, ''))
  );

  let finalReview = '';
  let providerUsed = '';
  let modelUsed = '';

  // â”€â”€ Build candidate calls: primary provider (all keys) + ONE call from each fallback â”€
  // We race the primary provider's keys + the top fallback call in parallel.
  // First valid non-duplicate response wins â€” drastically reduces worst-case latency.

  /**
   * Returns a promise that resolves to { text, provKey, model } or rejects if the
   * key/provider produces no usable result.
   */
  async function tryProviderKey(provKey, apiKey, provConfig) {
    const temp = forceNew ? 0.88 : 0.78;
    let generatedText = '';
    if (provKey === 'gemini') {
      generatedText = await callGeminiGenerateContent({
        model: provConfig.model, apiKey, systemPrompt, userPrompt, temperature: temp,
      });
    } else {
      generatedText = await callOpenAiCompatible({
        baseUrl: provConfig.baseUrl, model: provConfig.model, apiKey, systemPrompt, userPrompt, temperature: temp,
      });
    }
    if (!generatedText || generatedText.length < 30) throw new Error('Too short');
    const norm = generatedText.toLowerCase().replace(/[^\w\s]/g, '');
    if (recentNormalized.has(norm)) throw new Error('Duplicate draft');
    return { text: generatedText, provKey, model: provConfig.model };
  }

  // Collect race candidates: primary provider first, then one representative from each fallback
  const raceCandidates = [];
  const primaryKey = providerOrder[0];

  for (const provKey of providerOrder) {
    const provConfig = config.providers[provKey];
    if (!provConfig || !provConfig.enabledForReviews) continue;
    const keys = provConfig.apiKeys || [];
    if (keys.length === 0) continue;

    if (provKey === primaryKey) {
      // Add ALL keys of the primary provider (round-robin them)
      keys.forEach((apiKey) => raceCandidates.push({ provKey, apiKey, provConfig }));
    } else {
      // Add just the first key from each fallback provider for the race
      raceCandidates.push({ provKey, apiKey: keys[0], provConfig });
    }
  }

  if (raceCandidates.length > 0) {
    // Race all candidates â€” first valid non-duplicate wins
    try {
      const winner = await Promise.any(
        raceCandidates.map(({ provKey, apiKey, provConfig }) =>
          tryProviderKey(provKey, apiKey, provConfig).catch((err) => {
            logger.warn(`[AI Engine] ${provKey.toUpperCase()} error: ${err.message}`);
            return Promise.reject(err);
          })
        )
      );
      finalReview = winner.text;
      providerUsed = winner.provKey;
      modelUsed = winner.model;
    } catch {
      // All candidates failed â€” finalReview stays empty, natural pool fallback will be used
      logger.warn('[AI Engine] All providers failed, falling back to natural human pool');
    }
  }

  const cleanReview = stripRatingSuffix(finalReview);

  return {
    reviewText: cleanReview,
    providerUsed,
    modelUsed,
  };
}

/**
 * Shared text generation across configured AI providers (ZLM, OpenAI, Gemini, Grok)
 * with automatic key/provider racing and graceful null return when unconfigured.
 */
export async function generateTextWithConfiguredAi({
  systemPrompt,
  userPrompt,
  temperature = 0.72,
  minLength = 15,
}) {
  const config = await getAiConfig();
  const providerOrder =
    Array.isArray(config.reviewProviderPriority) && config.reviewProviderPriority.length > 0
      ? config.reviewProviderPriority
      : ['zlm', 'openai', 'gemini', 'grok'];

  const candidates = [];
  for (const provKey of providerOrder) {
    const provConfig = config.providers[provKey];
    if (!provConfig || !provConfig.enabledForReviews) continue;
    const keys = provConfig.apiKeys || [];
    if (!keys.length) continue;
    candidates.push({ provKey, apiKey: keys[0], provConfig });
  }

  if (!candidates.length) return { text: '', providerUsed: '', modelUsed: '' };

  try {
    const winner = await Promise.any(
      candidates.map(async ({ provKey, apiKey, provConfig }) => {
        const text =
          provKey === 'gemini'
            ? await callGeminiGenerateContent({
                model: provConfig.model,
                apiKey,
                systemPrompt,
                userPrompt,
                temperature,
              })
            : await callOpenAiCompatible({
                baseUrl: provConfig.baseUrl,
                model: provConfig.model,
                apiKey,
                systemPrompt,
                userPrompt,
                temperature,
              });
        if (!text || text.trim().length < minLength) throw new Error('Too short');
        return { text: text.trim(), providerUsed: provKey, modelUsed: provConfig.model };
      })
    );
    return winner;
  } catch {
    return { text: '', providerUsed: '', modelUsed: '' };
  }
}
