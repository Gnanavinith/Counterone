import { Business } from './business.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function getBusinessById(businessId) {
  const business = await Business.findById(businessId);
  if (!business) throw new ApiError(404, 'Business not found');
  return business.toJSON();
}

export async function updateBusinessById(businessId, updates) {
  const allowed = [
    'name',
    'tradeName',
    'businessType',
    'gstin',
    'pan',
    'phone',
    'email',
    'address',
    'state',
    'pinCode',
  ];
  const payload = {};
  for (const key of allowed) {
    if (updates[key] !== undefined) payload[key] = updates[key];
  }

  const business = await Business.findByIdAndUpdate(businessId, payload, {
    new: true,
    runValidators: true,
  });
  if (!business) throw new ApiError(404, 'Business not found');
  return business.toJSON();
}
