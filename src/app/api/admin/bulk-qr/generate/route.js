import { expressRoute } from '@/lib/expressBridge.js';
import { generateBulkQr } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(generateBulkQr, { auth: 'super_admin' });
