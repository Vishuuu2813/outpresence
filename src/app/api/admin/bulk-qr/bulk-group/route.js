import { expressRoute } from '@/lib/expressBridge.js';
import { bulkAssignGroup } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(bulkAssignGroup, { auth: 'super_admin' });
