import crypto from 'crypto';
import { SystemSetting } from '@/models/SystemSetting.js';
import { ENV } from '@/lib/env.js';
import { logger } from '@/lib/utils/logger.js';

// In-memory config cache (60-second TTL)
let _aiConfigCache = null;
let _aiConfigCachedAt = 0;
const AI_CONFIG_CACHE_TTL_MS = 60_000;

/**
 * Invalidate the cached AI config whenever admin saves new AI settings.
 */
export function invalidateAiConfigCache() {
  _aiConfigCache = null;
  _aiConfigCachedAt = 0;
  logger.info('[AI Engine] Config cache invalidated');
}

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

export function sanitizeApiKey(key) {
  if (!key) return '';
  return String(key).replace(/[\r\n\s"'`]/g, '').trim();
}

export function maskKey(key) {
  if (!key || typeof key !== 'string') return '';
  const clean = sanitizeApiKey(key);
  if (clean.length < 8) return '••••••••';
  return `${clean.slice(0, 4)}••••••••${clean.slice(-4)}`;
}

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

    if (trimmed.includes(',')) {
      return trimmed
        .split(',')
        .map((k) => sanitizeApiKey(k))
        .filter((k) => k.length > 5);
    }

    const rawLines = trimmed.split(/[\r\n]+/).map((l) => sanitizeApiKey(l)).filter(Boolean);
    if (rawLines.length <= 1) {
      return rawLines.filter((k) => k.length > 5);
    }

    const parsed = [];
    for (const line of rawLines) {
      const isKnownPrefix =
        line.startsWith('sk-') ||
        line.startsWith('AIza') ||
        line.startsWith('xai-') ||
        line.startsWith('gsk_');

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

export async function getAiConfig() {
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

    _aiConfigCache = config;
    _aiConfigCachedAt = Date.now();
    return config;
  } catch (err) {
    logger.error('Failed to load AI config from database:', err.message);
    return _aiConfigCache || DEFAULT_AI_CONFIG;
  }
}

async function callOpenAiCompatible({ baseUrl, model, apiKey, systemPrompt, userPrompt, temperature = 0.8 }) {
  const cleanBase = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const url = `${cleanBase}/chat/completions`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500);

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
        max_tokens: 260,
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

async function callGeminiGenerateContent({ model, apiKey, systemPrompt, userPrompt, temperature = 0.8 }) {
  const rawModel = (model || 'gemini-1.5-flash').trim();
  const chosenModel = rawModel.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${chosenModel}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500);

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
          maxOutputTokens: 260,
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

export function sanitizeKeywordsForPrompt(rawKeywords = [], businessName = '') {
  const cleaned = [];
  const bLower = (businessName || '').toLowerCase().trim();
  const bParts = bLower
    ? bLower.split(/[\s,.-]+/).filter((p) => p.length >= 3 && !['real', 'estate', 'store', 'shop', 'services'].includes(p))
    : [];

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
    cleaned.push('excellent service', 'fair pricing', 'prompt response', 'courteous team');
  }

  return cleaned.slice(0, 15);
}

export function stripRatingSuffix(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\s*(?:[-–—:]?\s*)?(?:(?:solid\s*)?[1-5]\s*stars?|[1-5]-stars?|[1-5]\s*star\s*rating|[1-5]\s*star|५\s*स्टार|५-स्टार)[.!]*/gi, '.')
    .replace(/[★⭐]+/g, '')
    .replace(/^["'“”]+|["'“”]+$/g, '')
    .replace(/\s+([.!?।])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/!{2,}/g, '!')
    .trim();
}

const REVIEWER_ANGLES = [
  'first-time walk-in guest who was pleasantly surprised',
  'weekend visitor dropping by with family',
  'repeat regular customer sharing why you keep returning',
  'friend-referred visitor trying the place for the first time',
  'busy weekday visitor who appreciated smooth, prompt service',
  'detail-oriented customer noticing quality and cleanliness',
  'value-conscious customer impressed by transparent pricing',
  'evening visitor admiring warm hospitality and comfort',
];

/**
 * Unicode-safe normalization preserving English, Hinglish, and Devanagari Hindi script.
 */
export function normalizeReviewText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strict multi-layer deduplication guard:
 * rejects exact matches, identical 4-word openings, 3-word shingle Jaccard >= 0.34,
 * and bag-of-words overlap >= 0.62 against recent reviews.
 */
export function isTooSimilarReview(candidate, recentReviews = []) {
  const cleanCandidate = normalizeReviewText(candidate);
  if (!cleanCandidate || cleanCandidate.length < 22) return true;

  const candWords = cleanCandidate.split(' ').filter(Boolean);
  if (candWords.length < 5) return true;

  const candOpen4 = candWords.slice(0, 4).join(' ');
  const candTrigrams = new Set();
  for (let i = 0; i <= candWords.length - 3; i += 1) {
    candTrigrams.add(`${candWords[i]} ${candWords[i + 1]} ${candWords[i + 2]}`);
  }
  const candWordSet = new Set(candWords.filter((w) => w.length >= 3));

  for (const prev of recentReviews) {
    if (!prev || typeof prev !== 'string') continue;
    const cleanPrev = normalizeReviewText(prev);
    if (!cleanPrev) continue;

    if (cleanCandidate === cleanPrev) return true;

    const prevWords = cleanPrev.split(' ').filter(Boolean);
    if (prevWords.length >= 4 && candOpen4 === prevWords.slice(0, 4).join(' ')) {
      return true;
    }

    if (candTrigrams.size > 0 && prevWords.length >= 3) {
      const prevTrigrams = new Set();
      for (let i = 0; i <= prevWords.length - 3; i += 1) {
        prevTrigrams.add(`${prevWords[i]} ${prevWords[i + 1]} ${prevWords[i + 2]}`);
      }
      let inter = 0;
      for (const tg of candTrigrams) {
        if (prevTrigrams.has(tg)) inter += 1;
      }
      const union = candTrigrams.size + prevTrigrams.size - inter;
      if (union > 0 && inter / union >= 0.34) return true;
    }

    const prevWordSet = new Set(prevWords.filter((w) => w.length >= 3));
    if (candWordSet.size >= 5 && prevWordSet.size >= 5) {
      let shared = 0;
      for (const w of candWordSet) {
        if (prevWordSet.has(w)) shared += 1;
      }
      const minSize = Math.min(candWordSet.size, prevWordSet.size);
      if (minSize > 0 && shared / minSize >= 0.62) return true;
    }
  }

  return false;
}

function buildCategorySystemPrompt({
  businessName, category, city, locality,
  sanitizedKw, languageInstruction, maxWords,
  recentDraftsList, angleHint, diversityNonce,
}) {
  const kwPool = sanitizedKw.slice(0, 12);
  const kwRotationIndex = kwPool.length > 1 ? crypto.randomInt(0, kwPool.length) : 0;
  const targetKeyword = kwPool[kwRotationIndex] || kwPool[0] || '';

  const bannedOpenings = (recentDraftsList || [])
    .slice(0, 15)
    .map((d) => normalizeReviewText(d).split(' ').slice(0, 4).join(' '))
    .filter(Boolean);

  const categoryContexts = {
    salon: {
      rule: 'BUSINESS CATEGORY: SALON / SPA / BEAUTY WELLNESS.',
      experiencePrompt: 'Mention ONE concrete salon detail — how hair felt (silky, bouncy, smooth), skin glow after a facial, relaxing head massage, hygiene of tools, or a specific service (haircut, styling, keratin, bridal makeup). Never mention doctors or clinics.',
    },
    clinic: {
      rule: 'BUSINESS CATEGORY: MEDICAL CLINIC / DENTAL / SPECIALIST DOCTOR.',
      experiencePrompt: 'Mention ONE concrete medical care detail — how patiently the doctor explained the diagnosis, gentle pain-free handling, spotless sterile setup, short wait time, or specific treatment relief.',
    },
    hospital: {
      rule: 'BUSINESS CATEGORY: HOSPITAL / DIAGNOSTIC CENTER / HEALTHCARE.',
      experiencePrompt: 'Mention ONE specific care experience — prompt check-in, attentive nursing staff, accurate test reporting, or clear doctor guidance.',
    },
    restaurant: {
      rule: 'BUSINESS CATEGORY: RESTAURANT / CAFÉ / FINE DINING / DHABA / FOOD.',
      experiencePrompt: 'Describe ONE specific taste/food detail (fresh ingredients, balanced spices, creamy texture, crisp dosa/pizza/biryani, rich coffee) AND one service/ambience impression. Never be generic.',
    },
    bakery: {
      rule: 'BUSINESS CATEGORY: BAKERY / CAKE SHOP / SWEETS / PATISSERIE.',
      experiencePrompt: 'Mention a specific baked item (fresh truffle cake, warm puffs, croissant, mithai) and describe texture/sweetness balance or oven-fresh aroma.',
    },
    realestate: {
      rule: 'BUSINESS CATEGORY: REAL ESTATE / PROPERTY DEALERS / BUILDERS.',
      experiencePrompt: 'Mention ONE concrete real-estate process point — transparent paperwork, RERA clarity, punctual site visit, loan guidance, or fair pricing with zero hidden surprises.',
    },
    fitness: {
      rule: 'BUSINESS CATEGORY: GYM / FITNESS CENTER / YOGA / CROSSFIT.',
      experiencePrompt: 'Mention ONE specific workout detail — motivating trainers, well-maintained machines, clean floor/washrooms, structured form guidance, or real stamina gains.',
    },
    clothing: {
      rule: 'BUSINESS CATEGORY: CLOTHING BOUTIQUE / FASHION STORE / ETHNIC WEAR.',
      experiencePrompt: 'Mention ONE specific garment detail — fabric softness, neat stitching, accurate fitting/alteration, or patient staff showing designs without rush.',
    },
    jewellery: {
      rule: 'BUSINESS CATEGORY: JEWELLERY SHOWROOM / GOLD & DIAMOND STORE.',
      experiencePrompt: 'Mention ONE jewellery detail — BIS hallmark clarity, intricate craftsmanship, transparent making-charge billing, or attentive guidance.',
    },
    hotel: {
      rule: 'BUSINESS CATEGORY: HOTEL / RESORT / HOMESTAY.',
      experiencePrompt: 'Mention ONE stay detail — spotless linen, quiet sleep quality, warm breakfast, smooth check-in, or helpful front-desk team.',
    },
    auto: {
      rule: 'BUSINESS CATEGORY: CAR SERVICE CENTER / GARAGE / AUTOMOTIVE.',
      experiencePrompt: 'Mention ONE workshop detail — upfront estimate, genuine spare parts, alignment/detailing finish, or on-time car delivery.',
    },
    education: {
      rule: 'BUSINESS CATEGORY: COACHING INSTITUTE / SCHOOL / TRAINING CENTER.',
      experiencePrompt: 'Mention ONE learning detail — concept clarity, approachable teachers, structured notes, or regular doubt clearing.',
    },
    events: {
      rule: 'BUSINESS CATEGORY: EVENT PLANNER / WEDDING DECORATOR / PHOTOGRAPHY.',
      experiencePrompt: 'Mention ONE event detail — stage/floral finishing, candid framing, punctual setup, or calm coordination on the day.',
    },
    interior_design: {
      rule: 'BUSINESS CATEGORY: INTERIOR DESIGN / HOME DECOR.',
      experiencePrompt: 'Mention ONE design detail — smart space layout, lighting finish, material durability, or clean execution matching the 3D plan.',
    },
  };

  const catKey = (category || '').toLowerCase();
  const catCtx = categoryContexts[catKey] || {
    rule: `BUSINESS CATEGORY: ${(category || 'Local Business').toUpperCase()}.`,
    experiencePrompt: 'Mention ONE concrete personal interaction, product quality, or smooth outcome you genuinely experienced during the visit.',
  };

  const kwInstruction = targetKeyword
    ? `8. KEYWORD INTEGRATION: Naturally work in "${targetKeyword}" once if it reads seamlessly in conversation — never stuff it awkwardly.`
    : '';

  const systemPrompt = `You are writing an authentic Google Maps customer review as a ${angleHint} for "${businessName}" in ${locality ? locality + ', ' : ''}${city}. (Seed: ${diversityNonce})

CRITICAL RULES FOR HIGH-QUALITY HUMAN REVIEW:
1. TONE: Genuine, grounded, and conversational. Write like a real local customer sharing an honest visit — never like marketing copy or AI fluff.
2. FORBIDDEN AI PHRASES: NEVER use "testament to excellence", "unparalleled", "I am writing this review", "hidden gem", "pleased to announce", "I would like to", "in conclusion", "needless to say", "second to none", "exceeded every expectation", "five out of five".
${languageInstruction}
4. LENGTH: 2 to 3 crisp, natural sentences. Max ${maxWords || 55} words.
5. ${catCtx.rule}
6. REAL VISIT DETAIL: ${catCtx.experiencePrompt}
7. NO STAR MENTIONS: NEVER write "5 star", "5-star", "five stars", "rating", "★", "⭐".
${kwInstruction}
9. STRICT UNIQUENESS: Must differ completely in opening phrase, wording, and sentence structure from recent reviews.
${bannedOpenings.length ? `Do NOT start with: ${bannedOpenings.map((o) => `"${o}"`).join(', ')}.` : ''}
${recentDraftsList.length ? `Avoid resembling these recent reviews:\n${recentDraftsList.slice(0, 12).join('\n---\n')}` : ''}

Output ONLY the final review text. No quotes, no bullet points, no preamble.`;

  return { systemPrompt, targetKeyword };
}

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
    languageInstruction = '3. LANGUAGE (STRICT HINGLISH): Write in natural everyday Indian Hinglish — conversational Hindi in Roman letters with light English words. Example: "Yaha ka khana ekdam fresh aur balanced spice ke saath tha, staff bhi kaafi humble aur quick raha. Family ke saath dobara zaroor aayenge."';
  } else if (language === 'hindi') {
    languageInstruction = '3. LANGUAGE (STRICT HINDI): Write in natural conversational Hindi using clean Devanagari script. Example: "यहाँ का माहौल बहुत साफ़ और आरामदायक लगा, और स्टाफ ने बिना जल्दबाज़ी के हर बात अच्छे से समझाई। दोबारा ज़रूर आना चाहूँगा।"';
  } else {
    languageInstruction = '3. LANGUAGE (ENGLISH): Write in clear, natural, everyday conversational English — warm and grounded.';
  }

  const providerOrder = Array.isArray(config.reviewProviderPriority) && config.reviewProviderPriority.length > 0
    ? config.reviewProviderPriority
    : ['zlm', 'openai', 'gemini', 'grok'];

  const raceCandidates = [];
  const primaryKey = providerOrder[0];

  for (const provKey of providerOrder) {
    const provConfig = config.providers[provKey];
    if (!provConfig || !provConfig.enabledForReviews) continue;
    const keys = provConfig.apiKeys || [];
    if (keys.length === 0) continue;

    if (provKey === primaryKey) {
      keys.forEach((apiKey) => raceCandidates.push({ provKey, apiKey, provConfig }));
    } else {
      raceCandidates.push({ provKey, apiKey: keys[0], provConfig });
    }
  }

  async function runGenerationAttempt(tempOverride = null) {
    const angleHint = REVIEWER_ANGLES[crypto.randomInt(0, REVIEWER_ANGLES.length)];
    const diversityNonce = crypto.randomBytes(3).toString('hex');
    const { systemPrompt, targetKeyword } = buildCategorySystemPrompt({
      businessName,
      category,
      city,
      locality,
      sanitizedKw,
      languageInstruction,
      maxWords,
      recentDraftsList,
      angleHint,
      diversityNonce,
    });

    const userPrompt = `Write a fresh, unique Google Maps review in ${language} from a ${angleHint} perspective for "${businessName}" (${category}) in ${locality ? locality + ', ' : ''}${city}. Max ${maxWords || 55} words. Naturally weave "${targetKeyword}" into a specific visit detail without reusing any recent openings.`;
    const temp = tempOverride ?? (forceNew ? 0.92 : 0.84);

    return Promise.any(
      raceCandidates.map(async ({ provKey, apiKey, provConfig }) => {
        try {
          const generatedText =
            provKey === 'gemini'
              ? await callGeminiGenerateContent({
                  model: provConfig.model, apiKey, systemPrompt, userPrompt, temperature: temp,
                })
              : await callOpenAiCompatible({
                  baseUrl: provConfig.baseUrl, model: provConfig.model, apiKey, systemPrompt, userPrompt, temperature: temp,
                });

          const cleaned = stripRatingSuffix(generatedText);
          if (!cleaned || cleaned.length < 28) throw new Error('Too short');
          if (isTooSimilarReview(cleaned, recentDraftsList)) {
            throw new Error('Near-duplicate review rejected');
          }
          return { text: cleaned, provKey, model: provConfig.model };
        } catch (err) {
          logger.warn(`[AI Engine] ${provKey.toUpperCase()} skipped: ${err.message}`);
          return Promise.reject(err);
        }
      })
    );
  }

  let finalReview = '';
  let providerUsed = '';
  let modelUsed = '';

  if (raceCandidates.length > 0) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const winner = await runGenerationAttempt(attempt === 0 ? null : 0.96);
        finalReview = winner.text;
        providerUsed = winner.provKey;
        modelUsed = winner.model;
        break;
      } catch {
        if (attempt === 1) {
          logger.warn('[AI Engine] Provider race exhausted, switching to combinatorial fallback');
        }
      }
    }
  }

  return {
    reviewText: finalReview,
    providerUsed,
    modelUsed,
  };
}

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
