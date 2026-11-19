import mongoose from 'mongoose';

const qrCodeAssetSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'QR code identifier is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    batchId: {
      type: String,
      default: '',
      index: true,
      trim: true,
    },
    batchName: {
      type: String,
      default: 'General Batch',
      trim: true,
    },
    groupName: {
      type: String,
      default: 'General Group',
      index: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['unassigned', 'assigned', 'retired'],
      default: 'unassigned',
      index: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      default: null,
      index: true,
    },
    cardType: {
      type: String,
      enum: ['nfc_card', 'acrylic_stand', 'wooden_stand', 'table_sticker', 'metal_card', 'custom'],
      default: 'nfc_card',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    scanCount: {
      type: Number,
      default: 0,
    },
    lastScannedAt: {
      type: Date,
      default: null,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

qrCodeAssetSchema.index({ createdAt: -1 });
qrCodeAssetSchema.index({ status: 1, createdAt: -1 });
qrCodeAssetSchema.index({ groupName: 1, createdAt: -1 });

export const QrCodeAsset =
  mongoose.models.QrCodeAsset || mongoose.model('QrCodeAsset', qrCodeAssetSchema);
