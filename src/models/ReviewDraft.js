import mongoose from 'mongoose';

const reviewDraftSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    originalFeedback: {
      type: String,
      required: false,
      default: 'Auto-suggested 5-Star SEO Review',
      trim: true,
      maxlength: 1000,
    },
    generatedDraft: {
      type: String,
      required: true,
      trim: true,
    },
    isAutoSuggested: {
      type: Boolean,
      default: false,
    },
    characterCount: {
      type: Number,
      default: 0,
    },
    fingerprintHash: {
      type: String,
      default: '',
      index: true,
    },
    visitorIpHash: {
      type: String,
      default: '',
    },
    ratingHint: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    copiedAt: {
      type: Date,
      default: null,
    },
    openedGoogleAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reviewDraftSchema.index({ businessId: 1, createdAt: -1 });
// For the rotation/dedup query: businessId + createdAt
reviewDraftSchema.index({ businessId: 1, createdAt: 1 });
// TTL: auto-expire drafts after 180 days to keep the collection lean
reviewDraftSchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 });

export const ReviewDraft =
  mongoose.models.ReviewDraft || mongoose.model('ReviewDraft', reviewDraftSchema);
