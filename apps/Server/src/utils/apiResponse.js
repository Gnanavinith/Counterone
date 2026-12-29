const CASHIER_RESTRICTED_KEYS = new Set([
  'costPricePaise',
  'costPaise',
  'costValuePaise',
  'totalCostValuePaise',
  'cogsPaise',
  'profit',
  'profitPaise',
  'grossProfitPaise',
  'netProfitPaise',
]);

function stripRestrictedFieldsForRole(value, role) {
  if (role !== 'cashier' || value == null || typeof value !== 'object') {
    return value;
  }
  if (value instanceof Date || Buffer.isBuffer(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripRestrictedFieldsForRole(item, role));
  }
  if (typeof value.toJSON === 'function') {
    return stripRestrictedFieldsForRole(value.toJSON(), role);
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (CASHIER_RESTRICTED_KEYS.has(k)) continue;
    out[k] = stripRestrictedFieldsForRole(v, role);
  }
  return out;
}

export function sendSuccess(res, { statusCode = 200, message = 'Success', data = {}, meta = {} } = {}) {
  const role = res.req?.user?.role;
  const safeData = role === 'cashier' ? stripRestrictedFieldsForRole(data, role) : data;
  return res.status(statusCode).json({
    success: true,
    message,
    data: safeData,
    meta,
  });
}

export function sendError(res, { statusCode = 500, message = 'Request failed', errors = [] } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
