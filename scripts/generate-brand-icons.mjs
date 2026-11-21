import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const SRC_PATH = path.join(process.cwd(), 'Logo 4k.jpg.jpeg');
const PUB_DIR = path.join(process.cwd(), 'public');
const ICONS_DIR = path.join(PUB_DIR, 'icons');

async function generateBrandIcons() {
  if (!fs.existsSync(SRC_PATH)) {
    throw new Error(`Source logo not found at ${SRC_PATH}`);
  }

  fs.mkdirSync(ICONS_DIR, { recursive: true });

  const W = 1024;
  const H = 1024;
  const { data } = await sharp(SRC_PATH)
    .resize(W, H, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);
  const visited = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx) => {
    const o = idx * 4;
    const r = pixels[o];
    const g = pixels[o + 1];
    const b = pixels[o + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    return min >= 236 && max - min <= 20;
  };

  const seed = (x, y) => {
    const idx = y * W + x;
    if (!visited[idx] && isBgWhite(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < W; x++) {
    seed(x, 0);
    seed(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    seed(0, y);
    seed(W - 1, y);
  }
  // Also flood interior oval inside the 'O'
  seed(Math.floor(W / 2), Math.floor(H / 2));

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % W;
    const cy = Math.floor(cur / W);
    if (cx > 0) seed(cx - 1, cy);
    if (cx < W - 1) seed(cx + 1, cy);
    if (cy > 0) seed(cx, cy - 1);
    if (cy < H - 1) seed(cx, cy + 1);
  }

  for (let i = 0; i < W * H; i++) {
    if (visited[i]) pixels[i * 4 + 3] = 0;
  }

  // Smooth 1px perimeter anti-aliasing
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (visited[i]) continue;
      if (visited[i - 1] || visited[i + 1] || visited[i - W] || visited[i + W]) {
        const o = i * 4;
        const lum = (pixels[o] + pixels[o + 1] + pixels[o + 2]) / 3;
        if (lum > 220) {
          pixels[o + 3] = Math.round(pixels[o + 3] * Math.max(0.15, (255 - lum) / 40));
        }
      }
    }
  }

  const trimmed = await sharp(pixels, { raw: { width: W, height: H, channels: 4 } })
    .trim()
    .png()
    .toBuffer();

  const masterTransparent = await sharp(trimmed)
    .resize(960, 960, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const masterSolid = await sharp(SRC_PATH)
    .resize(1024, 1024, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toBuffer();

  await Promise.all([
    fs.promises.writeFile(path.join(PUB_DIR, 'logo-transparent.png'), masterTransparent),
    fs.promises.writeFile(path.join(ICONS_DIR, 'icon-1024x1024.png'), masterTransparent),
    sharp(masterTransparent).resize(512, 512).png().toFile(path.join(PUB_DIR, 'logo.png')),
    sharp(masterTransparent).resize(32, 32).png().toFile(path.join(PUB_DIR, 'favicon.png')),
    sharp(masterSolid).resize(180, 180).png().toFile(path.join(ICONS_DIR, 'apple-touch-icon.png')),
    sharp(masterTransparent)
      .resize(1200, 630, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toFile(path.join(ICONS_DIR, 'og-logo.png')),
  ]);

  const sizes = [16, 32, 48, 64, 72, 96, 128, 144, 152, 180, 192, 256, 384, 512];
  await Promise.all(
    sizes.map((s) => {
      const prefix = s <= 64 ? 'favicon-' : 'icon-';
      const fname = `${prefix}${s}x${s}.png`;
      return sharp(masterTransparent)
        .resize(s, s, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toFile(path.join(ICONS_DIR, fname));
    })
  );

  // Multi-resolution Windows .ico (16x16, 32x32, 48x48 PNG-packed ICO)
  const icoSizes = [16, 32, 48];
  const icoPngs = await Promise.all(
    icoSizes.map((s) => sharp(masterTransparent).resize(s, s).png().toBuffer())
  );
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(icoPngs.length, 4);

  const entries = [];
  let offset = 6 + 16 * icoPngs.length;
  icoPngs.forEach((buf, idx) => {
    const s = icoSizes[idx];
    const e = Buffer.alloc(16);
    e.writeUInt8(s, 0);
    e.writeUInt8(s, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buf.length;
    entries.push(e);
  });

  await fs.promises.writeFile(path.join(PUB_DIR, 'favicon.ico'), Buffer.concat([header, ...entries, ...icoPngs]));
  console.log('Generated all brand icons and multi-size favicon.ico');
}

generateBrandIcons().catch((err) => {
  console.error(err);
  process.exit(1);
});
