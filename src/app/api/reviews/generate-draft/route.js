import { expressRoute } from '@/lib/expressBridge.js';
import { generateDraft } from '@/controllers/reviewController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(generateDraft, { auth: 'none' });
