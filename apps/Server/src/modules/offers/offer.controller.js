import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as offerService from './offer.service.js';

export const list = asyncHandler(async (req, res) => {
  const offers = await offerService.listOffers(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Offers fetched', data: { offers } });
});

export const create = asyncHandler(async (req, res) => {
  const offer = await offerService.createOffer(req.tenant.businessId, req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Offer created', data: { offer } });
});

export const toggle = asyncHandler(async (req, res) => {
  const offer = await offerService.toggleOfferStatus(req.tenant.businessId, req.params.id);
  return sendSuccess(res, { statusCode: 200, message: 'Offer status updated', data: { offer } });
});
