import { handler, success, readJson } from '@/lib/http.js';
import { requireUser, requireTenant } from '@/lib/auth.js';
import { Business } from '@/models/Business.js';
import { listReviewReplies } from '@/services/aiReplyService.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { businessId } = await params;
  await requireTenant(request, businessId, user);

  const url = new URL(request.url);
  const limit = url.searchParams.get('limit') || 30;
  const [replies, business] = await Promise.all([
    listReviewReplies(businessId, limit),
    Business.findById(businessId).select('googlePlaces replySettings').lean(),
  ]);

  return success({
    replies,
    googlePlaces: business?.googlePlaces || {},
    replySettings: business?.replySettings || {},
  });
});

export const PUT = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { businessId } = await params;
  await requireTenant(request, businessId, user);

  const body = await readJson(request);
  const replySettings = {
    autoReplyEnabled: Boolean(body.autoReplyEnabled),
    autoReplyMinStars: Math.min(5, Math.max(1, Number(body.autoReplyMinStars) || 4)),
    defaultTone: ['warm', 'empathetic', 'professional', 'hinglish'].includes(body.defaultTone)
      ? body.defaultTone
      : 'warm',
    defaultLanguage: ['english', 'hinglish', 'hindi'].includes(body.defaultLanguage)
      ? body.defaultLanguage
      : 'english',
    brandSignature: String(body.brandSignature || '').trim().slice(0, 120),
  };

  const updated = await Business.findByIdAndUpdate(
    businessId,
    { $set: { replySettings } },
    { new: true }
  )
    .select('replySettings')
    .lean();

  return success(updated?.replySettings || replySettings, {
    message: 'AI auto-reply settings saved.',
  });
});
