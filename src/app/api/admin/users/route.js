import { expressRoute } from '@/lib/expressBridge.js';
import { getAllUsers } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getAllUsers, { auth: 'super_admin' });
