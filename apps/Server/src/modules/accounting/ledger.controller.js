import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import * as ledgerService from './ledger.service.js';

export const gstSummary = asyncHandler(async (req, res) => {
  const summary = await ledgerService.getGstSummary(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'GST summary fetched', data: summary });
});

export const list = asyncHandler(async (req, res) => {
  const entries = await ledgerService.listLedgerEntries(req.tenant.businessId, req.query);
  return sendSuccess(res, { statusCode: 200, message: 'Ledger entries fetched', data: { entries } });
});
