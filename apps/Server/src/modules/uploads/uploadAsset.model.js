import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS, TENANT_BASE_FIELDS } from '../../config/db.js';

const uploadAssetSchema = new mongoose.Schema(
  {
    ...TENANT_BASE_FIELDS,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    folder: {
      type: String,
      enum: ['products', 'variants', 'business', 'customers', 'suppliers', 'expenses'],
      required: true,
    },
    publicId: { type: String, required: true, unique: true },
    secureUrl: { type: String, required: true },
    format: { type: String, trim: true },
    bytes: { type: Number, min: 0 },
  },
  COMMON_SCHEMA_OPTIONS
);

export const UploadAsset = mongoose.model('UploadAsset', uploadAssetSchema);
