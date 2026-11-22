import { handler, success, readJson } from '@/lib/http.js';
import { requireUser, requireTenant } from '@/lib/auth.js';
import { generateReviewReply } from '@/services/aiReplyService.js';

export const dynamic = 'force-dynamic';

export const POST = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { businessId } = await params;
  await requireTenant(request, businessId, user);

  const body = await readJson(request);
  const reply = await generateReviewReply({
    businessId,
    reviewerName: body.reviewerName,
    rating: body.rating,
    reviewText: body.reviewText,
    tone: body.tone,
    language: body.language,
    source: body.source || 'manual',
    externalReviewId: body.externalReviewId || '',
    actor: user,
  });

  return success(reply, { status: 201, message: 'AI reply drafted.' });
});
