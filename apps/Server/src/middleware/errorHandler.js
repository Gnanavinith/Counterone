import { logger } from '../config/logger.js';
import { sendError } from '../utils/apiResponse.js';

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.message?.includes('CORS') ? 403 : 500);
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Request failed';

  logger.error('Request error', {
    requestId: req.id,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: err.message,
  });

  return sendError(res, {
    statusCode,
    message,
    errors: Array.isArray(err.errors) ? err.errors : [],
  });
}
