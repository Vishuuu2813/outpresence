import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const ico = await fs.readFile(path.join(process.cwd(), 'public', 'favicon.ico'));
    return new NextResponse(ico, {
      headers: {
        'Content-Type': 'image/x-icon',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
