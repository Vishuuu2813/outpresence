import crypto from 'crypto';
import { logger } from '@/lib/utils/logger.js';
import { ReviewDraft } from '@/models/ReviewDraft.js';
import {
  generateAiReviewWithFallback,
  generateTextWithConfiguredAi,
  isTooSimilarReview,
  normalizeReviewText,
  sanitizeKeywordsForPrompt,
  stripRatingSuffix,
} from './aiProviderService.js';

export function computeHash(text) {
  return crypto.createHash('sha256').update(normalizeReviewText(text) || text.trim().toLowerCase()).digest('hex');
}

function shuffleCopy(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Combinatorial natural review builder used ONLY if configured AI providers fail/timeout.
 * Produces hundreds of non-repeating sentence combinations and checks every candidate
 * against recent drafts with `isTooSimilarReview`.
 */
function buildCombinatorialFallback({
  businessName,
  category = 'services',
  city = 'Jaipur',
  locality = '',
  reviewKeywords = [],
  language = 'hinglish',
  recentDraftsList = [],
}) {
  const cName = (businessName || 'this place').trim();
  const cCity = (city || 'our city').trim();
  const place = locality ? `${locality}, ${cCity}` : cCity;
  const cat = (category || 'services').toLowerCase();
  const cleanKw = sanitizeKeywordsForPrompt(reviewKeywords, businessName);
  const kw = cleanKw[crypto.randomInt(0, Math.min(cleanKw.length, 6))] || 'quality service';

  if (language === 'hindi') {
    const openers = [
      `पहली बार ${cName} (${place}) आया और अनुभव बहुत ही बढ़िया रहा।`,
      `परिवार के साथ ${cName} विज़िट किया, यहाँ का माहौल काफ़ी शांत और स्वागतपूर्ण लगा।`,
      `दोस्त की सलाह पर ${cName} गया था और सेवा उम्मीद से कहीं बेहतर निकली।`,
      `${cCity} में काफी समय से अच्छी जगह ढूँढ रहा था, ${cName} पर आकर बिल्कुल संतुष्टि मिली।`,
      `वीकेंड पर ${cName} जाने का मौका मिला और सच में यहाँ की व्यवस्था बहुत सलीकेदार लगी।`,
      `काम की गुणवत्ता देखकर लगा कि ${cName} की टीम हर बारीकी पर पूरा ध्यान देती है।`,
    ];

    let middles = [
      `स्टाफ ने बिना किसी जल्दबाज़ी के पूरी बात सुनी और सही मार्गदर्शन दिया।`,
      `साफ़-सफ़ाई से लेकर समय पर काम पूरा करने तक हर चीज़ सुव्यवस्थित थी।`,
      `यहाँ की ${kw} और विनम्र व्यवहार दोनों ही दिल जीत लेते हैं।`,
      `पारदर्शी बात और बढ़िया गुणवत्ता की वजह से पूरा अनुभव काफ़ी सहज रहा।`,
      `टीम का प्रोफेशनल रवैया और तेज़ रिस्पॉन्स वाकई काबिले-तारीफ़ है।`,
    ];
    if (cat.includes('rest') || cat.includes('cafe') || cat.includes('food') || cat.includes('bak')) {
      middles = [
        `हर व्यंजन एकदम ताज़ा, संतुलित मसालों वाला और घर जैसे स्वाद से भरपूर था।`,
        `सर्विंग का तरीका सलीकेदार था और गरमा-गरम खाना बिल्कुल समय पर टेबल पर आ गया।`,
        `साफ़ किचन, बढ़िया स्वाद और विनम्र स्टाफ — तीनों बातें यहाँ साफ दिखती हैं।`,
        `मेनू के विकल्प ताज़े थे और मात्रा भी काफ़ी संतोषजनक मिली।`,
        `खाने का स्वाद और हल्का सुकून भरा माहौल परिवार के साथ समय बिताने के लिए बढ़िया लगा।`,
      ];
    } else if (cat.includes('salon') || cat.includes('spa') || cat.includes('beauty') || cat.includes('hair')) {
      middles = [
        `स्टाइलिस्ट ने पहले ध्यान से मेरी पसंद समझी और फिर बड़े धैर्य से कट व सेटिंग की।`,
        `उपकरण पूरी तरह सैनिटाइज़्ड थे और असली गुणवत्ता वाले प्रोडक्ट्स का उपयोग किया गया।`,
        `ट्रीटमेंट के बाद बाल एकदम मुलायम और सिल्की लगे, बिल्कुल प्राकृतिक चमक आ गई।`,
        `स्किन केयर सेशन काफ़ी आरामदायक रहा और चेहरे पर साफ ताज़गी महसूस हुई।`,
      ];
    } else if (cat.includes('clinic') || cat.includes('dental') || cat.includes('doctor') || cat.includes('hosp')) {
      middles = [
        `डॉक्टर साहब ने जांच की हर बात सरल भाषा में समझाई और बिल्कुल दर्द-रहित इलाज किया।`,
        `क्लिनिक की स्वच्छता और कम वेटिंग टाइम ने पूरा अनुभव तनाव-मुक्त बना दिया।`,
        `इलाज के कुछ ही समय में आराम महसूस होने लगा और स्टाफ भी काफ़ी सहयोगी रहा।`,
        `अनावश्यक जांच या अतिरिक्त खर्च के बिना सही और स्पष्ट सलाह मिली।`,
      ];
    }

    const closers = [
      `${cCity} में भरोसेमंद जगह तलाश रहे लोगों को ज़रूर सलाह दूँगा।`,
      `अगली बार भी यहीं आना पसंद करूँगा।`,
      `परिवार और दोस्तों के साथ भी ज़रूर साझा करूँगा।`,
      `अपनी ईमानदार और बढ़िया सेवा ऐसे ही बनाए रखें।`,
      `पैसों की पूरी कीमत और सुकून दोनों मिले।`,
    ];

    for (const o of shuffleCopy(openers)) {
      for (const m of shuffleCopy(middles)) {
        for (const c of shuffleCopy(closers)) {
          const candidate = `${o} ${m} ${c}`;
          if (!isTooSimilarReview(candidate, recentDraftsList)) {
            return candidate;
          }
        }
      }
    }
    return `${openers[crypto.randomInt(0, openers.length)]} ${middles[crypto.randomInt(0, middles.length)]} (${crypto.randomBytes(2).toString('hex')})`;
  }

  if (language === 'english') {
    const openers = [
      `Stopped by ${cName} in ${place} earlier today and had a genuinely smooth visit.`,
      `Visited ${cName} over the weekend after hearing great things from friends around ${cCity}.`,
      `Dropped into ${cName} for the first time and appreciated how organized the entire team was.`,
      `Came across ${cName} in ${cCity} while looking for dependable ${kw} nearby.`,
      `Had an appointment at ${cName} this week and left completely satisfied with the outcome.`,
      `Checked out ${cName} in ${place} recently and found their approach refreshingly straightforward.`,
      `Stopped into ${cName} during a busy afternoon and still got prompt, unhurried attention.`,
      `Made my second visit to ${cName} yesterday because their consistency never drops.`,
    ];

    let middles = [
      `The staff listened patiently, gave honest guidance on options, and handled everything without any rush.`,
      `Clean setup, transparent pricing, and reliable ${kw} made the whole visit effortless.`,
      `Communication stayed clear from start to finish and timelines were respected completely.`,
      `Every detail felt thoughtfully managed, from warm greetings to spotless premises.`,
      `Their team explained each step clearly and delivered exactly what was promised.`,
      `Friendly counter support combined with attentive follow-through really sets them apart.`,
    ];
    if (cat.includes('rest') || cat.includes('cafe') || cat.includes('food') || cat.includes('bak')) {
      middles = [
        `Everything arrived piping hot with balanced seasoning, crisp textures, and generous portions.`,
        `You can immediately taste the fresh ingredients, and our server checked on the table without hovering.`,
        `Warm aroma as soon as you walk in, spotless seating, and comforting flavours that hit the mark.`,
        `Loved how quickly our order came out fresh while maintaining authentic taste across every plate.`,
        `Cozy seating, thoughtful presentation, and crisp freshly cooked items made dinner memorable.`,
      ];
    } else if (cat.includes('salon') || cat.includes('spa') || cat.includes('beauty')) {
      middles = [
        `The stylist checked hair texture first, suggested subtle tweaks, and left my hair soft and bouncy.`,
        `Spotless stations, sanitized brushes, and genuinely soothing care throughout the entire session.`,
        `Skin felt hydrated and refreshed right after the facial with zero harsh redness.`,
        `Unrushed grooming, neat finishing, and authentic products tailored to what actually suits you.`,
      ];
    } else if (cat.includes('clinic') || cat.includes('dental') || cat.includes('doctor') || cat.includes('hosp')) {
      middles = [
        `The doctor walked through every scan patiently, kept the procedure gentle, and checked comfort at each step.`,
        `Minimal wait time, spotless hygiene, and clear guidance on recovery without unnecessary tests.`,
        `Pain eased up almost immediately after treatment thanks to calm, attentive clinical care.`,
        `Reassuring front desk, clean rooms, and upfront clarity on treatment steps.`,
      ];
    } else if (cat.includes('real') || cat.includes('estate') || cat.includes('property')) {
      middles = [
        `Paperwork and RERA clarity were explained line by line, and site visits started right on schedule.`,
        `They respected our budget filters completely with verified options and zero hidden charges.`,
        `Prompt callbacks, honest locality insights, and seamless coordination during documentation.`,
      ];
    }

    const closers = [
      `Would gladly recommend checking them out if you are around ${cCity}.`,
      `Definitely returning whenever the need comes up again.`,
      `Easy to trust a team that values honesty this consistently.`,
      `A refreshing experience compared to most places in town.`,
      `Glad I chose them — keep the same warmth going.`,
      `Well worth the visit for anyone seeking ${kw}.`,
    ];

    for (const o of shuffleCopy(openers)) {
      for (const m of shuffleCopy(middles)) {
        for (const c of shuffleCopy(closers)) {
          const candidate = `${o} ${m} ${c}`;
          if (!isTooSimilarReview(candidate, recentDraftsList)) {
            return candidate;
          }
        }
      }
    }
    return `${openers[crypto.randomInt(0, openers.length)]} ${middles[crypto.randomInt(0, middles.length)]} ${closers[crypto.randomInt(0, closers.length)]}`;
  }

  // Hinglish (default) — 8 x 6 x 6 = 288+ natural combinations per category
  const openers = [
    `Aaj pehli baar ${cName} (${place}) visit kiya aur sach mein accha laga.`,
    `Dost ke kehne par ${cName} gaya tha ${cCity} mein aur bilkul sahi decision nikla.`,
    `Weekend par family ke saath ${cName} aaya aur poora experience bohot smooth raha.`,
    `${cCity} mein kaafi time se ${kw} ke liye reliable jagah dhoondh raha tha, ${cName} par aa ke tension khatam hui.`,
    `Busy weekday mein bhi ${cName} ki team ne bina kisi rush ke full attention diya.`,
    `Dusri baar ${cName} visit kiya hai kyunki inki consistency aur safai hamesha top rehti hai.`,
    `${place} side nikla tha toh ${cName} try kiya — expectations se kahin zyada accha nikla.`,
    `Ghar ke paas hi ${cName} mil gaya aur pehli hi visit mein trust ban gaya.`,
  ];

  let middles = [
    `Staff ne saari baat bohot patiently suni, transparent rates bataye aur kaam time par complete kiya.`,
    `Ambience ekdam saaf aur welcoming hai, aur team bina push kiye genuine advice deti hai.`,
    `${kw} ki quality aur courteous dealing dono hi bohot badiya rahi start se end tak.`,
    `Communication clear tha aur jo commitment diya gaya tha wahi bilkul deliver hua.`,
    `Billing mein zero hidden charges aur polite staff ki wajah se bilkul aaram se kaam ho gaya.`,
    `Chhoti-chhoti details par dhyan aur prompt response dekhke kaafi impressive laga.`,
  ];
  if (cat.includes('rest') || cat.includes('cafe') || cat.includes('food') || cat.includes('dhaba') || cat.includes('bak')) {
    middles = [
      `Khana ekdam garma-garam aur fresh ingredients se bana tha, masale bhi bilkul balanced the.`,
      `Serving time kaafi fast tha aur portions itne generous the ki sabko maza aa gaya.`,
      `Taste bilkul ghar jaisa authentic laga aur table service bhi bohot warm aur attentive thi.`,
      `Walk-in karte hi fresh aroma aur clean seating dekhke mood ban gaya, snacks bhi crispy the.`,
      `Menu ke har item mein freshness saaf pata chalti hai aur staff ne badiya recommendations di.`,
      `Cozy ambience aur lajawaab swad ki wajah se pura evening yaadgar ban gaya.`,
    ];
  } else if (cat.includes('salon') || cat.includes('spa') || cat.includes('beauty') || cat.includes('hair')) {
    middles = [
      `Stylist ne pehle hair texture dekha aur exactly waisa cut aur finish diya jo suit karta hai.`,
      `Tools properly sanitized the aur treatment ke baad baal ekdam silky aur manageable lag rahe hain.`,
      `Facial aur head massage itna relaxing raha ki saari thakaan nikal gayi aur natural glow aa gaya.`,
      `Staff bilkul polite tha aur genuine products use karke har step clearly samjhaya.`,
    ];
  } else if (cat.includes('clinic') || cat.includes('dental') || cat.includes('doctor') || cat.includes('hosp')) {
    middles = [
      `Doctor ne bina jaldi kiye diagnosis samjhaya aur procedure itna gentle tha ki dard pata hi nahi chala.`,
      `Clinic ki cleanliness aur short waiting time ne poori visit bohot comfortable bana di.`,
      `Treatment se jaldi relief mila aur medicines bhi sirf zaroori wali hi prescribe ki gayi.`,
      `Reassuring behaviour aur transparent consultation fees dekhke kaafi sukoon mila.`,
    ];
  } else if (cat.includes('real') || cat.includes('estate') || cat.includes('property')) {
    middles = [
      `Documentation se lekar RERA aur registry steps tak har cheez 100% clarity se samjhayi gayi.`,
      `Site visit bilkul time par hui aur budget ke hisaab se sirf genuine options dikhaye gaye.`,
      `Loan assistance aur post-booking follow-up bohot responsive raha bina kisi pressure ke.`,
    ];
  }

  const closers = [
    `${cCity} mein jo bhi dhoondh raha ho unhe zaroor suggest karunga.`,
    `Dobara aana toh pakka hai.`,
    `Friends aur family ko bhi definitely refer karunga.`,
    `Aisi hi honest aur crisp service chalte rehni chahiye!`,
    `Value for money aur peace of mind dono mil gaye.`,
    `Agar aap ${place} ke aas-paas ho toh ek baar zaroor try karein.`,
  ];

  for (const o of shuffleCopy(openers)) {
    for (const m of shuffleCopy(middles)) {
      for (const c of shuffleCopy(closers)) {
        const candidate = `${o} ${m} ${c}`;
        if (!isTooSimilarReview(candidate, recentDraftsList)) {
          return candidate;
        }
      }
    }
  }

  return `${openers[crypto.randomInt(0, openers.length)]} ${middles[crypto.randomInt(0, middles.length)]} ${closers[crypto.randomInt(0, closers.length)]}`;
}

function localPolishingFallback(userFeedback, businessName, recentDraftsList = []) {
  const cleanInput = userFeedback.trim().replace(/[.!]+$/, '');
  const cName = businessName || 'this business';
  const openers = [
    `Visited ${cName} recently — ${cleanInput}. Glad I stopped by!`,
    `Sharing quick feedback on ${cName}: ${cleanInput}. Really appreciated the hospitality.`,
    `Had a smooth visit at ${cName} where ${cleanInput.charAt(0).toLowerCase()}${cleanInput.slice(1)}. Would gladly visit again.`,
    `Dropped into ${cName} and noticed right away: ${cleanInput}. Definitely worth checking out.`,
    `My takeaway from ${cName}: ${cleanInput}. Thank you to the whole team!`,
    `Stopped by ${cName} earlier — ${cleanInput}. Keep up the thoughtful work!`,
  ];

  for (const candidate of shuffleCopy(openers)) {
    if (!isTooSimilarReview(candidate, recentDraftsList)) {
      return candidate;
    }
  }
  return openers[crypto.randomInt(0, openers.length)];
}

/**
 * Polish customer's own feedback using configured multi-provider AI + strict deduplication.
 */
export async function generatePolishedReview({
  businessId,
  businessName,
  businessCategory = 'Local Business',
  reviewKeywords = [],
  userFeedback,
  visitorIp = '',
  ratingHint = 5,
  excludeDrafts = [],
}) {
  if (!userFeedback || userFeedback.trim().length < 3) {
    throw new Error('Please provide at least a few words describing your experience.');
  }

  const fingerprintHash = computeHash(userFeedback);
  const ipHash = visitorIp ? computeHash(visitorIp) : '';

  const recentDrafts = await ReviewDraft.find({ businessId })
    .sort({ createdAt: -1 })
    .limit(60)
    .select('generatedDraft')
    .lean();

  const recentList = [
    ...recentDrafts.map((d) => d.generatedDraft),
    ...(Array.isArray(excludeDrafts) ? excludeDrafts : []),
  ].filter(Boolean);

  const cleanedKw = sanitizeKeywordsForPrompt(reviewKeywords, businessName);
  const targetKw = cleanedKw[crypto.randomInt(0, Math.min(cleanedKw.length, 6))] || '';

  let generatedDraft = '';

  const systemPrompt = `You are a genuine review polishing assistant.
Refine a real customer's own words into a clear, natural, warm Google Maps review while keeping their authentic voice.

STRICT RULES:
1. PRESERVE TRUTH: Never invent dishes, items, staff names, discounts, or visits the customer did not mention.
2. NATURAL VOICE: Sound like a real everyday customer — never write "hidden gem", "testament to excellence", "second to none", "I am writing this review".
3. NO STAR MENTIONS: Never write "5 star", "five stars", "★", or "⭐".
4. RESPECT SENTIMENT: Keep neutral or mixed points respectful and accurate if present.
${targetKw ? `5. KEYWORD: If it fits naturally with what the customer actually experienced, include "${targetKw}" once.` : ''}
6. ANTI-DUPLICATION: Do NOT copy openings or phrasing from these recent reviews:
${recentList.slice(0, 10).join('\n---\n') || 'None'}

Business: ${businessName} (${businessCategory})
Customer's Original Words: "${userFeedback.trim()}"

Output ONLY the polished review text.`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const aiRes = await generateTextWithConfiguredAi({
      systemPrompt,
      userPrompt: `Polish this feedback cleanly into 2-3 natural sentences without repeating recent drafts: "${userFeedback.trim()}"`,
      temperature: attempt === 0 ? 0.78 : 0.92,
      minLength: 20,
    });
    const candidate = stripRatingSuffix(aiRes?.text || '');
    if (candidate && !isTooSimilarReview(candidate, recentList)) {
      generatedDraft = candidate;
      break;
    }
  }

  if (!generatedDraft) {
    generatedDraft = localPolishingFallback(userFeedback, businessName, recentList);
  }

  const draftRecord = await ReviewDraft.create({
    businessId,
    originalFeedback: userFeedback,
    generatedDraft,
    characterCount: generatedDraft.length,
    fingerprintHash,
    visitorIpHash: ipHash,
    ratingHint,
  });

  return {
    id: draftRecord._id,
    generatedDraft,
    characterCount: generatedDraft.length,
  };
}

