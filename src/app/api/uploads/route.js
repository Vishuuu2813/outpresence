import fs from 'fs/promises';
import path from 'path';
import { handler, success, badRequest, ApiError } from '@/lib/http.js';
import { ENV } from '@/lib/env.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_BYTES = 10 * 1024 * 1024;

function publicUrl(request, filename) {
  const configured = ENV.APP_URL?.replace(/\/+$/, '');
  const host = request.headers.get('host') || 'localhost:3000';
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const base = configured && !isLocal ? configured : `${new URL(request.url).protocol}//${host}`;

  return `${base}/uploads/${filename}`;
}

export const POST = handler(async (request) => {
  const form = await request.formData();
  const file = form.get('image');

  if (!file || typeof file === 'string') throw badRequest('No image file was uploaded.');
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw badRequest('Invalid image file type. Supported: JPG, PNG, WEBP, GIF, SVG.');
  }
  if (file.size > MAX_BYTES) throw new ApiError('Image must be smaller than 10 MB.', 413);

  const ext = (file.name?.split('.').pop() || file.type.split('/')[1] || 'png')
    .toLowerCase()
    .replace('jpeg', 'jpg')
    .replace('svg+xml', 'svg');
  const filename = `img_${Date.now()}_${Math.random().toString(36).slice(2, 9)}.${ext}`;

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), Buffer.from(await file.arrayBuffer()));

  const url = publicUrl(request, filename);
  return success(
    {
      url,
      fullUrl: url,
      relativePath: `/uploads/${filename}`,
      filename,
      size: file.size,
      mimetype: file.type,
    },
    { status: 201 }
  );
});
