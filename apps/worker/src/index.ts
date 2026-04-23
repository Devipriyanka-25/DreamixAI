/**
 * Worker entry point
 * Initializes queues and processors
 */

import { Worker } from 'bullmq';
import logger from './utils/logger';
import { generateVideoProcessor } from './processors/generateVideo.processor';

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

async function startWorker() {
  logger.info('Starting AIVidStudio Worker...');

  try {
    // Initialize video generation worker
    const videoWorker = new Worker('video-generation', generateVideoProcessor, {
      connection: redisConfig,
      concurrency: 3, // Process 3 videos in parallel
    });

    // Event listeners
    videoWorker.on('completed', (job) => {
      logger.info(`✅ Job ${job.id} completed successfully`);
    });

    videoWorker.on('failed', (job, error) => {
      logger.error(error, `❌ Job ${job?.id} failed: ${error.message}`);
    });

    videoWorker.on('error', (error) => {
      logger.error(error, 'Worker error');
    });

    videoWorker.on('stalled', (jobId) => {
      logger.warn(`⚠️ Job ${jobId} stalled`);
    });

    logger.info('Video generation worker initialized');
    logger.info(
      `Worker connected to Redis: ${redisConfig.host}:${redisConfig.port}`
    );
    logger.info('Worker is ready and listening for jobs...');
  } catch (error) {
    logger.error(error, 'Failed to initialize worker');
    process.exit(1);
  }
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

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
