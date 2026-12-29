import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { resolveBranchFilter } from '../../middleware/tenantScope.js';
import * as invoiceService from './invoice.service.js';

export const list = asyncHandler(async (req, res) => {
  const query = {
    ...req.query,
    branchFilter: resolveBranchFilter(req.tenant, req.query.branchId),
  };
  if (req.user.role === 'cashier') {
    query.createdBy = req.user.id;
  }
  const { invoices, meta } = await invoiceService.listInvoices(req.tenant.businessId, query);
  return sendSuccess(res, { statusCode: 200, message: 'Invoices fetched', data: { invoices }, meta });
});

export const create = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.createInvoice(
    req.tenant.businessId,
    req.user.id,
    req.body,
    req.user.role
  );
  return sendSuccess(res, { statusCode: 201, message: 'Invoice created', data: { invoice } });
});

export const getById = asyncHandler(async (req, res) => {
  const scope = req.user.role === 'cashier' ? { createdBy: req.user.id } : {};
  const result = await invoiceService.getInvoiceById(req.tenant.businessId, req.params.id, scope);
  return sendSuccess(res, { statusCode: 200, message: 'Invoice fetched', data: result });
});

export const cancel = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.cancelInvoice(
    req.tenant.businessId,
    req.user.id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, { statusCode: 200, message: 'Invoice cancelled', data: { invoice } });
});
