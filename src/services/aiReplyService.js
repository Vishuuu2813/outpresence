import mongoose from 'mongoose';
import { badRequest, notFound } from '@/lib/http.js';
import { Business } from '@/models/Business.js';
import { ReviewReply } from '@/models/ReviewReply.js';
import { AuditLog } from '@/models/AuditLog.js';
import { generateTextWithConfiguredAi } from '@/services/aiProviderService.js';

function buildLocalFallbackReply({
  businessName,
  reviewerName = 'there',
  rating = 5,
  reviewText = '',
  tone = 'warm',
  language = 'english',
  brandSignature = '',
}) {
  const firstName = String(reviewerName || '').trim().split(/\s+/)[0] || 'there';
  const sig = brandSignature ? ` ${brandSignature}` : ` — Team ${businessName}`;
  const isPositive = Number(rating) >= 4;
  const lower = String(reviewText || '').toLowerCase();

  let detail = '';
  if (lower.includes('food') || lower.includes('taste') || lower.includes('dish')) {
    detail = 'hearing how much you enjoyed the food';
  } else if (lower.includes('staff') || lower.includes('service')) {
    detail = 'knowing our team took great care of you';
  } else if (lower.includes('clean') || lower.includes('ambience') || lower.includes('atmosphere')) {
    detail = 'seeing that you loved the atmosphere';
  }

  if (!isPositive) {
    if (language === 'hinglish') {
      return `Hi ${firstName}, aapke honest feedback ke liye thank you, aur humein genuinely sorry feel ho raha hai ki aapka experience expected standard ke hisaab se nahi raha. Hum is feedback par turant dhyan de rahe hain aur chahenge ki humein isse theek karne ka ek aur mauka mile. Please humein direct contact karein.${sig}`;
    }
    if (language === 'hindi') {
      return `नमस्ते ${firstName}, आपकी प्रतिक्रिया साझा करने के लिए धन्यवाद। हमें खेद है कि आपका अनुभव हमारी उम्मीदों के अनुरूप नहीं रहा। हम इस विषय पर तुरंत काम कर रहे हैं — कृपया हमें सीधे संपर्क करें ताकि हम इसे सुधार सकें।${sig}`;
    }
    return `Hi ${firstName}, thank you for sharing your candid feedback, and we sincerely apologize that your visit at ${businessName} fell short of expectations. Your experience matters deeply to us — we are reviewing this with our team immediately and would appreciate a chance to make it right. Please reach out to us directly.${sig}`;
  }

  if (language === 'hinglish' || tone === 'hinglish') {
    return `Thank you so much ${firstName}! ${businessName} par aakar apna 5-star experience share karne ke liye dil se shukriya. Aapka pyaar aur support hamari poori team ko motivate karta hai. Agli baar jaldi milte hain!${sig}`;
  }
  if (language === 'hindi') {
    return `नमस्ते ${firstName}, ${businessName} के प्रति आपके शानदार फीडबैक के लिए हृदय से धन्यवाद! आपका विश्वास और सहयोग हमारी पूरी टीम को निरंतर बेहतर सेवा देने के लिए प्रेरित करता है। आपसे शीघ्र पुनः मिलने की आशा है।${sig}`;
  }

  const warmMiddle = detail
    ? `We are especially happy ${detail}!`
    : `Reviews like yours mean the world to our whole team at ${businessName}.`;
  return `Thank you so much, ${firstName}, for taking a moment to share such kind words! ${warmMiddle} We look forward to welcoming you back again soon.${sig}`;
}

export async function listReviewReplies(businessId, limit = 30) {
  if (!mongoose.Types.ObjectId.isValid(businessId)) throw badRequest('Invalid business id.');
  const replies = await ReviewReply.find({ businessId })
    .sort({ createdAt: -1 })
    .limit(Math.min(Math.max(Number(limit) || 30, 1), 100))
    .lean();
  return replies;
}

