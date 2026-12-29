import { Branch } from './branch.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function listBranches(businessId) {
  const branches = await Branch.find({ businessId }).sort({ isMain: -1, createdAt: 1 });
  return branches.map((b) => b.toJSON());
}

export async function createBranch(businessId, data) {
  const existing = await Branch.findOne({ businessId, code: data.code.toUpperCase() });
  if (existing) {
    throw new ApiError(409, `Branch code ${data.code} already exists`);
  }
  const branch = await Branch.create({
    ...data,
    businessId,
    code: data.code.toUpperCase(),
  });
  return branch.toJSON();
}

export async function updateBranch(businessId, branchId, updates) {
  const branch = await Branch.findOneAndUpdate(
    { _id: branchId, businessId },
    updates,
    { new: true, runValidators: true }
  );
  if (!branch) throw new ApiError(404, 'Branch not found');
  return branch.toJSON();
}
