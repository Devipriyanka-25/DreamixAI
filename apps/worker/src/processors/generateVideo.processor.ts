import { Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { AIProviderFactory } from '../services/providers';
import { StorageService } from '../services/storage.service';
import { logger } from '../utils/logger';
import { calculateVideoCredits } from '../config/creditTiers';

const prisma = new PrismaClient();

/**
 * Video generation processor
 * Uses AI provider factory to dynamically load the configured provider
 * No hardcoded provider logic - all configurable via environment variables
 */
export async function generateVideoProcessor(job: Job) {
  const { jobId, userId, title, prompt, duration, style, music, subtitles } = job.data;

  logger.info(`Starting video generation job ${jobId} for user ${userId}`);

  // Get provider dynamically from factory (based on PRIMARY_VIDEO_PROVIDER env var)
  const provider = AIProviderFactory.getPrimaryProvider();
  logger.info(`Using provider: ${provider.name}`);

  try {
    // 1. Get job from database
    const dbJob = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!dbJob) {
      throw new Error(`Job ${jobId} not found in database`);
    }

    // 2. Update status to 'processing'
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'processing',
        startedAt: new Date(),
      },
    });

    logger.info(`📹 Job ${jobId} now processing: ${title} (provider: ${provider.name})`);

    // 3. Submit to AI provider
    const externalJobId = await provider.submitVideoGeneration({
      title,
      prompt,
      duration,
      style,
    });

    logger.info(`Provider job ID: ${externalJobId}`);

    // 4. Poll provider for completion (with timeout of 90 minutes)
    const maxAttempts = 90; // 90 minutes with 60-second polling
    let attempts = 0;
    let generationStatus = { status: 'processing' };
    const pollInterval = 60000; // 60 seconds

    while (attempts < maxAttempts && generationStatus.status === 'processing') {
      await new Promise((resolve) => setTimeout(resolve, pollInterval));
      attempts++;

      try {
        generationStatus = await provider.checkGenerationStatus(externalJobId);

        // Update progress in database
        const progress = generationStatus.progress || Math.min(10 + attempts * 2, 90);
        await prisma.job.update({
          where: { id: jobId },
          data: { progress: Math.floor(progress) },
        });

        // Update BullMQ
        await job.progress(Math.floor(progress));

        logger.debug(
          `Job ${jobId} - Attempt ${attempts}/${maxAttempts}, Progress: ${progress}%, Status: ${generationStatus.status}`
        );
      } catch (error) {
        logger.warn(`Status check failed for job ${jobId}, attempt ${attempts}:`, error);
        // Continue polling on transient errors
      }
    }

    if (generationStatus.status !== 'completed' || !generationStatus.videoUrl) {
      throw new Error(
        `Video generation failed: ${generationStatus.errorMessage || 'Unknown error'}`
      );
    }

    logger.info(`Provider completed, downloading video...`);

    // 5. Download video from provider
    const videoBuffer = await provider.downloadVideo(generationStatus.videoUrl);
    logger.info(`Downloaded video: ${videoBuffer.length} bytes`);

    // 6. Upload to storage
    const storage = new StorageService();
    const storageResult = await storage.uploadVideo(videoBuffer, `${jobId}.mp4`, {
      contentType: 'video/mp4',
      duration,
    });
    logger.info(`Stored video: ${storageResult.key}`);

    // 7. Create project if needed
    let project = await prisma.project.findFirst({
      where: { userId },
    });

    if (!project) {
      project = await prisma.project.create({
        data: {
          userId,
          title: 'Generated Videos',
          description: 'Auto-generated project for AI videos',
        },
      });
    }

    // 8. Create Generation (Video) record
    const credits = calculateVideoCredits(duration, { music, subtitles });
    const video = await prisma.generation.create({
      data: {
        projectId: project.id,
        userId,
        prompt,
        stylePreset: style || 'cinematic',
        duration: `${duration}s`,
        aspectRatio: '16:9',
        resolution: '1080p',
        style,
        musicIncluded: music,
        subtitlesIncluded: subtitles,
        status: 'completed',
        creditsCost: credits,
        outputVideoUrl: storageResult.publicUrl,
        playbackUrl: storageResult.publicUrl,
        storagePath: storageResult.key,
        fileSizeBytes: videoBuffer.length,
        provider: provider.name,
        providerJobId: externalJobId,
        completedAt: new Date(),
      },
    });

    logger.info(`✅ Video created: ${video.id}`);

    // 9. Update job status to 'completed'
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'completed',
        progress: 100,
        completedAt: new Date(),
        videoId: video.id,
      },
    });

    logger.info(`✅ Job ${jobId} completed successfully with provider ${provider.name}`);

    return {
      jobId,
      videoId: video.id,
      status: 'completed',
      videoUrl: video.outputVideoUrl,
      provider: provider.name,
    };
  } catch (error) {
    logger.error(error, `❌ Video generation job ${jobId} failed`);

    try {
      // Update job status to 'failed'
      const errorMessage = error instanceof Error ? error.message : String(error);

      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'failed',
          errorMessage,
          completedAt: new Date(),
        },
      });

      // TODO: Refund credits on failure
      logger.warn(`Credits should be refunded for job ${jobId}`);
    } catch (updateError) {
      logger.error(updateError, `Failed to update job ${jobId} status after error`);
    }

    throw error;
  } finally {
    // Ensure Prisma connection is handled
    await prisma.$disconnect();
  }
}

/**
 * Job failed handler
 * Called when a job fails after all retries
 */
export async function handleJobFailure(jobId: string, error: Error) {
  logger.error(error, `Job ${jobId} failed after all retries`);

  try {
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'failed',
        errorMessage: error.message,
        completedAt: new Date(),
      },
    });
  } catch (err) {
    logger.error(err, `Failed to update job ${jobId} status`);
  }
}

/**
 * Job completed handler
 * Called when a job completes successfully
 */
export async function handleJobCompletion(jobId: string, result: any) {
  logger.info(`Job ${jobId} completion handled with result:`, result);
}
