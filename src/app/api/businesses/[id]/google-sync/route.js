import { handler, success, readJson } from '@/lib/http.js';
import { requireUser, requireTenant } from '@/lib/auth.js';
import { clientIp } from '@/lib/rateLimit.js';
import { Business } from '@/models/Business.js';
import { ENV } from '@/lib/env.js';
import { syncGooglePlaces } from '@/services/googlePlacesService.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;
  await requireTenant(request, id, user);

  const biz = await Business.findById(id)
    .select('name googleReviewUrl locationCoords googlePlaces replySettings')
    .lean();

  return success({
    googlePlaces: biz?.googlePlaces || {},
    hasApiKey: Boolean(ENV.GOOGLE_PLACES_API_KEY),
  });
});

export const POST = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;
  await requireTenant(request, id, user);

  const body = await readJson(request).catch(() => ({}));
  const result = await syncGooglePlaces(id, body, {
    actor: user,
    ipAddress: clientIp(request),
  });

  return success(result, { message: result.message });
});
