import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as branchService from './branch.service.js';

export const list = asyncHandler(async (req, res) => {
  const branches = await branchService.listBranches(req.tenant.businessId);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Branches fetched',
    data: { branches },
  });
});

export const getById = asyncHandler(async (req, res) => {
  const branch = await branchService.getBranchById(req.tenant.businessId, req.params.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Branch fetched',
    data: { branch },
  });
});

export const create = asyncHandler(async (req, res) => {
  const branch = await branchService.createBranch(req.tenant.businessId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Branch created',
    data: { branch },
  });
});

export const update = asyncHandler(async (req, res) => {
  const branch = await branchService.updateBranch(
    req.tenant.businessId,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Branch updated',
    data: { branch },
  });
});
