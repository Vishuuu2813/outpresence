import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      default: 'editorial_clean',
    },
    branding: {
      accentColor: { type: String, default: '#0F172A' },
      logoUrl: { type: String, default: '' },
      coverImageUrl: { type: String, default: '' },
      typographyPreset: { type: String, default: 'inter' },
    },
    sectionsConfig: {
      hero: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        ctaText: { type: String, default: 'Share Your Experience' },
      },
      about: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'Our Story' },
        content: { type: String, default: '' },
        highlights: [{ type: String }],
      },
      services: {
        enabled: { type: Boolean, default: false },
        title: { type: String, default: 'Services & Offerings' },
        items: [
          {
            name: { type: String, default: '' },
            price: { type: String, default: '' },
            description: { type: String, default: '' },
            image: { type: String, default: '' },
          },
        ],
      },
      productsMenu: {
        enabled: { type: Boolean, default: false },
        title: { type: String, default: 'Featured Specialties' },
        items: [
          {
            name: { type: String, default: '' },
            price: { type: String, default: '' },
            description: { type: String, default: '' },
            image: { type: String, default: '' },
            isSpecial: { type: Boolean, default: false },
          },
        ],
      },
      gallery: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'Atmosphere & Moments' },
        images: [
          {
            url: { type: String, default: '' },
            caption: { type: String, default: '' },
          },
        ],
      },
      quickActions: {
        enabled: { type: Boolean, default: true },
        showWhatsapp: { type: Boolean, default: true },
        showCall: { type: Boolean, default: true },
        showDirections: { type: Boolean, default: true },
        showInstagram: { type: Boolean, default: true },
        showWebsite: { type: Boolean, default: true },
      },
      locationHours: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'Visit Us' },
      },
      reviewAssistant: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'Share Your Genuine Experience' },
        subtitle: {
          type: String,
          default: 'Help others discover us by expressing your authentic visit in your own words.',
        },
        buttonText: { type: String, default: 'Write a Review' },
        promptGuidance: {
          type: String,
          default: 'Mention what you enjoyed, the service, or your favorite item.',
        },
      },
    },
    customDesign: {
      isCustom: { type: Boolean, default: false },
      customCssVars: {
        type: Map,
        of: String,
        default: {},
      },
      htmlTemplate: { type: String, default: '' },
      cssStyles: { type: String, default: '' },
      jsScript: { type: String, default: '' },
    },
    cardDesign: {
      isCustomHtml: { type: Boolean, default: false },
      formatPreset: { type: String, default: 'acrylic_stand' },
      widthMm: { type: Number, default: 105 },
      heightMm: { type: Number, default: 148 },
      bleedMm: { type: Number, default: 3 },
      orientation: { type: String, default: 'portrait' },
      htmlTemplate: { type: String, default: '' },
      cssStyles: { type: String, default: '' },
      qrLayout: { type: mongoose.Schema.Types.Mixed, default: null },
    },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      ogImageUrl: { type: String, default: '' },
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
