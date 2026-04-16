/**
 * Worker entry point
 * Initializes queues and processors
 */

import logger from './utils/logger';

async function startWorker() {
  logger.info('Starting AIVidStudio Worker...');

  // TODO: Initialize Bull queue
  // TODO: Register generation processor
  // TODO: Register webhook processor
  // TODO: Register email processor

  logger.info('Worker started successfully');
}

startWorker().catch((error) => {
  logger.error(error, 'Failed to start worker');
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});
