import fs from 'fs/promises';
import path from 'path';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { resolvePublicOrigin } from '@/lib/env.js';

const LOGO_PATH = path.resolve(process.cwd(), 'public', 'logo-transparent.png');
const FALLBACK_ICON_PATH = path.resolve(process.cwd(), 'public', 'icons', 'icon-192x192.png');

let _rawLogoPromise = null;
let _svgLogoDataUriPromise = null;

async function getRawLogoBuffer() {
  if (!_rawLogoPromise) {
    _rawLogoPromise = fs
      .readFile(LOGO_PATH)
      .catch(() => fs.readFile(FALLBACK_ICON_PATH))
      .catch(() => null);
  }
  return _rawLogoPromise;
}

async function getCompactLogoDataUri() {
  if (!_svgLogoDataUriPromise) {
    _svgLogoDataUriPromise = (async () => {
      const raw = await getRawLogoBuffer();
      if (!raw) return '';
      const compact = await sharp(raw)
        .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      return `data:image/png;base64,${compact.toString('base64')}`;
    })();
  }
  return _svgLogoDataUriPromise;
}

// Crisp fallback vector badge if public logo files are missing on disk
const FALLBACK_OP_SVG = `
  <circle cx="12" cy="12" r="11.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="0.8" />
  <circle cx="12" cy="12" r="6.5" fill="none" stroke="#1B66F0" stroke-width="2.4" />
  <circle cx="12" cy="12" r="2.2" fill="#0F172A" />
`;

export class QRService {
  /**
   * Generates the dynamic public profile URL for QR or NFC assets.
   */
  static getProfileUrl(slug, source = 'qr', reqOrOrigin = null) {
    const baseUrl =
      typeof reqOrOrigin === 'string' && reqOrOrigin.trim()
        ? reqOrOrigin.trim().replace(/\/+$/, '')
        : resolvePublicOrigin(reqOrOrigin);
    return `${baseUrl}/p/${slug}?src=${source}`;
  }

  /**
   * Builds a circular white-backed OutPresence logo badge sized cleanly for QR centers.
   */
  static async buildCenterBrandBadge(badgeSize) {
    const size = Math.max(24, Math.round(badgeSize));
    const circleSvg = Buffer.from(`
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="11.2" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="0.9" />
      </svg>
    `);

    const rawLogo = await getRawLogoBuffer();
    if (!rawLogo) {
      return Buffer.from(`
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          ${FALLBACK_OP_SVG}
        </svg>
      `);
    }

    const innerSize = Math.max(14, Math.round(size * 0.7));
    const resizedLogo = await sharp(rawLogo)
      .resize(innerSize, innerSize, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toBuffer();

    return sharp(circleSvg)
      .composite([{ input: resizedLogo, gravity: 'center' }])
      .png()
      .toBuffer();
  }

  /**
   * Generates a high-res PNG Buffer with a centered OutPresence logo badge.
   */
  static async generatePngBuffer(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr', options.req || options.origin || null);
    const width = options.width || (options.scale ? options.scale * 40 : 800);

    // Error correction level 'H' (~30% recovery) ensures 100% scan reliability with center badge
    const rawQrBuffer = await QRCode.toBuffer(url, {
      errorCorrectionLevel: 'H',
      margin: options.margin !== undefined ? options.margin : 2,
      width,
      color: {
        dark: options.darkColor || '#0F172A',
        light: options.lightColor || '#FFFFFF',
      },
    });

    if (options.withGoogleLogo !== false && options.withBrandLogo !== false) {
      const badgeSize = Math.max(24, Math.round(width * 0.22));
      const badgePng = await this.buildCenterBrandBadge(badgeSize);

      return sharp(rawQrBuffer)
        .composite([{ input: badgePng, gravity: 'center' }])
        .png()
        .toBuffer();
    }

    return rawQrBuffer;
  }

  /**
   * Generates an SVG string representation with a centered OutPresence logo badge.
   */
  static async generateSvg(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr', options.req || options.origin || null);
    let svgString = await QRCode.toString(url, {
      type: 'svg',
      errorCorrectionLevel: 'H',
      margin: options.margin !== undefined ? options.margin : 2,
      color: {
        dark: options.darkColor || '#0F172A',
        light: options.lightColor || '#FFFFFF',
      },
      width: options.width || 400,
    });

    if (options.withGoogleLogo !== false && options.withBrandLogo !== false) {
      const viewBoxMatch = svgString.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/i);
      if (viewBoxMatch) {
        const totalW = parseFloat(viewBoxMatch[1]);
        const center = totalW / 2;
        const badgeSize = totalW * 0.22;
        const offset = center - badgeSize / 2;
        const logoDataUri = await getCompactLogoDataUri();

        if (logoDataUri) {
          const innerSize = badgeSize * 0.72;
          const innerOffset = center - innerSize / 2;
          const r = (badgeSize / 2) * 0.94;
          const strokeW = Math.max(0.2, badgeSize * 0.035);
          const badgeGroup = `
            <g id="outpresence-logo-badge">
              <circle cx="${center.toFixed(2)}" cy="${center.toFixed(2)}" r="${r.toFixed(2)}" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="${strokeW.toFixed(2)}" />
              <image href="${logoDataUri}" x="${innerOffset.toFixed(2)}" y="${innerOffset.toFixed(2)}" width="${innerSize.toFixed(2)}" height="${innerSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet" />
            </g>
          `;
          svgString = svgString.replace('</svg>', `${badgeGroup}</svg>`);
        } else {
          const scale = badgeSize / 24;
          const badgeGroup = `
            <g id="outpresence-logo-badge" transform="translate(${offset.toFixed(2)}, ${offset.toFixed(2)}) scale(${scale.toFixed(4)})">
              ${FALLBACK_OP_SVG}
            </g>
          `;
          svgString = svgString.replace('</svg>', `${badgeGroup}</svg>`);
        }
      }
    }

    return { url, svgString };
  }

  /**
   * Generates a PNG Data URL with a centered OutPresence logo badge for immediate preview.
   */
  static async generatePngDataUrl(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr', options.req || options.origin || null);
    const buffer = await this.generatePngBuffer(slug, options);
    return {
      url,
      dataUrl: `data:image/png;base64,${buffer.toString('base64')}`,
    };
  }
}
