import fs from 'fs/promises';
import path from 'path';
import { handler, success, badRequest } from '@/lib/http.js';
import { ENV } from '@/lib/env.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

export const POST = handler(async (request) => {
  const { dataUrl, filename: customFilename } = await request.json().catch(() => ({}));

  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw badRequest('Valid base64 image dataUrl is required.');
  }

  const matches = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!matches) throw badRequest('Invalid base64 image format.');

  const mimeExt = matches[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
  const buffer = Buffer.from(matches[2], 'base64');

  const uniqueSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const filename = customFilename
    ? `img_${uniqueSuffix}_${path.basename(customFilename)}`
    : `img_${uniqueSuffix}.${mimeExt}`;

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

  const host = request.headers.get('host') || 'localhost:3000';
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1');
  const configured = ENV.APP_URL?.replace(/\/+$/, '');
  const base =
    configured && !isLocal ? configured : `${new URL(request.url).protocol}//${host}`;

  const relativePath = `/uploads/${filename}`;
  const fullUrl = `${base}${relativePath}`;

  return success(
    { url: fullUrl, fullUrl, relativePath, filename, size: buffer.length },
    { status: 201 }
  );
});
