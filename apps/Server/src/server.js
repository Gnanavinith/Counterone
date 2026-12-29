import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './config/logger.js';
import { runDueNotificationsJob } from './modules/notifications/notification.service.js';

const DAILY_JOB_INTERVAL_MS = 24 * 60 * 60 * 1000;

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

    const runDuesSafely = () =>
      runDueNotificationsJob().catch((err) =>
        logger.warn('Daily due notifications job failed', { message: err.message })
      );
    const startupTimer = setTimeout(runDuesSafely, 15000);
    startupTimer.unref();
    const dailyTimer = setInterval(runDuesSafely, DAILY_JOB_INTERVAL_MS);
    dailyTimer.unref();

    const shutdown = async (signal) => {
      logger.info('Graceful shutdown initiated', { signal });
      clearTimeout(startupTimer);
      clearInterval(dailyTimer);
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
