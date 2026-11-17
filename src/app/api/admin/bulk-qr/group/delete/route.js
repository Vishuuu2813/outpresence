import { expressRoute } from '@/lib/expressBridge.js';
import { deleteGroup } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(deleteGroup, { auth: 'super_admin' });
