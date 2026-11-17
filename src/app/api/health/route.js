import { handler, success } from '@/lib/http.js';
import { isDbConnected } from '@/lib/mongodb.js';
import { ENV } from '@/lib/env.js';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const database = isDbConnected() ? 'connected' : 'disconnected';

  return success({
    status: 'ok',
    service: 'outpresence',
    env: ENV.NODE_ENV,
    database,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
