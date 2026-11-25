import fs from 'fs/promises';
import path from 'path';
import { handler, success, badRequest, ApiError } from '@/lib/http.js';
import { resolvePublicOrigin } from '@/lib/env.js';
import { connectDB } from '@/lib/mongodb.js';
import { UploadedAsset } from '@/models/UploadedAsset.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_BYTES = 10 * 1024 * 1024;

function publicUrl(request, filename) {
  return `${resolvePublicOrigin(request)}/uploads/${filename}`;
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
  const buffer = Buffer.from(await file.arrayBuffer());

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

  // Persist uploaded media in MongoDB so images survive container redeploys.
  await connectDB();
  await UploadedAsset.findOneAndUpdate(
    { filename },
    { filename, mimeType: file.type, size: buffer.length, data: buffer },
    { upsert: true }
  );

  const url = publicUrl(request, filename);
  return success(
    {
      url,
      fullUrl: url,
      relativePath: `/uploads/${filename}`,
      filename,
      size: buffer.length,
      mimetype: file.type,
    },
    { status: 201 }
  );
});
