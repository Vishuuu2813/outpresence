import { handler, forbidden } from '@/lib/http.js';

// Public signup is closed: accounts are provisioned by a super admin through
// POST /api/admin/users. The route stays so old clients get a clear reason
// instead of a bare 404.
export const POST = handler(async () => {
  throw forbidden(
    'Self-service signup is disabled. Ask an OutPresence administrator to create your account.'
  );
});
