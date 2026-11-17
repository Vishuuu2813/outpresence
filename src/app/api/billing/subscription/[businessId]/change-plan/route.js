import { expressRoute } from '@/lib/expressBridge.js';
import { changePlan } from '@/controllers/billingController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(changePlan, { auth: 'user', tenant: true });
