import { handler, success, readJson } from '@/lib/http.js';
import { requireUser, requireTenant } from '@/lib/auth.js';
import { updateReviewReply } from '@/services/aiReplyService.js';

export const dynamic = 'force-dynamic';

export const PATCH = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { businessId, replyId } = await params;
  await requireTenant(request, businessId, user);

  const body = await readJson(request);
  const updated = await updateReviewReply(businessId, replyId, body);
  return success(updated, { message: 'Reply updated.' });
});
