import { expressRoute } from '@/lib/expressBridge.js';
import { bulkDownloadQrZip } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(bulkDownloadQrZip, { auth: 'super_admin' });
