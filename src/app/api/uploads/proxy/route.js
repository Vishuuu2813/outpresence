import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { badRequest } from '@/lib/http.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

// Proxies remote images so the card studio can draw them onto a canvas without
// hitting CORS taints.
export async function GET(request) {
  const target = new URL(request.url).searchParams.get('url');
  if (!target) return badRequest('Image URL is required.');

  // Local uploads are read from disk (a loopback fetch would fail in sandboxes).
  if (target.includes('/uploads/')) {
    const filename = path.basename(target.split('?')[0]);
    try {
      const file = await fs.readFile(path.join(UPLOADS_DIR, filename));
      return new NextResponse(file, {
        headers: {
          'Content-Type': MIME_BY_EXT[path.extname(filename).toLowerCase()] || 'image/jpeg',
          'Cache-Control': 'public, max-age=86400',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          'Access-Control-Allow-Origin': '*',
        },
      });
    } catch {
      return new NextResponse('Not found', { status: 404 });
    }
  }

  try {
    const upstream = await fetch(target);
    if (!upstream.ok) {
      return new NextResponse('Failed to fetch upstream image', { status: upstream.status });
    }

    return new NextResponse(Buffer.from(await upstream.arrayBuffer()), {
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
        'Cache-Control': 'public, max-age=86400',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return new NextResponse('Image proxy error', { status: 500 });
  }
}