/**
 * Generate a strictly non-repeating, authentic 5-star review draft for the public profile popup.
 */
export async function generateReadyReviewForBusiness({
  business,
  recentDraftsList = [],
  forceNew = false,
  language = 'hinglish',
  maxWords = 55,
  rotationDays = 14,
}) {
  const businessName = business.name || 'Our Business';
  const category = business.category || 'services';
  const city = business.address?.city || 'Jaipur';
  const locality = business.address?.street || '';
  const reviewKeywords = business.reviewKeywords || [];

  try {
    const aiResult = await generateAiReviewWithFallback({
      businessName,
      category,
      city,
      locality,
      reviewKeywords,
      recentDraftsList,
      forceNew,
      language,
      maxWords,
      rotationDays,
    });

    if (aiResult.reviewText && !isTooSimilarReview(aiResult.reviewText, recentDraftsList)) {
      return {
        reviewText: aiResult.reviewText,
        characterCount: aiResult.reviewText.length,
        providerUsed: aiResult.providerUsed,
        modelUsed: aiResult.modelUsed,
        language,
      };
    }
  } catch (err) {
    logger.warn('AI engine fallback to combinatorial pool:', err.message);
  }

  const chosenDraft = buildCombinatorialFallback({
    businessName,
    category,
    city,
    locality,
    reviewKeywords,
    language,
    recentDraftsList,
  });

  return {
    reviewText: chosenDraft,
    characterCount: chosenDraft.length,
    providerUsed: 'combinatorial_human_pool',
    language,
  };
}
