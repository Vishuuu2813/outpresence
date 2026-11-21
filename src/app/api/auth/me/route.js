import { handler, success } from '@/lib/http.js';
import { requireUser, publicUser, USER_ROLES } from '@/lib/auth.js';
import { Business } from '@/models/Business.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async (request) => {
  const user = await requireUser(request);

  const scope = user.role === USER_ROLES.SUPER_ADMIN ? {} : { ownerId: user._id, isActive: true };
  const businesses = await Business.find(scope)
    .select('name slug category isActive qrPermanentId businessCode expiresAt')
    .sort({ createdAt: -1 })
    .lean();

  return success({ user: publicUser(user), businesses });
});
