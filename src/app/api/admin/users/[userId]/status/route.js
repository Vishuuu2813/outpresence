import { expressRoute } from '@/lib/expressBridge.js';
import { toggleUserStatus } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const PUT = expressRoute(toggleUserStatus, { auth: 'super_admin' });
