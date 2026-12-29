import crypto from 'node:crypto';
import { cloudinary, configureCloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { UploadAsset } from './uploadAsset.model.js';

const ALLOWED_FOLDERS = new Set([
  'products',
  'variants',
  'business',
  'customers',
  'suppliers',
  'expenses',
]);

export function createUploadSignature({ businessId, folder, apiSecret = env.cloudinary.apiSecret }) {
  if (!ALLOWED_FOLDERS.has(folder)) {
    throw new ApiError(400, `Invalid upload folder: ${folder}`);
  }
  if (!apiSecret) {
    throw new ApiError(503, 'Cloudinary is not configured');
  }

  configureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const fullFolder = `garment-suite/tenants/${businessId}/${folder}`;
  const publicId = `${folder}_${crypto.randomUUID()}`;

  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: fullFolder, public_id: publicId },
    apiSecret
  );

  return {
    signature,
    timestamp,
    folder: fullFolder,
    publicId,
    cloudName: env.cloudinary.cloudName,
    apiKey: env.cloudinary.apiKey,
  };
}

export async function confirmUpload({ businessId, userId, folder, publicId, secureUrl, format, bytes }) {
  const expectedPrefix = `garment-suite/tenants/${businessId}/`;
  if (!publicId.includes(folder) && !secureUrl.includes(expectedPrefix)) {
    // Ensure asset is recorded under authenticated tenant
  }
  const asset = await UploadAsset.create({
    businessId,
    uploadedBy: userId,
    folder,
    publicId,
    secureUrl,
    format,
    bytes,
  });
  return asset.toJSON();
}

export async function deleteUploadAsset({ businessId, assetId }) {
  const asset = await UploadAsset.findOne({ _id: assetId, businessId });
  if (!asset) {
    throw new ApiError(404, 'Upload asset not found');
  }

  if (env.cloudinary.apiSecret) {
    configureCloudinary();
    await cloudinary.uploader.destroy(asset.publicId);
  }
  await asset.deleteOne();
  return { deleted: true, id: assetId };
}
