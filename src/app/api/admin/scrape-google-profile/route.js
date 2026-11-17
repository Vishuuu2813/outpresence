import { expressRoute } from '@/lib/expressBridge.js';
import { scrapeGoogleProfileHandler } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(scrapeGoogleProfileHandler, { auth: 'super_admin' });
