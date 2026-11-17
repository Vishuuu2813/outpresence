import { expressRoute } from '@/lib/expressBridge.js';
import { getBulkQrById, assignOrUpdateQr, deleteBulkQr } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getBulkQrById, { auth: 'super_admin' });
export const PUT = expressRoute(assignOrUpdateQr, { auth: 'super_admin' });
export const DELETE = expressRoute(deleteBulkQr, { auth: 'super_admin' });
