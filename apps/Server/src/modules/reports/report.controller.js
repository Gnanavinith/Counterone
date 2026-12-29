import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { resolveBranchFilter } from '../../middleware/tenantScope.js';
import * as dashboardService from './dashboard.service.js';
import * as salesReport from './sales.report.js';
import * as stockReport from './stock.report.js';
import * as profitLossReport from './profitLoss.report.js';
import * as branchCompareReport from './branchCompare.report.js';

export const dashboard = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const summary = await dashboardService.getDashboardSummary(req.tenant.businessId, {
    branchId: branchFilter,
  });
  return sendSuccess(res, { statusCode: 200, message: 'Dashboard summary fetched', data: summary });
});

export const sales = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const report = await salesReport.getSalesReport(req.tenant.businessId, {
    ...req.query,
    branchFilter,
  });
  return sendSuccess(res, { statusCode: 200, message: 'Sales report fetched', data: report });
});

export const stock = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const report = await stockReport.getStockValueReport(req.tenant.businessId, {
    branchId: branchFilter,
  });
  return sendSuccess(res, { statusCode: 200, message: 'Stock report fetched', data: report });
});

export const profit = asyncHandler(async (req, res) => {
  const branchFilter = resolveBranchFilter(req.tenant, req.query.branchId);
  const report = await profitLossReport.getProfitReport(req.tenant.businessId, {
    ...req.query,
    branchId: branchFilter,
  });
  return sendSuccess(res, { statusCode: 200, message: 'Profit report fetched', data: report });
});

export const branches = asyncHandler(async (req, res) => {
  const report = await branchCompareReport.getBranchComparisonReport(req.tenant.businessId);
  return sendSuccess(res, { statusCode: 200, message: 'Branch comparison fetched', data: report });
});
