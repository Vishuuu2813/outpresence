import { handler, success, readJson } from '@/lib/http.js';
import { requireSuperAdmin } from '@/lib/auth.js';
import { expressRoute } from '@/lib/expressBridge.js';
import { getAllUsers } from '@/controllers/adminController.js';
import { createUser } from '@/services/adminService.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getAllUsers, { auth: 'super_admin' });

export const POST = handler(async (request) => {
  const actor = await requireSuperAdmin(request);
  const body = await readJson(request);
  const ipAddress = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();

  return success(await createUser(body, { actor, ipAddress }), {
    status: 201,
    message: 'Account created.',
  });
});
