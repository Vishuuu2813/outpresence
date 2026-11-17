import { handler, success, readJson } from '@/lib/http.js';
import { requireUser } from '@/lib/auth.js';
import { clientIp } from '@/lib/rateLimit.js';
import { getBusiness, updateBusiness, deleteBusiness } from '@/services/businessService.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;

  return success(await getBusiness(user, id));
});

export const PUT = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;
  const payload = await readJson(request);

  const updated = await updateBusiness(user, id, payload, { ipAddress: clientIp(request) });
  return success(updated);
});

export const DELETE = handler(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;

  const { name } = await deleteBusiness(user, id, { ipAddress: clientIp(request) });
  return success(null, { message: `Business "${name}" deleted successfully.` });
});
