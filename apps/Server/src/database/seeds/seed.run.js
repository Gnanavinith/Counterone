import { connectDatabase, disconnectDatabase } from '../../config/db.js';
import { assertSeedEnvironmentAllowed } from './seed.config.js';
import { validateSeedDataset } from './seed.validate.js';
import { runSeed } from './seed.service.js';
import { verifySeededDatabase } from './seed.verify.js';

async function main() {
  const args = new Set(process.argv.slice(2));
  assertSeedEnvironmentAllowed();

  if (args.has('--validate-only')) {
    const result = validateSeedDataset();
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.valid ? 0 : 1);
  }

  await connectDatabase();
  try {
    if (args.has('--verify-only')) {
      const counts = await verifySeededDatabase();
      console.log('Seed verification counts:', counts);
      return;
    }

    const summary = await runSeed();
    const verified = await verifySeededDatabase();
    console.log('Seed completed:', summary.counts);
    console.log('Database verified:', verified);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
