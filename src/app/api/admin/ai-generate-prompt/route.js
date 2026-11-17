import { expressRoute } from '@/lib/expressBridge.js';
import { generateBusinessAiPrompt } from '@/controllers/adminController.js';

export const dynamic = 'force-dynamic';

export const POST = expressRoute(generateBusinessAiPrompt, { auth: 'super_admin' });
