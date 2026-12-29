import 'dotenv/config';

const PLACEHOLDER_DEMO_PASSWORD = 'change-me-demo-password';

export const SEED_CONFIG = Object.freeze({
  defaultPassword: process.env.SEED_DEMO_PASSWORD || 'Demo@1234',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
});

export function assertSeedEnvironmentAllowed(envMap = process.env) {
  if (envMap.NODE_ENV === 'production') {
    throw new Error('Seeding is blocked in production.');
  }

  const demoPassword = (envMap.SEED_DEMO_PASSWORD ?? SEED_CONFIG.defaultPassword ?? '').trim();
  if (!demoPassword || demoPassword === PLACEHOLDER_DEMO_PASSWORD) {
    throw new Error(
      `SEED_DEMO_PASSWORD cannot be empty or use the placeholder "${PLACEHOLDER_DEMO_PASSWORD}".`
    );
  }
}
