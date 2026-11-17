import { handler, success, readJson } from '@/lib/http.js';
import { requireUser } from '@/lib/auth.js';
import { clientIp } from '@/lib/rateLimit.js';
import { listBusinesses, createBusiness } from '@/services/businessService.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request) => {
  const user = await requireUser(request);
  const { count, businesses } = await listBusinesses(user);

  return success(businesses, { extra: { count } });
});

export const POST = handler(async (request) => {
  const user = await requireUser(request);
  const payload = await readJson(request);
  const result = await createBusiness(user, payload, { ipAddress: clientIp(request) });

  return success(result, { status: 201 });
});
