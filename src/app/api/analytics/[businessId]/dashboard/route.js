import { expressRoute } from '@/lib/expressBridge.js';
import { getBusinessDashboard } from '@/controllers/analyticsController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getBusinessDashboard, { auth: 'user', tenant: true });
