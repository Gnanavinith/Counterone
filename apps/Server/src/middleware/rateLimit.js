import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export function createRateLimiter({
  windowMs = env.rateLimitWindowMs,
  max = env.rateLimitMax,
} = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_req, res) {
      res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
        errors: [],
      });
    },
  });
}
