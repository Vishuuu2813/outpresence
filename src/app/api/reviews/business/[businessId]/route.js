import { expressRoute } from '@/lib/expressBridge.js';
import { getBusinessReviewDrafts } from '@/controllers/reviewController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getBusinessReviewDrafts, { auth: 'user', tenant: true });
