import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
      index: true,
      enum: [
        'profile_view',
        'qr_visit',
        'whatsapp_click',
        'phone_click',
        'instagram_click',
        'website_click',
        'directions_click',
        'review_assistant_open',
        'review_feedback_submitted',
        'review_draft_generated',
        'google_review_link_click',
      ],
    },
    source: {
      type: String,
      enum: ['qr', 'nfc', 'direct', 'referral', 'unknown'],
      default: 'direct',
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      default: 'mobile',
    },
    visitorFingerprint: {
      type: String,
      default: '',
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Only need event timestamp
  }
);

analyticsEventSchema.index({ businessId: 1, createdAt: -1 });
analyticsEventSchema.index({ businessId: 1, eventType: 1, createdAt: -1 });
// Compound index for dedup lookups: businessId + eventType + visitorFingerprint + createdAt
analyticsEventSchema.index({ businessId: 1, eventType: 1, visitorFingerprint: 1, createdAt: -1 });
// TTL: auto-expire analytics events after 90 days to keep collection lean
analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const AnalyticsEvent =
  mongoose.models.AnalyticsEvent || mongoose.model('AnalyticsEvent', analyticsEventSchema);
