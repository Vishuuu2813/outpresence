import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: 250,
    },
    slug: {
      type: String,
      required: [true, 'Business slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    previousSlugs: {
      type: [String],
      default: [],
      index: true,
    },
    qrPermanentId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
      trim: true,
    },
    businessCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      default: 'restaurant',
      index: true,
    },
    description: {
      type: String,
      default: '',
      maxlength: 5000,
    },
    tagline: {
      type: String,
      default: '',
      maxlength: 500,
    },
    logoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    whatsapp: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      zip: { type: String, default: '' },
      country: { type: String, default: 'India' },
      fullAddress: { type: String, default: '' },
    },
    locationCoords: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      googleMapsUrl: { type: String, default: '' },
    },
    openingHours: [
      {
        day: { type: String, required: true },
        open: { type: String, default: '09:00 AM' },
        close: { type: String, default: '10:00 PM' },
        isClosed: { type: Boolean, default: false },
      },
    ],
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    googleReviewUrl: {
      type: String,
      default: '',
      trim: true,
    },
    qrRedirectMode: {
      type: String,
      enum: ['smart_review', 'direct_google', 'whatsapp', 'website', 'custom'],
      default: 'smart_review',
    },
    customRedirectUrl: {
      type: String,
      default: '',
      trim: true,
    },
    reviewKeywords: {
      type: [String],
      default: [],
    },
    reviewSettings: {
      languages: {
        type: [String],
        default: ['hinglish', 'english', 'hindi'],
      },
      rotationDays: {
        type: Number,
        default: 14,
      },
      maxWords: {
        type: Number,
        default: 50,
      },
      defaultLanguage: {
        type: String,
        default: 'hinglish',
      },
    },
    googlePlaces: {
      placeId: { type: String, default: '', trim: true },
      rating: { type: Number, default: null },
      userRatingCount: { type: Number, default: 0 },
      mapsUri: { type: String, default: '', trim: true },
      lastSyncedAt: { type: Date, default: null },
      syncSource: { type: String, default: '' },
      reviews: [
        {
          authorName: { type: String, default: 'Guest' },
          authorPhotoUrl: { type: String, default: '' },
          rating: { type: Number, default: 5 },
          text: { type: String, default: '' },
          relativeTime: { type: String, default: '' },
          publishTime: { type: String, default: '' },
          googleReviewName: { type: String, default: '' },
        },
      ],
    },
    replySettings: {
      autoReplyEnabled: { type: Boolean, default: false },
      autoReplyMinStars: { type: Number, default: 4 },
      defaultTone: { type: String, default: 'warm' },
      defaultLanguage: { type: String, default: 'english' },
      brandSignature: { type: String, default: '', trim: true },
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

businessSchema.index({ createdAt: -1 });
businessSchema.index({ isActive: 1, createdAt: -1 });

businessSchema.pre('validate', function () {
  if (!this.qrPermanentId) {
    const hex = (this._id || new mongoose.Types.ObjectId()).toString().slice(-8);
    this.qrPermanentId = `qr_${hex}`;
  }
  if (!this.businessCode) {
    const shortCode = (this._id || new mongoose.Types.ObjectId()).toString().slice(-6).toUpperCase();
    this.businessCode = `BIZ-${shortCode}`;
  }
});

export const Business = mongoose.models.Business || mongoose.model('Business', businessSchema);
