import { expressRoute } from '@/lib/expressBridge.js';
import { getCustomCardDesign } from '@/controllers/qrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getCustomCardDesign, { auth: 'user', tenant: true });
