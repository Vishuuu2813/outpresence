import { expressRoute } from '@/lib/expressBridge.js';
import { syncExistingBusinesses } from '@/controllers/bulkQrController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(syncExistingBusinesses, { auth: 'super_admin' });
