import { expressRoute } from '@/lib/expressBridge.js';
import { getPrintTemplates } from '@/controllers/qrController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getPrintTemplates, { auth: 'none' });
