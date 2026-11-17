import { expressRoute } from '@/lib/expressBridge.js';
import { getPrintLayout } from '@/controllers/qrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getPrintLayout, { auth: 'user', tenant: true });
