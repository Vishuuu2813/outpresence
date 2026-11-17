import { expressRoute } from '@/lib/expressBridge.js';
import { getSubscription } from '@/controllers/billingController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getSubscription, { auth: 'user', tenant: true });
