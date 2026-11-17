import { expressRoute } from '@/lib/expressBridge.js';
import { assignByCode } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(assignByCode, { auth: 'super_admin' });
