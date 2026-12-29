import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as uploadService from './upload.service.js';

export const getSignature = asyncHandler(async (req, res) => {
  const data = uploadService.createUploadSignature({
    businessId: req.tenant.businessId,
    folder: req.body.folder,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Upload signature generated',
    data,
  });
});

export const confirm = asyncHandler(async (req, res) => {
  const asset = await uploadService.confirmUpload({
    businessId: req.tenant.businessId,
    userId: req.user.id,
    ...req.body,
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Upload confirmed',
    data: { asset },
  });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await uploadService.deleteUploadAsset({
    businessId: req.tenant.businessId,
    assetId: req.params.id,
  });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Upload deleted',
    data: result,
  });
});
