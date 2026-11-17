import { expressRoute } from '@/lib/expressBridge.js';
import { getBulkQrs } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getBulkQrs, { auth: 'super_admin' });
