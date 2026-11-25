import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { connectDB } from '@/lib/mongodb.js';
import { UploadedAsset } from '@/models/UploadedAsset.js';

// Files uploaded or generated at runtime live in <cwd>/uploads (outside /public)
// with MongoDB UploadedAsset persistence so images survive container redeploys.
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
};

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { path: segments = [] } = await params;

  // Reject traversal attempts before touching the filesystem.
  if (!segments.length || segments.some((segment) => segment.includes('..'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  const filePath = path.join(UPLOADS_DIR, ...segments);
  const ext = path.extname(filePath).toLowerCase();
  const downloadName = new URL(request.url).searchParams.get('download');

  let fileBuffer = null;
  let contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    fileBuffer = await fs.readFile(filePath);
  } catch {
    try {
      await connectDB();
      const lookupName = segments.join('/');
      const doc = await UploadedAsset.findOne({
        filename: { $in: [lookupName, segments[segments.length - 1]] },
      }).lean();

      if (doc?.data) {
        fileBuffer = Buffer.isBuffer(doc.data)
          ? doc.data
          : Buffer.from(doc.data.buffer || doc.data);
        contentType = doc.mimeType || contentType;
        // Warm local disk cache best-effort so subsequent reads skip DB.
        fs.mkdir(path.dirname(filePath), { recursive: true })
          .then(() => fs.writeFile(filePath, fileBuffer))
          .catch(() => {});
      }
    } catch {
      fileBuffer = null;
    }
  }

  if (!fileBuffer) {
    return new NextResponse('Not found', { status: 404 });
  }

  const headers = {
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=86400',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Access-Control-Allow-Origin': '*',
  };

  if (downloadName) {
    headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
  }

  return new NextResponse(fileBuffer, { status: 200, headers });
}
