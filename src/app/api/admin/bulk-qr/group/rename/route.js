import { expressRoute } from '@/lib/expressBridge.js';
import { renameGroup } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const PUT = expressRoute(renameGroup, { auth: 'super_admin' });
