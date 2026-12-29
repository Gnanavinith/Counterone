export const SEED_CONFIG = Object.freeze({
  defaultPassword: process.env.SEED_DEMO_PASSWORD || 'Demo@1234',
  allowProduction: process.env.ALLOW_PRODUCTION_SEED === 'true',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
});

export function assertSeedEnvironmentAllowed() {
  if (process.env.NODE_ENV === 'production' && !SEED_CONFIG.allowProduction) {
    throw new Error(
      'Seeding is blocked in production. Set ALLOW_PRODUCTION_SEED=true only if explicitly intended.'
    );
  }
}
