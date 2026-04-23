import { Queue } from 'bullmq';
import { logger } from '@/utils/logger';

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

// Create video generation queue
export const videoQueue = new Queue('video-generation', {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

// Queue event listeners
videoQueue.on('error', (error) => {
  logger.error(error, 'Video queue error');
});

videoQueue.on('completed', (job) => {
  logger.info(`✅ Video job ${job.id} completed`);
});

videoQueue.on('failed', (job, error) => {
  logger.error(error, `❌ Video job ${job?.id} failed`);
});

videoQueue.on('stalled', (jobId) => {
  logger.warn(`⚠️ Video job ${jobId} stalled`);
});

export async function closeQueues() {
  try {
    await videoQueue.close();
    logger.info('Queues closed successfully');
  } catch (error) {
    logger.error(error, 'Error closing queues');
  }
}
