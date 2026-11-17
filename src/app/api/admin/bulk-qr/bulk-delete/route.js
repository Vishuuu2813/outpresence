import { expressRoute } from '@/lib/expressBridge.js';
import { bulkDeleteQr } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(bulkDeleteQr, { auth: 'super_admin' });
