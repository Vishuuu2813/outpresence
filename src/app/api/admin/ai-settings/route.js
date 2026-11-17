import { expressRoute } from '@/lib/expressBridge.js';
import { getAiSettings, updateAiSettings } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getAiSettings, { auth: 'super_admin' });
export const PUT = expressRoute(updateAiSettings, { auth: 'super_admin' });
