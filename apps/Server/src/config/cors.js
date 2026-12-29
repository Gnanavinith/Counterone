import { env } from './env.js';

export function getAllowedOrigins(config = env) {
  const origins = [config.clientWebUrl];
  if (config.corsOrigin) {
    for (const item of config.corsOrigin.split(',')) {
      const trimmed = item.trim();
      if (trimmed) origins.push(trimmed);
    }
  }
  return Array.from(new Set(origins));
}

export function createCorsOptions(config = env) {
  const allowedOrigins = getAllowedOrigins(config);

  return {
    origin(origin, callback) {
      // Allow non-browser / mobile native requests without Origin header
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'Idempotency-Key'],
  };
}
