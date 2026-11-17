import { expressRoute } from '@/lib/expressBridge.js';
import { markOpenedGoogle } from '@/controllers/reviewController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(markOpenedGoogle, { auth: 'none' });
