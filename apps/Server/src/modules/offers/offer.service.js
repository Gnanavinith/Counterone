import { applyOffer } from '@garment-suite/shared';
import { Offer } from './offer.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function listOffers(businessId) {
  const offers = await Offer.find({ businessId }).sort({ createdAt: -1 });
  return offers.map((o) => o.toJSON());
}

export async function createOffer(businessId, data) {
  const existing = await Offer.findOne({ businessId, code: data.code.toUpperCase() });
  if (existing) throw new ApiError(409, `Coupon code ${data.code} already exists`);
  const offer = await Offer.create({
    ...data,
    businessId,
    code: data.code.toUpperCase(),
  });
  return offer.toJSON();
}

export async function toggleOfferStatus(businessId, offerId) {
  const offer = await Offer.findOne({ _id: offerId, businessId });
  if (!offer) throw new ApiError(404, 'Offer not found');
  offer.isActive = !offer.isActive;
  await offer.save();
  return offer.toJSON();
}

export async function evaluateCoupon(businessId, { code, subtotalPaise }) {
  const offer = await Offer.findOne({ businessId, code: code.toUpperCase() });
  if (!offer) throw new ApiError(404, 'Coupon code not found');
  const discountPaise = applyOffer(subtotalPaise, offer);
  return { offer: offer.toJSON(), discountPaise };
}
