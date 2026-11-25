import mongoose from 'mongoose';

const uploadedAssetSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    mimeType: {
      type: String,
      required: true,
      default: 'application/octet-stream',
    },
    size: {
      type: Number,
      default: 0,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const UploadedAsset =
  mongoose.models.UploadedAsset || mongoose.model('UploadedAsset', uploadedAssetSchema);
