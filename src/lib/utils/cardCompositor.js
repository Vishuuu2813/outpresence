import sharp from 'sharp';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { QRService } from '@/services/qrService.js';
import { connectDB } from '@/lib/mongodb.js';
import { UploadedAsset } from '@/models/UploadedAsset.js';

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
 * Load image as buffer from URL, data-uri, MongoDB UploadedAsset, or local path.
 */
export async function loadImageBuffer(source) {
  if (!source) return null;
  if (Buffer.isBuffer(source)) return source;

  if (typeof source === 'string' && source.startsWith('data:')) {
    const base64Data = source.split(',')[1];
    return Buffer.from(base64Data, 'base64');
  }

  // If local /uploads path (either relative or absolute URL containing /uploads/)
  if (typeof source === 'string' && source.includes('/uploads/')) {
    const rel = source.substring(source.indexOf('/uploads/')).split('?')[0];
    const local = resolveLocalPath(rel);
    if (local && fs.existsSync(local)) {
      return fs.promises.readFile(local);
    }
    // Fallback to MongoDB UploadedAsset so uploads survive ephemeral container redeploys
    const basename = path.basename(rel);
    if (basename) {
      try {
        await connectDB();
        const asset = await UploadedAsset.findOne({ filename: basename }).lean();
        if (asset?.data) {
          const buf = Buffer.isBuffer(asset.data) ? asset.data : Buffer.from(asset.data.buffer || asset.data);
          // Warm local disk cache asynchronously
          fs.promises.mkdir(uploadsDir, { recursive: true })
            .then(() => fs.promises.writeFile(path.join(uploadsDir, basename), buf))
            .catch(() => {});
          return buf;
        }
      } catch (err) {
        console.warn('UploadedAsset lookup notice in cardCompositor:', err.message);
      }
    }
  }

  if (typeof source === 'string' && (source.startsWith('http://') || source.startsWith('https://'))) {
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
 * Persist an upload buffer to both local disk (`uploads/`) and MongoDB `UploadedAsset`
 * so generated artwork survives Coolify/container redeploys.
 */
export async function persistUploadBuffer(filename, buffer, mimeType = 'image/png') {
  if (!filename || !buffer) return null;
  const safeName = path.basename(filename);
  const fullPath = path.join(uploadsDir, safeName);
  await fs.promises.mkdir(uploadsDir, { recursive: true });
  await fs.promises.writeFile(fullPath, buffer);
  try {
    await connectDB();
    await UploadedAsset.findOneAndUpdate(
      { filename: safeName },
      { filename: safeName, mimeType, size: buffer.length, data: buffer },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.warn('UploadedAsset persist notice:', err.message);
  }
  return `/uploads/${safeName}`;
}

/**
 * Finds the best compact pure-white connected component (circle medallion or square QR box)
 * inside a normalized search rectangle using 4-connected BFS flood fill.
 */
function findLargestWhiteComponent({
  data,
  width: W,
  height: H,
  channels,
  xMinPct,
  xMaxPct,
  yMinPct,
  yMaxPct,
  minPixels = 45,
  maxWidthPct = 0.55,
  maxHeightPct = 0.50,
}) {
  const x0 = Math.max(0, Math.round(W * xMinPct));
  const x1 = Math.min(W - 1, Math.round(W * xMaxPct));
  const y0 = Math.max(0, Math.round(H * yMinPct));
  const y1 = Math.min(H - 1, Math.round(H * yMaxPct));

  const isPureWhite = (x, y) => {
    const idx = (y * W + x) * channels;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r > 222 && g > 222 && b > 222 && maxC - minC < 30;
  };

  const visited = new Uint8Array(W * H);
  let bestCompact = null;
  let bestFallback = null;

  const queueX = new Int32Array((x1 - x0 + 1) * (y1 - y0 + 1));
  const queueY = new Int32Array((x1 - x0 + 1) * (y1 - y0 + 1));

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const flat = y * W + x;
      if (visited[flat] || !isPureWhite(x, y)) continue;

      let head = 0;
      let tail = 0;
      queueX[tail] = x;
      queueY[tail] = y;
      tail++;
      visited[flat] = 1;

      let count = 0;
      let minX = x, maxX = x, minY = y, maxY = y;
      let sumX = 0, sumY = 0;

      while (head < tail) {
        const cx = queueX[head];
        const cy = queueY[head];
        head++;
        count++;
        sumX += cx;
        sumY += cy;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        // 4-connected neighbors within search zone
        if (cx + 1 <= x1) {
          const nf = cy * W + (cx + 1);
          if (!visited[nf] && isPureWhite(cx + 1, cy)) {
            visited[nf] = 1;
            queueX[tail] = cx + 1;
            queueY[tail] = cy;
            tail++;
          }
        }
        if (cx - 1 >= x0) {
          const nf = cy * W + (cx - 1);
          if (!visited[nf] && isPureWhite(cx - 1, cy)) {
            visited[nf] = 1;
            queueX[tail] = cx - 1;
            queueY[tail] = cy;
            tail++;
          }
        }
        if (cy + 1 <= y1) {
          const nf = (cy + 1) * W + cx;
          if (!visited[nf] && isPureWhite(cx, cy + 1)) {
            visited[nf] = 1;
            queueX[tail] = cx;
            queueY[tail] = cy + 1;
            tail++;
          }
        }
        if (cy - 1 >= y0) {
          const nf = (cy - 1) * W + cx;
          if (!visited[nf] && isPureWhite(cx, cy - 1)) {
            visited[nf] = 1;
            queueX[tail] = cx;
            queueY[tail] = cy - 1;
            tail++;
          }
        }
      }

      if (count < minPixels) continue;

      const boxW = maxX - minX + 1;
      const boxH = maxY - minY + 1;
      // Ignore full-bleed white page background that fills nearly the whole search region
      if (boxW > W * maxWidthPct || boxH > H * maxHeightPct) continue;

      const aspect = Math.min(boxW, boxH) / Math.max(boxW, boxH);
      const fillRatio = count / (boxW * boxH);

      const candidate = {
        count,
        pctX: (((minX + maxX) / 2) / W) * 100,
        pctY: (((minY + maxY) / 2) / H) * 100,
        centroidPctX: (sumX / count / W) * 100,
        centroidPctY: (sumY / count / H) * 100,
        widthPct: (boxW / W) * 100,
        heightPct: (boxH / H) * 100,
        aspect,
        fillRatio,
      };

      // Prefer compact circular (fillRatio ~0.78) or square (fillRatio ~0.95) placeholders
      if (aspect >= 0.62 && fillRatio >= 0.48) {
        if (!bestCompact || candidate.count > bestCompact.count) {
          bestCompact = candidate;
        }
      }
      if (!bestFallback || candidate.count > bestFallback.count) {
        bestFallback = candidate;
      }
    }
  }

  return bestCompact || bestFallback;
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

    const W = info.width;
    const H = info.height;
    const channels = info.channels;

    if (!isPvc) {
      // 4x6 Stand:
      // Logo search zone covers the full top header band (top-center OR top-left medallion)
      const logo = findLargestWhiteComponent({
        data,
        width: W,
        height: H,
        channels,
        xMinPct: 0.08,
        xMaxPct: 0.92,
        yMinPct: 0.02,
        yMaxPct: 0.32,
        minPixels: 180,
        maxWidthPct: 0.45,
        maxHeightPct: 0.30,
      });

      // QR search zone: middle-right / center-right white square container
      const qr = findLargestWhiteComponent({
        data,
        width: W,
        height: H,
        channels,
        xMinPct: 0.42,
        xMaxPct: 0.97,
        yMinPct: 0.30,
        yMaxPct: 0.82,
        minPixels: 500,
        maxWidthPct: 0.56,
        maxHeightPct: 0.46,
      });

      return { logo, qr };
    }

    // CR80 PVC Card:
    const logo = findLargestWhiteComponent({
      data,
      width: W,
      height: H,
      channels,
      xMinPct: 0.04,
      xMaxPct: 0.44,
      yMinPct: 0.08,
      yMaxPct: 0.72,
      minPixels: 120,
      maxWidthPct: 0.38,
      maxHeightPct: 0.65,
    });

    const qr = findLargestWhiteComponent({
      data,
      width: W,
      height: H,
      channels,
      xMinPct: 0.54,
      xMaxPct: 0.97,
      yMinPct: 0.14,
      yMaxPct: 0.88,
      minPixels: 400,
      maxWidthPct: 0.48,
      maxHeightPct: 0.78,
    });

    return { logo, qr };
  } catch (err) {
    console.warn('Region detection notice:', err.message);
    return { logo: null, qr: null };
  }
}

