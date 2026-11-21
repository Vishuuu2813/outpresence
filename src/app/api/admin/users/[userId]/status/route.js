import { handler, success, readJson } from '@/lib/http.js';
import { requireSuperAdmin } from '@/lib/auth.js';
import { clientIp } from '@/lib/rateLimit.js';
import { updateUserStatus } from '@/services/adminService.js';

export const dynamic = 'force-dynamic';

export const PUT = handler(async (request, { params }) => {
  const actor = await requireSuperAdmin(request);
  const { userId } = await params;
  const body = await readJson(request);
  return success(
    await updateUserStatus(userId, body, { actor, ipAddress: clientIp(request) }),
    { message: 'Account status updated.' }
  );
});
