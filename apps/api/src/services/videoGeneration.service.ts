import { PrismaClient, Job, User } from '@prisma/client';
import { Queue } from 'bullmq';
import { GenerateVideoRequest } from '@/validators/videoGeneration.schema';
import { calculateTotalCredits } from '@/utils/creditCalculator';
import { AIProviderFactory } from '@/services/providers';
import { env } from '@/utils/env';

export class VideoGenerationService {
  constructor(
    private prisma: PrismaClient,
    private videoQueue: Queue
  ) {}

  /**
   * Get the configured provider (from environment or default)
   * Uses factory pattern - no hardcoding
   */
  private getProvider() {
    return AIProviderFactory.getPrimaryProvider();
  }

  /**
   * Submit a video generation request
   * - Validates inputs
   * - Checks credit balance
   * - Deducts credits immediately (hold)
   * - Creates Job record
   * - Enqueues job with BullMQ
   */
  async submitGenerationRequest(
    userId: string,
    params: GenerateVideoRequest
  ): Promise<{
    jobId: string;
    status: string;
    estimatedTime: number;
    creditsRequired: number;
  }> {
    // 1. Get user and check if exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, credits: true, email: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // 2. Calculate credits required
    const creditsRequired = calculateTotalCredits({
      duration: params.duration,
      music: params.music,
      subtitles: params.subtitles,
    });

    // 3. Check sufficient credits
    if (user.credits < creditsRequired) {
      const error = new Error('Insufficient credits');
      (error as any).statusCode = 402;
      (error as any).details = {
        required: creditsRequired,
        available: user.credits,
      };
      throw error;
    }

    // 4. Deduct credits immediately (hold)
    await this.prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: creditsRequired } },
    });

    // 5. Create Credit transaction record for audit
    await this.prisma.credit.create({
      data: {
        userId,
        amount: -creditsRequired,
        type: 'generation',
        description: `Video generation: ${params.title}`,
      },
    });

    // 6. Create Job record in database
    const job = await this.prisma.job.create({
      data: {
        userId,
        title: params.title,
        prompt: params.prompt,
        duration: params.duration,
        style: params.style,
        musicIncluded: params.music,
        subtitles: params.subtitles,
        status: 'queued',
        progress: 0,
      },
    });

    // 7. Enqueue with BullMQ
    try {
      await this.videoQueue.add('generate-video', {
        jobId: job.id,
        userId,
        title: params.title,
        prompt: params.prompt,
        duration: params.duration,
        style: params.style,
        music: params.music,
        subtitles: params.subtitles,
      });
    } catch (error) {
      // If queue fails, refund credits
      await this.prisma.user.update({
        where: { id: userId },
        data: { credits: { increment: creditsRequired } },
      });
      throw new Error(`Failed to queue video generation: ${error}`);
    }

    // 8. Return response
    const estimatedTime = Math.ceil(params.duration * 1.5); // Estimate: 1.5x duration
    return {
      jobId: job.id,
      status: 'queued',
      estimatedTime,
      creditsRequired,
    };
  }

  /**
   * Get job status with real-time data
   */
  async getJobStatus(userId: string, jobId: string): Promise<any> {
    // 1. Find job
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      const error = new Error('Job not found');
      (error as any).statusCode = 404;
      throw error;
    }

    // 2. Verify user owns job
    if (job.userId !== userId) {
      const error = new Error('Unauthorized');
      (error as any).statusCode = 403;
      throw error;
    }

    // 3. Build response
    const response: any = {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      updatedAt: job.updatedAt.toISOString(),
      title: job.title,
    };

    // Add video URL if completed
    if (job.status === 'completed' && job.videoId) {
      const video = await this.prisma.generation.findUnique({
        where: { id: job.videoId },
        select: { outputVideoUrl: true },
      });
      if (video?.outputVideoUrl) {
        response.videoUrl = video.outputVideoUrl;
      }
    }

    // Add error message if failed
    if (job.status === 'failed' && job.errorMessage) {
      response.errorMessage = job.errorMessage;
    }

    return response;
  }

  /**
   * Get user's active jobs (queued and processing)
   */
  async getUserActiveJobs(userId: string): Promise<any[]> {
    const jobs = await this.prisma.job.findMany({
      where: {
        userId,
        status: { in: ['queued', 'processing'] },
      },
      select: {
        id: true,
        title: true,
        status: true,
        progress: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return jobs.map((job) => ({
      jobId: job.id,
      title: job.title,
      status: job.status,
      progress: job.progress,
      createdAt: job.createdAt.toISOString(),
    }));
  }

  /**
   * Get user's job history (all jobs)
   */
  async getUserJobHistory(userId: string, limit: number = 50, offset: number = 0): Promise<any> {
    const jobs = await this.prisma.job.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        status: true,
        progress: true,
        createdAt: true,
        completedAt: true,
        videoId: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await this.prisma.job.count({
      where: { userId },
    });

    return {
      jobs: jobs.map((job) => ({
        jobId: job.id,
        title: job.title,
        status: job.status,
        progress: job.progress,
        createdAt: job.createdAt.toISOString(),
        completedAt: job.completedAt?.toISOString() || null,
        hasVideo: !!job.videoId,
      })),
      total,
      limit,
      offset,
    };
  }

  /**
   * Cancel a queued job (refund credits)
   */
  async cancelJob(userId: string, jobId: string): Promise<void> {
    // 1. Find job
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      const error = new Error('Job not found');
      (error as any).statusCode = 404;
      throw error;
    }

    // 2. Verify user owns job
    if (job.userId !== userId) {
      const error = new Error('Unauthorized');
      (error as any).statusCode = 403;
      throw error;
    }

    // 3. Only allow cancelling queued jobs
    if (job.status !== 'queued') {
      const error = new Error('Can only cancel queued jobs');
      (error as any).statusCode = 400;
      throw error;
    }

    // 4. Calculate credits to refund
    const creditsToRefund = calculateTotalCredits({
      duration: job.duration,
      music: job.musicIncluded,
      subtitles: job.subtitles,
    });

    // 5. Update job status
    await this.prisma.job.update({
      where: { id: jobId },
      data: { status: 'failed', errorMessage: 'User cancelled' },
    });

    // 6. Refund credits
    await this.prisma.user.update({
      where: { id: userId },
      data: { credits: { increment: creditsToRefund } },
    });

    // 7. Record refund transaction
    await this.prisma.credit.create({
      data: {
        userId,
        amount: creditsToRefund,
        type: 'refund',
        description: `Video generation cancelled: ${job.title}`,
      },
    });
  }

  /**
   * Check rate limit (max 5 submissions per minute)
   */
  async checkRateLimit(userId: string): Promise<boolean> {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);

    const recentJobs = await this.prisma.job.count({
      where: {
        userId,
        createdAt: { gte: oneMinuteAgo },
      },
    });

    return recentJobs < 5;
  }
}
