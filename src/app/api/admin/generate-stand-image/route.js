import { expressRoute } from '@/lib/expressBridge.js';
import { generateStandImage } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(generateStandImage, { auth: 'super_admin' });
