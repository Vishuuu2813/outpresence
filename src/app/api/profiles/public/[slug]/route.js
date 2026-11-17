import { expressRoute } from '@/lib/expressBridge.js';
import { getPublicProfile } from '@/controllers/profileController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getPublicProfile, { auth: 'none' });
