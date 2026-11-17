import { expressRoute } from '@/lib/expressBridge.js';
import { getReadyReview } from '@/controllers/reviewController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(getReadyReview, { auth: 'none' });
