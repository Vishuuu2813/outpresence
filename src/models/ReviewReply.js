import mongoose from 'mongoose';

const reviewReplySchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    reviewerName: {
      type: String,
      default: 'Customer',
      trim: true,
      maxlength: 120,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    reviewText: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      maxlength: 3000,
    },
    tone: {
      type: String,
      enum: ['warm', 'empathetic', 'professional', 'hinglish'],
      default: 'warm',
    },
    language: {
      type: String,
      enum: ['english', 'hinglish', 'hindi'],
      default: 'english',
    },
    generatedReply: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['drafted', 'copied', 'queued_auto', 'published'],
      default: 'drafted',
      index: true,
    },
    source: {
      type: String,
      enum: ['manual', 'google_sync'],
      default: 'manual',
    },
    externalReviewId: {
      type: String,
      default: '',
      trim: true,
    },
    copiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reviewReplySchema.index({ businessId: 1, createdAt: -1 });
reviewReplySchema.index({ businessId: 1, externalReviewId: 1 });

export const ReviewReply =
  mongoose.models.ReviewReply || mongoose.model('ReviewReply', reviewReplySchema);
