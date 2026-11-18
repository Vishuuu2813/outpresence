import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      enum: ['starter', 'growth', 'business'],
      lowercase: true,
    },
    priceMonthly: {
      type: Number,
      required: true, // in INR (e.g. 249, 499, 999)
    },
    description: {
      type: String,
      default: '',
    },
    features: {
      aiDraftLimitMonthly: { type: Number, default: 100 },
      maxPhotos: { type: Number, default: 10 },
      customDesignEnabled: { type: Boolean, default: false },
      analyticsDepthDays: { type: Number, default: 30 },
      printTemplatesEnabled: { type: Boolean, default: true },
      qrCustomization: { type: Boolean, default: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Plan = mongoose.models.Plan || mongoose.model('Plan', planSchema);
