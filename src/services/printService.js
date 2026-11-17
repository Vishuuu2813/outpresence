/**
 * Print specifications and template layouts adhering to 06_QR_NFC_PRINT.md
 */
export const PRINT_SPECIFICATIONS = {
  acrylic_stand: {
    id: 'acrylic_stand',
    name: 'Premium Acrylic Desk Stand',
    widthMm: 105,
    heightMm: 148, // A6 format
    bleedMm: 3,
    safeZoneMm: 5,
    description: 'Flagship commercial desk stand with dominant business branding and NFC zone.',
  },
  pvc_card: {
    id: 'pvc_card',
    name: 'Standard PVC Tap Card',
    widthMm: 85.6,
    heightMm: 53.98, // Standard CR80 credit card size
    bleedMm: 2,
    safeZoneMm: 4,
    description: 'Pocket and counter NFC tap card with high-density QR code.',
  },
  qr_sticker: {
    id: 'qr_sticker',
    name: 'Round/Square Window & Table Sticker',
    widthMm: 80,
    heightMm: 80,
    bleedMm: 3,
    safeZoneMm: 4,
    description: 'Durable adhesive decal for counter registers, tables, and entrance doors.',
  },
  table_tent_a5: {
    id: 'table_tent_a5',
    name: 'A5 Table Tent / Board',
    widthMm: 148,
    heightMm: 210,
    bleedMm: 3,
    safeZoneMm: 6,
    description: 'High visibility counter board or table tent display.',
  },
};

export class PrintService {
  static getTemplates() {
    return Object.values(PRINT_SPECIFICATIONS);
  }

  static getLayoutConfig(formatId, business, profile, qrDataUrl) {
    const spec = PRINT_SPECIFICATIONS[formatId] || PRINT_SPECIFICATIONS.acrylic_stand;
    return {
      spec,
      branding: {
        businessName: business.name,
        tagline: business.tagline || 'Experience & Reviews',
        category: business.category,
        accentColor: profile?.branding?.accentColor || '#0F172A',
        logoUrl: profile?.branding?.logoUrl || '',
      },
      cta: {
        headline: 'Tap or Scan to Connect',
        subtext: 'Leave a genuine review & explore our services',
      },
      nfcIndicator: {
        enabled: true,
        text: 'NFC Contactless Tap',
      },
      fuseRankBranding: {
        text: 'Powered by FuseRank',
        fontSizePt: 7,
      },
      fuseOneBranding: {
        text: 'Powered by FuseRank',
        fontSizePt: 7,
      },
      qrDataUrl,
    };
  }
}
