import { expressRoute } from '@/lib/expressBridge.js';
import { markCopied } from '@/controllers/reviewController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(markCopied, { auth: 'none' });
