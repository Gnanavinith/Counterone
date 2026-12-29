import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './config/logger.js';

async function startServer() {
  try {
    await connectDatabase();

    const app = createApp();
    const server = app.listen(env.port, () => {
      logger.info('Garment Suite API listening', {
        port: env.port,
        env: env.nodeEnv,
      });
    });

    const shutdown = async (signal) => {
      logger.info('Graceful shutdown initiated', { signal });
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    logger.error('Failed to start server', { message: err.message });
    process.exit(1);
  }
}

startServer();