export async function generateReviewReply({
  businessId,
  business,
  reviewerName = 'Customer',
  rating = 5,
  reviewText,
  tone = 'warm',
  language = 'english',
  source = 'manual',
  externalReviewId = '',
  status = 'drafted',
  actor = null,
}) {
  const cleanReview = String(reviewText || '').trim();
  if (!cleanReview) throw badRequest('Customer review text is required to draft a reply.');

  const resolvedBusiness =
    business || (await Business.findById(businessId).select('name category replySettings').lean());
  if (!resolvedBusiness) throw notFound('Business not found.');

  const numRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const signature = resolvedBusiness.replySettings?.brandSignature || `— Team ${resolvedBusiness.name}`;
  const isNegative = numRating <= 3;

  const toneGuide =
    tone === 'empathetic' || isNegative
      ? 'Deeply empathetic, accountable, non-defensive, warm apology with invitation to resolve offline directly.'
      : tone === 'professional'
        ? 'Polite, polished, concise hospitality executive tone.'
        : tone === 'hinglish' || language === 'hinglish'
          ? 'Warm Indian Hinglish conversational tone (Hindi words written cleanly in Roman English letters).'
          : 'Warm, appreciative, human and genuine local-business owner tone.';

  const langRule =
    language === 'hindi'
      ? 'Write reply strictly in natural Hindi (Devanagari script).'
      : language === 'hinglish'
        ? 'Write reply in natural Indian Hinglish (conversational Hindi in Roman English letters).'
        : 'Write reply in clear, natural English.';

  const systemPrompt = `You write authentic Google Maps review replies for "${resolvedBusiness.name}" (${resolvedBusiness.category || 'local business'}).
Rules:
1. ${langRule}
2. Tone: ${toneGuide}
3. Address the reviewer by first name ("${String(reviewerName || 'Customer').split(/\s+/)[0]}") if natural.
4. Reference a specific point they actually mentioned without sounding robotic or repetitive.
5. Keep it concise (40–75 words), human, and end cleanly with "${signature}".
6. Output ONLY the reply text.`;

  const userPrompt = `Rating: ${numRating}/5 stars\nCustomer Name: ${reviewerName || 'Guest'}\nCustomer Review: "${cleanReview}"`;

  const aiResult = await generateTextWithConfiguredAi({
    systemPrompt,
    userPrompt,
    temperature: 0.72,
    minLength: 20,
  });

  const generatedReply =
    aiResult.text ||
    buildLocalFallbackReply({
      businessName: resolvedBusiness.name,
      reviewerName,
      rating: numRating,
      reviewText: cleanReview,
      tone,
      language,
      brandSignature: resolvedBusiness.replySettings?.brandSignature || '',
    });

  const doc = await ReviewReply.create({
    businessId: resolvedBusiness._id,
    reviewerName: String(reviewerName || 'Customer').trim().slice(0, 120),
    rating: numRating,
    reviewText: cleanReview.slice(0, 3000),
    tone: ['warm', 'empathetic', 'professional', 'hinglish'].includes(tone) ? tone : 'warm',
    language: ['english', 'hinglish', 'hindi'].includes(language) ? language : 'english',
    generatedReply: generatedReply.slice(0, 2000),
    status,
    source,
    externalReviewId: String(externalReviewId || ''),
  });

  if (actor?._id) {
    AuditLog.create({
      userId: actor._id,
      businessId: resolvedBusiness._id,
      action: 'AI_REPLY_GENERATED',
      resourceType: 'ReviewReply',
      resourceId: String(doc._id),
      details: { rating: numRating, tone, language, provider: aiResult.providerUsed || 'local_fallback' },
    }).catch(() => {});
  }

  return doc.toObject();
}

export async function updateReviewReply(businessId, replyId, updates = {}) {
  if (!mongoose.Types.ObjectId.isValid(replyId)) throw badRequest('Invalid reply id.');

  const setPatch = {};
  if (typeof updates.generatedReply === 'string' && updates.generatedReply.trim()) {
    setPatch.generatedReply = updates.generatedReply.trim().slice(0, 2000);
  }
  if (['drafted', 'copied', 'queued_auto', 'published'].includes(updates.status)) {
    setPatch.status = updates.status;
    if (updates.status === 'copied') setPatch.copiedAt = new Date();
  }

  const updated = await ReviewReply.findOneAndUpdate(
    { _id: replyId, businessId },
    { $set: setPatch },
    { new: true }
  ).lean();

  if (!updated) throw notFound('Review reply record not found.');
  return updated;
}
