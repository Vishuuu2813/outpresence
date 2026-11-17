import { expressRoute } from '@/lib/expressBridge.js';
import { getProfileByBusinessId, updateProfile } from '@/controllers/profileController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getProfileByBusinessId, { auth: 'user', tenant: true });
export const PUT = expressRoute(updateProfile, { auth: 'user', tenant: true });
