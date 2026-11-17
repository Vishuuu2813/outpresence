import { expressRoute } from '@/lib/expressBridge.js';
import { updateUserPassword } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const PUT = expressRoute(updateUserPassword, { auth: 'super_admin' });
