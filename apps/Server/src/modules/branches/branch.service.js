import bcrypt from 'bcryptjs';
import { ROLES } from '@garment-suite/shared';
import { Branch } from './branch.model.js';
import { User } from '../auth/user.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function listBranches(businessId) {
  const branches = await Branch.find({ businessId }).sort({ isMain: -1, createdAt: 1 });
  return branches.map((b) => b.toJSON());
}

export async function getBranchById(businessId, branchId) {
  const branch = await Branch.findOne({ _id: branchId, businessId });
  if (!branch) throw new ApiError(404, 'Branch not found');
  return branch.toJSON();
}

export async function createBranch(businessId, data) {
  const { password, ...branchData } = data;
  const existing = await Branch.findOne({ businessId, code: branchData.code.toUpperCase() });
  if (existing) {
    throw new ApiError(409, `Branch code ${branchData.code} already exists`);
  }

  if (password) {
    if (!branchData.email) {
      throw new ApiError(400, 'Email is required when setting a branch login password');
    }
    const existingUser = await User.findOne({ email: branchData.email.toLowerCase() });
    if (existingUser) {
      throw new ApiError(409, 'An account with this email already exists');
    }
  }

  const branch = await Branch.create({
    ...branchData,
    businessId,
    code: branchData.code.toUpperCase(),
  });

  if (password && branchData.email) {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      businessId,
      name: branchData.managerName || `${branch.name} Manager`,
      email: branchData.email.toLowerCase(),
      phone: branchData.phone || '',
      passwordHash,
      role: ROLES.MANAGER,
      branchIds: [branch._id],
    });
  }

  return branch.toJSON();
}

export async function updateBranch(businessId, branchId, updates) {
  const { password, ...branchUpdates } = updates;
  const branch = await Branch.findOneAndUpdate(
    { _id: branchId, businessId },
    branchUpdates,
    { new: true, runValidators: true }
  );
  if (!branch) throw new ApiError(404, 'Branch not found');

  if (password) {
    const loginEmail = (branchUpdates.email || branch.email || '').toLowerCase();
    if (!loginEmail) {
      throw new ApiError(400, 'Email is required when setting a branch login password');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const existingUser = await User.findOne({ email: loginEmail });
    if (existingUser) {
      if (existingUser.businessId.toString() !== businessId.toString()) {
        throw new ApiError(409, 'An account with this email already exists');
      }
      if (existingUser.role === ROLES.OWNER || existingUser.role === ROLES.ADMIN) {
        throw new ApiError(403, 'Cannot change Owner or Admin password from branch settings');
      }
      existingUser.passwordHash = passwordHash;
      const hasBranch = (existingUser.branchIds || []).some(
        (id) => id.toString() === branch._id.toString()
      );
      if (!hasBranch) {
        existingUser.branchIds = [...(existingUser.branchIds || []), branch._id];
      }
      await existingUser.save();
    } else {
      await User.create({
        businessId,
        name: branchUpdates.managerName || branch.managerName || `${branch.name} Manager`,
        email: loginEmail,
        phone: branchUpdates.phone || branch.phone || '',
        passwordHash,
        role: ROLES.MANAGER,
        branchIds: [branch._id],
      });
    }
  }

  return branch.toJSON();
}