/**
 * Intelligent Stand and Card Artwork Compositor
 * Seamlessly bakes a working, scannable assigned QR code and circular business logo into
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

  // Smart detect white placeholder regions using connected components
  const detected = await detectCardRegions(bgBuffer, format);

  // Coordinate prioritization:
  // 1. Explicit user coordinates if supplied
  // 2. Auto-detected white placeholder center
  // 3. Calibrated standard layout defaults (top-center circular medallion + middle-right QR box)
  const defaultLogoPctX = isPvc ? 19.0 : 50.0;
  const defaultLogoPctY = isPvc ? 36.0 : 13.0;
  const defaultQrPctX = isPvc ? 78.0 : 73.5;
  const defaultQrPctY = isPvc ? 52.0 : 56.0;

  const logoPctX = (coordinates?.logoX ?? detected.logo?.pctX ?? defaultLogoPctX) / 100;
  const logoPctY = (coordinates?.logoY ?? detected.logo?.pctY ?? defaultLogoPctY) / 100;

  const qrPctX = (coordinates?.qrX ?? detected.qr?.pctX ?? defaultQrPctX) / 100;
  const qrPctY = (coordinates?.qrY ?? detected.qr?.pctY ?? defaultQrPctY) / 100;

  const clientWidth = 380;
  const scale = W / clientWidth;

  let qrActualSize;
  if (coordinates?.qrWidth) {
    qrActualSize = Math.round(coordinates.qrWidth * scale);
  } else if (detected.qr?.widthPct && detected.qr?.heightPct) {
    const detectedQrPx = Math.min((detected.qr.widthPct / 100) * W, (detected.qr.heightPct / 100) * H);
    const minQr = Math.round(isPvc ? H * 0.38 : W * 0.25);
    const maxQr = Math.round(isPvc ? H * 0.62 : W * 0.42);
    qrActualSize = Math.max(minQr, Math.min(maxQr, Math.round(detectedQrPx * 0.90)));
  } else {
    qrActualSize = Math.round(isPvc ? H * 0.50 : W * 0.34);
  }
  const qrSize = Math.max(64, qrActualSize);

  let logoActualSize;
  if (coordinates?.logoSize) {
    logoActualSize = Math.round(coordinates.logoSize * scale);
  } else if (detected.logo?.widthPct && detected.logo?.heightPct) {
    const detectedLogoPx = Math.min((detected.logo.widthPct / 100) * W, (detected.logo.heightPct / 100) * H);
    const minLogo = Math.round(isPvc ? W * 0.14 : W * 0.16);
    const maxLogo = Math.round(isPvc ? W * 0.28 : W * 0.30);
    logoActualSize = Math.max(minLogo, Math.min(maxLogo, Math.round(detectedLogoPx * 0.94)));
  } else {
    logoActualSize = Math.round(isPvc ? W * 0.18 : W * 0.22);
  }
  const logoDiameter = Math.max(44, logoActualSize);

  // 1. Generate real working assigned QR Code
  const qrPngBuffer = await QRCode.toBuffer(qrDestinationUrl, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: qrSize,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  // Center OutPresence brand logo badge inside QR
  const badgeSize = Math.max(18, Math.round(qrSize * 0.22));
  const opBadgePng = await QRService.buildCenterBrandBadge(badgeSize);

  const qrComposite = await sharp(qrPngBuffer)
    .composite([{ input: opBadgePng, gravity: 'center' }])
    .png()
    .toBuffer();

  // 2. Prepare crisp Circular Business Logo Badge (always clipped cleanly to a true circle)
  let logoBadge = null;
  const logoBuffer = await loadImageBuffer(logoPath);

  if (logoBuffer) {
    const logoMeta = await sharp(logoBuffer).metadata();
    const aspect = (logoMeta.width || 1) / (logoMeta.height || 1);
    const isNearlySquare = aspect >= 0.78 && aspect <= 1.28;

    let squareLogoPng;
    if (isNearlySquare) {
      // Fill the circular medallion edge-to-edge so square/dark brand logos have zero corners sticking out
      squareLogoPng = await sharp(logoBuffer)
        .resize(logoDiameter, logoDiameter, { fit: 'cover', position: 'centre' })
        .ensureAlpha()
        .png()
        .toBuffer();
    } else {
      // Wide/tall wordmarks: keep full mark readable on a clean white circular backing
      const innerSize = Math.round(logoDiameter * 0.82);
      const fitted = await sharp(logoBuffer)
        .resize(innerSize, innerSize, { fit: 'inside' })
        .png()
        .toBuffer();
      const whiteBacking = Buffer.from(
        `<svg width="${logoDiameter}" height="${logoDiameter}"><rect width="${logoDiameter}" height="${logoDiameter}" fill="#FFFFFF"/></svg>`
      );
      squareLogoPng = await sharp(whiteBacking)
        .composite([{ input: fitted, gravity: 'center' }])
        .ensureAlpha()
        .png()
        .toBuffer();
    }

    const radius = logoDiameter / 2;
    const circleMask = Buffer.from(
      `<svg width="${logoDiameter}" height="${logoDiameter}"><circle cx="${radius}" cy="${radius}" r="${Math.max(1, radius - 0.5)}" fill="#FFFFFF"/></svg>`
    );

    logoBadge = await sharp(squareLogoPng)
      .composite([{ input: circleMask, blend: 'dest-in' }])
      .png()
      .toBuffer();
  } else {
    // Beautiful circular brand monogram badge with gold gradient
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

  const logoLeft = Math.round(W * logoPctX - logoDiameter / 2);
  const logoTop = Math.round(H * logoPctY - logoDiameter / 2);

  const qrLeft = Math.round(W * qrPctX - qrSize / 2);
  const qrTop = Math.round(H * qrPctY - qrSize / 2);

  const finalOutputBuffer = await sharp(bgBuffer)
    .composite([
      { input: logoBadge, left: Math.max(0, Math.min(W - logoDiameter, logoLeft)), top: Math.max(0, Math.min(H - logoDiameter, logoTop)) },
      { input: qrComposite, left: Math.max(0, Math.min(W - qrSize, qrLeft)), top: Math.max(0, Math.min(H - qrSize, qrTop)) },
    ])
    .png()
    .toBuffer();

  if (outputPath) {
    await persistUploadBuffer(path.basename(outputPath), finalOutputBuffer, 'image/png');
  }

  return {
    buffer: finalOutputBuffer,
    width: W,
    height: H,
    logoCoords: { x: Math.round(logoPctX * 1000) / 10, y: Math.round(logoPctY * 1000) / 10 },
    logoSize: Math.round((logoDiameter / W) * 380),
    qrCoords: { x: Math.round(qrPctX * 1000) / 10, y: Math.round(qrPctY * 1000) / 10 },
    qrWidth: Math.round((qrSize / W) * 380),
  };
}
