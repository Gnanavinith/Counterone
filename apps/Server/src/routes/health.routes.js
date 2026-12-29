import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/', (_req, res) => {
  const dbStatus = getDatabaseStatus();
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Service is healthy',
    data: {
      status: 'ok',
      database: dbStatus,
      version: env.appVersion,
      uptimeSeconds: Math.floor(process.uptime()),
    },
  });
});

export default router;
