import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required').optional(),
  MONGO_URI: z.string().min(1).optional(),
  CLIENT_WEB_URL: z.string().default('http://localhost:5173'),
  CLIENT_MOBILE_SCHEME: z.string().default('garment-suite://'),
  CORS_ORIGIN: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  APP_VERSION: z.string().default('0.1.0'),
  JWT_ACCESS_SECRET: z.string().default('dev-access-secret-change-in-production'),
  JWT_REFRESH_SECRET: z.string().default('dev-refresh-secret-change-in-production'),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.coerce.boolean().default(false),
  SMTP_USER: z.string().default(''),
  SMTP_APP_PASSWORD: z.string().default(''),
  EMAIL_FROM_NAME: z.string().default('Garment Suite'),
  EMAIL_FROM_ADDRESS: z.string().default(''),
  CLOUDINARY_CLOUD_NAME: z.string().default(''),
  CLOUDINARY_API_KEY: z.string().default(''),
  CLOUDINARY_API_SECRET: z.string().default(''),
  RAZORPAY_KEY_ID: z.string().default(''),
  RAZORPAY_KEY_SECRET: z.string().default(''),
});

export function parseEnv(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;
  const mongoUri = data.MONGODB_URI || data.MONGO_URI;

  if (data.NODE_ENV === 'production' && !mongoUri) {
    throw new Error('Invalid environment configuration: MONGODB_URI is required in production');
  }

  return {
    nodeEnv: data.NODE_ENV,
    port: data.PORT,
    mongoUri: mongoUri || 'mongodb://localhost:27017/garment_suite?replicaSet=rs0',
    clientWebUrl: data.CLIENT_WEB_URL,
    clientMobileScheme: data.CLIENT_MOBILE_SCHEME,
    corsOrigin: data.CORS_ORIGIN,
    rateLimitWindowMs: data.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: data.RATE_LIMIT_MAX,
    appVersion: data.APP_VERSION,
    jwtAccessSecret: data.JWT_ACCESS_SECRET,
    jwtRefreshSecret: data.JWT_REFRESH_SECRET,
    accessTokenExpiresIn: data.ACCESS_TOKEN_EXPIRES_IN,
    refreshTokenExpiresIn: data.REFRESH_TOKEN_EXPIRES_IN,
    smtp: {
      host: data.SMTP_HOST,
      port: data.SMTP_PORT,
      secure: data.SMTP_SECURE,
      user: data.SMTP_USER,
      appPassword: data.SMTP_APP_PASSWORD,
      fromName: data.EMAIL_FROM_NAME,
      fromAddress: data.EMAIL_FROM_ADDRESS || data.SMTP_USER,
    },
    cloudinary: {
      cloudName: data.CLOUDINARY_CLOUD_NAME,
      apiKey: data.CLOUDINARY_API_KEY,
      apiSecret: data.CLOUDINARY_API_SECRET,
    },
    razorpay: {
      keyId: data.RAZORPAY_KEY_ID,
      keySecret: data.RAZORPAY_KEY_SECRET,
    },
  };
}

export const env = parseEnv();
