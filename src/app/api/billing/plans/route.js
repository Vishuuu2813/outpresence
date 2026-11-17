import { expressRoute } from '@/lib/expressBridge.js';
import { getPlans } from '@/controllers/billingController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getPlans, { auth: 'none' });
