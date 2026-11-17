import { expressRoute } from '@/lib/expressBridge.js';
import { bakeStandArtworkHandler } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(bakeStandArtworkHandler, { auth: 'super_admin' });
