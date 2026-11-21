import { handler, success, readJson } from '@/lib/http.js';
import { requireSuperAdmin } from '@/lib/auth.js';
import { clientIp } from '@/lib/rateLimit.js';
import { deleteUser, getUserDetails, updateUser } from '@/services/adminService.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request, { params }) => {
  await requireSuperAdmin(request);
  const { userId } = await params;
  return success(await getUserDetails(userId));
});

export const PUT = handler(async (request, { params }) => {
  const actor = await requireSuperAdmin(request);
  const { userId } = await params;
  const body = await readJson(request);
  return success(
    await updateUser(userId, body, { actor, ipAddress: clientIp(request) }),
    { message: 'Account updated.' }
  );
});

export const DELETE = handler(async (request, { params }) => {
  const actor = await requireSuperAdmin(request);
  const { userId } = await params;
  const url = new URL(request.url);
  const deleteBusinesses = url.searchParams.get('deleteBusinesses') === 'true';
  return success(
    await deleteUser(userId, { actor, deleteBusinesses, ipAddress: clientIp(request) }),
    { message: 'Account permanently deleted.' }
  );
});
