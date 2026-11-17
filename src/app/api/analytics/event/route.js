import { expressRoute } from '@/lib/expressBridge.js';
import { recordPublicEvent } from '@/controllers/analyticsController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(recordPublicEvent, { auth: 'none' });
