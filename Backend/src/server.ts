import app from './app';
import { checkDbConnection, pool } from './config/db';
import { logger } from './config/logger';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  logger.info('Starting TransitOps Backend API Server...');
  
  // 1. Initialize & Verify Database Connection
  const isDbConnected = await checkDbConnection();
  if (!isDbConnected) {
    logger.error('CRITICAL: Could not establish database connection. Exiting process.');
    process.exit(1);
  }

  // 2. Start Express Listening
  const server = app.listen(PORT, () => {
    logger.info(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });

  // 3. Graceful Shutdown Handler
  const shutdown = (signal: string) => {
    logger.warn(`Received ${signal}. Shutting down application gracefully...`);
    
    server.close(async () => {
      logger.info('HTTP server closed.');
      try {
        await pool.end();
        logger.info('Database pool has disconnected.');
        process.exit(0);
      } catch (err) {
        logger.error('Error during database pool disconnection', err);
        process.exit(1);
      }
    });

    // Force close after 10 seconds if graceful shutdown takes too long
    setTimeout(() => {
      logger.error('Could not close connections gracefully in time, forcing process exit');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((error) => {
  logger.error('Unhandled bootstrap exception', error);
  process.exit(1);
});
