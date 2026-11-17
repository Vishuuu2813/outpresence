import { expressRoute } from '@/lib/expressBridge.js';
import { pairAsset } from '@/controllers/profileController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(pairAsset, { auth: 'none' });
