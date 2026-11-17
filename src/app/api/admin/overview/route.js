import { expressRoute } from '@/lib/expressBridge.js';
import { getSystemOverview } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getSystemOverview, { auth: 'super_admin' });
