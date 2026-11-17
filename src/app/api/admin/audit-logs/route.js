import { expressRoute } from '@/lib/expressBridge.js';
import { getAuditLogs } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const GET = expressRoute(getAuditLogs, { auth: 'super_admin' });
