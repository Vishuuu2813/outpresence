import QRCode from 'qrcode';
import sharp from 'sharp';
import { ENV } from '@/lib/env.js';

const GOOGLE_G_SVG = `
  <circle cx="12" cy="12" r="11.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="0.8" />
  <path fill="#4285F4" d="M17.5 12.2c0-.5-.04-1-.13-1.5H12v2.8h3.1c-.13.7-.55 1.4-1.16 1.8v1.5h1.9c1.1-1 1.7-2.6 1.7-4.6z"/>
  <path fill="#34A853" d="M12 18c1.6 0 3-.5 4-1.4l-1.9-1.5c-.5.4-1.2.6-2.1.6-1.6 0-3-1.1-3.5-2.5H6.5v1.6C7.5 16.7 9.6 18 12 18z"/>
  <path fill="#FBBC05" d="M8.5 13.2c-.1-.4-.2-.8-.2-1.2s.1-.8.2-1.2V9.2H6.5C6.2 9.8 6 10.9 6 12s.2 2.2.5 2.8l2-1.6z"/>
  <path fill="#EA4335" d="M12 8.3c.9 0 1.7.3 2.3.9l1.7-1.7C15 6.6 13.6 6 12 6 9.6 6 7.5 7.3 6.5 9.2l2 1.6c.5-1.4 1.9-2.5 3.5-2.5z"/>
`;

export class QRService {
  /**
   * Generates the dynamic public profile URL for QR or NFC assets.
   */
  static getProfileUrl(slug, source = 'qr') {
    const domain = ENV.PUBLIC_PROFILE_DOMAIN || ENV.CLIENT_URL || 'https://fuserank.fuseonestudios.com';
    const baseUrl = domain.replace(/\/$/, '');
    return `${baseUrl}/p/${slug}?src=${source}`;
  }

  /**
   * Generates a high-res PNG Buffer with a centered Google 'G' icon badge.
   */
  static async generatePngBuffer(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr');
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

    if (options.withGoogleLogo !== false) {
      const gSize = Math.max(24, Math.round(width * 0.22));
      const badgeSvg = Buffer.from(`
        <svg width="${gSize}" height="${gSize}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          ${GOOGLE_G_SVG}
        </svg>
      `);

      return sharp(rawQrBuffer)
        .composite([{ input: badgeSvg, gravity: 'center' }])
        .png()
        .toBuffer();
    }

    return rawQrBuffer;
  }

  /**
   * Generates an SVG string representation with a centered Google 'G' vector badge.
   */
  static async generateSvg(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr');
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

    if (options.withGoogleLogo !== false) {
      const viewBoxMatch = svgString.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/i);
      if (viewBoxMatch) {
        const totalW = parseFloat(viewBoxMatch[1]);
        const center = totalW / 2;
        const badgeSize = totalW * 0.22;
        const scale = badgeSize / 24;
        const offset = center - (badgeSize / 2);

        const badgeGroup = `
          <g id="google-logo-badge" transform="translate(${offset.toFixed(2)}, ${offset.toFixed(2)}) scale(${scale.toFixed(4)})">
            ${GOOGLE_G_SVG}
          </g>
        `;
        svgString = svgString.replace('</svg>', `${badgeGroup}</svg>`);
      }
    }

    return { url, svgString };
  }

  /**
   * Generates a PNG Data URL with a centered Google 'G' badge for immediate preview.
   */
  static async generatePngDataUrl(slug, options = {}) {
    const url = this.getProfileUrl(slug, options.source || 'qr');
    const buffer = await this.generatePngBuffer(slug, options);
    return {
      url,
      dataUrl: `data:image/png;base64,${buffer.toString('base64')}`,
    };
  }
}

