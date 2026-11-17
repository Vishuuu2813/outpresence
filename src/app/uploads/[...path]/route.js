import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Files uploaded or generated at runtime live in <cwd>/uploads (outside /public)
// and are streamed from here so both `next start` and a container work the same.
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
  if (segments.some((segment) => segment.includes('..'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  const filePath = path.join(UPLOADS_DIR, ...segments);

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const downloadName = new URL(request.url).searchParams.get('download');

    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      'Access-Control-Allow-Origin': '*',
    };

    if (downloadName) {
      headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
    }

    return new NextResponse(file, { status: 200, headers });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
