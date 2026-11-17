import sharp from 'sharp';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

// Uploads and generated artwork live outside /public so they can be served with
// long-lived caching through a dedicated route handler.
const uploadsDir = path.resolve(process.cwd(), 'uploads');

/**
 * Resolves local file paths from either `/uploads/...`, `uploads/...`, or absolute paths.
 */
function resolveLocalPath(p) {
  if (!p) return null;
  if (path.isAbsolute(p) && fs.existsSync(p)) return p;

  const filename = p.replace(/^\/?uploads\//, '').replace(/^\//, '');
  const candidateDirs = [
    uploadsDir,
    path.resolve(process.cwd(), 'public/uploads'),
    path.resolve(process.cwd(), 'uploads'),
  ];

  for (const dir of candidateDirs) {
    const full = path.join(dir, filename);
    if (fs.existsSync(full)) return full;
  }

  if (p.startsWith('/stands/') || p.startsWith('stands/')) {
    const publicStands = path.resolve(process.cwd(), 'public', p.replace(/^\//, ''));
    if (fs.existsSync(publicStands)) return publicStands;
  }
  const direct = path.resolve(process.cwd(), p.replace(/^\//, ''));
  if (fs.existsSync(direct)) return direct;
  return null;
}

/**
 * Load image as buffer from URL, data-uri, or local path.
 */
async function loadImageBuffer(source) {
  if (!source) return null;
  if (Buffer.isBuffer(source)) return source;

  if (source.startsWith('data:')) {
    const base64Data = source.split(',')[1];
    return Buffer.from(base64Data, 'base64');
  }

  // If local /uploads path (either relative or absolute URL containing /uploads/)
  if (typeof source === 'string' && source.includes('/uploads/')) {
    const rel = source.substring(source.indexOf('/uploads/'));
    const local = resolveLocalPath(rel);
    if (local && fs.existsSync(local)) {
      return fs.promises.readFile(local);
    }
  }

  if (source.startsWith('http://') || source.startsWith('https://')) {
    try {
      const res = await fetch(source);
      if (res.ok) {
        const arrayBuf = await res.arrayBuffer();
        return Buffer.from(arrayBuf);
      }
    } catch (err) {
      console.warn('Could not fetch remote image buffer in card compositor:', source, err.message);
    }
    return null;
  }

  const local = resolveLocalPath(source);
  if (local && fs.existsSync(local)) {
    return fs.promises.readFile(local);
  }

  return null;
}

/**
 * Automatically detects the circular logo white region and square QR code white container box
 * inside an AI-generated stand artwork.
 */
export async function detectCardRegions(imageBuffer, format = 'stand_4x6') {
  const isPvc = format === 'pvc_card';
  const SCAN_W = 320;
  const SCAN_H = isPvc ? 200 : 480;

  try {
    const { data, info } = await sharp(imageBuffer)
      .resize(SCAN_W, SCAN_H)
      .raw()
      .toBuffer({ resolveWithObject: true });

    const W = info.width, H = info.height;
    const isWhite = (x, y) => {
      const idx = (y * W + x) * info.channels;
      return data[idx] > 220 && data[idx + 1] > 220 && data[idx + 2] > 220;
    };

    let logoPts = [];
    let qrPts = [];

    if (!isPvc) {
      // 4x6 Stand:
      // Logo search zone: top-left (X: 5%-45%, Y: 4%-30%)
      for (let y = Math.round(H * 0.04); y < Math.round(H * 0.28); y++) {
        for (let x = Math.round(W * 0.04); x < Math.round(W * 0.42); x++) {
          if (isWhite(x, y)) logoPts.push({ x, y });
        }
      }
      // QR search zone: right side middle (X: 52%-96%, Y: 35%-75%)
      for (let y = Math.round(H * 0.35); y < Math.round(H * 0.75); y++) {
        for (let x = Math.round(W * 0.52); x < Math.round(W * 0.96); x++) {
          if (isWhite(x, y)) qrPts.push({ x, y });
        }
      }
    } else {
      // PVC Card:
      // Logo search zone: left side (X: 5%-35%, Y: 15%-65%)
      for (let y = Math.round(H * 0.15); y < Math.round(H * 0.65); y++) {
        for (let x = Math.round(W * 0.05); x < Math.round(W * 0.35); x++) {
          if (isWhite(x, y)) logoPts.push({ x, y });
        }
      }
      // QR search zone: right side (X: 60%-95%, Y: 20%-85%)
      for (let y = Math.round(H * 0.20); y < Math.round(H * 0.85); y++) {
        for (let x = Math.round(W * 0.60); x < Math.round(W * 0.95); x++) {
          if (isWhite(x, y)) qrPts.push({ x, y });
        }
      }
    }

    const calcCenter = (pts) => {
      if (!pts || pts.length < 40) return null;
      let minX = W, maxX = 0, minY = H, maxY = 0;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      return {
        pctX: ((minX + maxX) / 2 / W) * 100,
        pctY: ((minY + maxY) / 2 / H) * 100,
        widthPct: ((maxX - minX) / W) * 100,
        heightPct: ((maxY - minY) / H) * 100,
      };
    };

    return {
      logo: calcCenter(logoPts),
      qr: calcCenter(qrPts),
    };
  } catch (err) {
    console.warn('Region detection notice:', err.message);
    return { logo: null, qr: null };
  }
}

/**
 * Intelligent Stand and Card Artwork Compositor
 * Seamlessly bakes a working, scannable Google QR code and business logo into
 * AI-generated or custom banner templates at pixel-perfect alignment.
 */
export async function bakeStandArtwork({
  backgroundPath,
  outputPath,
  qrDestinationUrl,
  logoPath,
  businessName = 'BUSINESS',
  format = 'stand_4x6',
  coordinates = null,
}) {
  const bgBuffer = await loadImageBuffer(backgroundPath);
  if (!bgBuffer) {
    throw new Error(`Could not load background image from source: ${backgroundPath}`);
  }

  const meta = await sharp(bgBuffer).metadata();
  const W = meta.width;
  const H = meta.height;
  const isPvc = format === 'pvc_card';

  // Smart detect white placeholder regions
  const detected = await detectCardRegions(bgBuffer, format);

  // Coordinate prioritization:
  // 1. Explicit user coordinates if supplied
  // 2. Auto-detected white region centers
  // 3. Calibrated standard layout defaults
  // Coordinate prioritization:
  // 1. Explicit user coordinates if supplied
  // 2. Auto-detected white region centers
  // 3. Calibrated standard layout defaults (Exact pixel-perfect match for 4x6 Stand template)
  const defaultLogoPctX = isPvc ? 19.0 : 18.5;
  const defaultLogoPctY = isPvc ? 38.0 : 12.3;
  const defaultQrPctX = isPvc ? 78.0 : 73.5;
  const defaultQrPctY = isPvc ? 52.0 : 55.0;

  const logoPctX = (coordinates?.logoX ?? detected.logo?.pctX ?? defaultLogoPctX) / 100;
  const logoPctY = (coordinates?.logoY ?? detected.logo?.pctY ?? defaultLogoPctY) / 100;

  const qrPctX = (coordinates?.qrX ?? detected.qr?.pctX ?? defaultQrPctX) / 100;
  const qrPctY = (coordinates?.qrY ?? detected.qr?.pctY ?? defaultQrPctY) / 100;

  const clientWidth = 380;
  const scale = W / clientWidth;
  const qrActualSize = coordinates?.qrWidth
    ? Math.round(coordinates.qrWidth * scale)
    : Math.round(isPvc ? H * 0.50 : W * 0.35);
  const qrSize = Math.max(64, qrActualSize);

  const logoActualSize = coordinates?.logoSize
    ? Math.round(coordinates.logoSize * scale)
    : Math.round(isPvc ? W * 0.18 : W * 0.22);
  const logoDiameter = Math.max(40, logoActualSize);

  // 1. Generate real working Google QR Code
  const qrPngBuffer = await QRCode.toBuffer(qrDestinationUrl, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: qrSize,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  // Center Google 'G' icon badge inside QR
  const gSize = Math.max(18, Math.round(qrSize * 0.22));
  const gSvg = Buffer.from(`
    <svg width="${gSize}" height="${gSize}" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="11.5" fill="white" stroke="#e2e8f0" stroke-width="0.8" />
      <path fill="#4285F4" d="M17.5 12.2c0-.5-.04-1-.13-1.5H12v2.8h3.1c-.13.7-.55 1.4-1.16 1.8v1.5h1.9c1.1-1 1.7-2.6 1.7-4.6z"/>
      <path fill="#34A853" d="M12 18c1.6 0 3-.5 4-1.4l-1.9-1.5c-.5.4-1.2.6-2.1.6-1.6 0-3-1.1-3.5-2.5H6.5v1.6C7.5 16.7 9.6 18 12 18z"/>
      <path fill="#FBBC05" d="M8.5 13.2c-.1-.4-.2-.8-.2-1.2s.1-.8.2-1.2V9.2H6.5C6.2 9.8 6 10.9 6 12s.2 2.2.5 2.8l2-1.6z"/>
      <path fill="#EA4335" d="M12 8.3c.9 0 1.7.3 2.3.9l1.7-1.7C15 6.6 13.6 6 12 6 9.6 6 7.5 7.3 6.5 9.2l2 1.6c.5-1.4 1.9-2.5 3.5-2.5z"/>
    </svg>
  `);

  const qrComposite = await sharp(qrPngBuffer)
    .composite([{ input: gSvg, gravity: 'center' }])
    .png()
    .toBuffer();

  // 2. Prepare Circular Logo Badge
  let logoBadge = null;
  let logoActualWidth = logoDiameter;
  let logoActualHeight = logoDiameter;
  const logoBuffer = await loadImageBuffer(logoPath);

  if (logoBuffer) {
    let processedLogo = sharp(logoBuffer);
    try {
      // Trim surrounding whitespace from logo so branding is large, clear, and visible
      processedLogo = processedLogo.trim({ threshold: 20 });
    } catch (_) {}

    if (!isPvc) {
      // For Stand 4x6: the template already has a luxury gold circle with a clean white interior.
      // Composite the trimmed logo directly without adding any artificial grey sticker border.
      logoBadge = await processedLogo
        .resize(Math.round(logoDiameter * 0.88), Math.round(logoDiameter * 0.88), { fit: 'inside' })
        .png()
        .toBuffer();
      const metaBadge = await sharp(logoBadge).metadata();
      logoActualWidth = metaBadge.width;
      logoActualHeight = metaBadge.height;
    } else {
      const innerSize = Math.round(logoDiameter * 0.85);
      const resizedLogo = await processedLogo
        .resize(innerSize, innerSize, { fit: 'inside' })
        .png()
        .toBuffer();

      const circleSvg = Buffer.from(`
        <svg width="${logoDiameter}" height="${logoDiameter}">
          <circle cx="${logoDiameter / 2}" cy="${logoDiameter / 2}" r="${logoDiameter / 2 - 1.5}" fill="white" stroke="#E2E8F0" stroke-width="2"/>
        </svg>
      `);

      logoBadge = await sharp(circleSvg)
        .composite([{ input: resizedLogo, gravity: 'center' }])
        .png()
        .toBuffer();
    }
  } else {
    // Beautiful brand monogram badge with gold gradient
    const initial = (businessName || 'B').trim().charAt(0).toUpperCase();
    const fontSize = Math.round(logoDiameter * 0.44);
    const monogramSvg = Buffer.from(`
      <svg width="${logoDiameter}" height="${logoDiameter}">
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="${logoDiameter / 2}" cy="${logoDiameter / 2}" r="${logoDiameter / 2 - 2}" fill="white" stroke="url(#goldGrad)" stroke-width="3"/>
        <text x="50%" y="54%" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${fontSize}" fill="#B45309" text-anchor="middle" dominant-baseline="middle">${initial}</text>
      </svg>
    `);
    logoBadge = await sharp(monogramSvg).png().toBuffer();
  }

  const logoLeft = Math.round(W * logoPctX - logoActualWidth / 2);
  const logoTop = Math.round(H * logoPctY - logoActualHeight / 2);

  const qrLeft = Math.round(W * qrPctX - qrSize / 2);
  const qrTop = Math.round(H * qrPctY - qrSize / 2);

  const finalOutputBuffer = await sharp(bgBuffer)
    .composite([
      { input: logoBadge, left: Math.max(0, logoLeft), top: Math.max(0, logoTop) },
      { input: qrComposite, left: Math.max(0, qrLeft), top: Math.max(0, qrTop) },
    ])
    .png()
    .toBuffer();

  if (outputPath) {
    if (!fs.existsSync(path.dirname(outputPath))) {
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    }
    await fs.promises.writeFile(outputPath, finalOutputBuffer);
  }

  return {
    buffer: finalOutputBuffer,
    width: W,
    height: H,
    logoCoords: { x: Math.round(logoPctX * 100), y: Math.round(logoPctY * 100) },
    logoSize: Math.round((logoDiameter / W) * 380),
    qrCoords: { x: Math.round(qrPctX * 100), y: Math.round(qrPctY * 100) },
    qrWidth: Math.round((qrSize / W) * 380),
  };
}
