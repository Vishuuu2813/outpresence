import { expressRoute } from '@/lib/expressBridge.js';
import { getQrCode } from '@/controllers/qrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getQrCode, { auth: 'none' });
