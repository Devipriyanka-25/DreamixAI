/**
 * Example: Integration of AI Engine with VideoGenerationService
 * Shows how to refactor existing services to use the unified AI Engine
 */

import { aiEngine, toolRegistry, apiKeyManager } from '@/services/ai-engine';
import { logger } from '@/utils/logger';
import { creditCalculator } from '@/utils/creditCalculator';

interface VideoGenerationRequest {
  userId: string;
  prompt: string;
  duration?: number;
  quality?: 'standard' | 'high';
  style?: string;
}

interface VideoGenerationResponse {
  success: boolean;
  jobId?: string;
  videoUrl?: string;
  creditsUsed?: number;
  error?: string;
}

/**
 * BEFORE: Using provider factory directly
 * -----------------------------------------
 * const provider = AIProviderFactory.getPrimaryProvider();
 * const jobId = await provider.submitVideoGeneration(params);
 *
 * AFTER: Using unified AI Engine
 * ---------------------------------
 * Use the cleaner, more powerful AI Engine interface
 */

export class VideoGenerationService {
  /**
   * Generate video using the unified AI Engine
   * No hardcoded providers - all through engine
   */
  static async generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
    try {
      // 1. Calculate credits required
      const creditsRequired = creditCalculator.calculateVideoCredits({
        duration: request.duration || 5,
        quality: request.quality || 'standard',
        includeEffects: false,
      });

      logger.info('Video generation requested', {
        userId: request.userId,
        prompt: request.prompt,
        creditsRequired,
      });

      // 2. Check user has enough credits (would query DB in real implementation)
      // const user = await db.user.findUnique({ where: { id: request.userId } });
      // if (!user.credits || user.credits < creditsRequired) {
      //   return { success: false, error: 'Insufficient credits' };
      // }

      // 3. Get the best tool for video generation
      const tool = aiEngine.getBestToolFor('video');
      if (!tool) {
        return {
          success: false,
          error: 'No video generation tool available',
        };
      }

      logger.info(`Using tool: ${tool.id} from provider: ${tool.provider}`);

      // 4. Submit job for async execution
      const { jobId, status } = await aiEngine.executeAsync(
        tool.id,
        {
          prompt: request.prompt,
          duration: request.duration || 5,
          quality: request.quality || 'standard',
          style: request.style,
        },
        request.userId
      );

      logger.info('Video generation job submitted', { jobId, userId: request.userId });

      return {
        success: true,
        jobId,
        creditsUsed: creditsRequired,
      };
    } catch (error) {
      logger.error('Video generation failed', { error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check generation progress
   */
  static async checkProgress(jobId: string): Promise<{
    status: string;
    progress?: number;
    videoUrl?: string;
  }> {
    const status = aiEngine.getJobStatus(jobId);

    if (!status) {
      return { status: 'not_found' };
    }

    return {
      status: status.status,
      progress: status.progress,
      videoUrl: status.result?.output?.videoUrl,
    };
  }

  /**
   * Generate multiple videos in batch
   */
  static async generateBatch(requests: VideoGenerationRequest[]): Promise<VideoGenerationResponse[]> {
    const executor = aiEngine.getExecutor();

    const tool = aiEngine.getBestToolFor('video');
    if (!tool) {
      return requests.map(() => ({
        success: false,
        error: 'No video generation tool available',
      }));
    }

    const toolRequests = requests.map((req) => ({
      toolId: tool.id,
      input: {
        prompt: req.prompt,
        duration: req.duration || 5,
        quality: req.quality || 'standard',
      },
      metadata: { userId: req.userId },
    }));

    const results = await executor.executeBatch(toolRequests, {
      parallel: true,
      failOnError: false,
    });

    return results.map((result) => ({
      success: result.success,
      videoUrl: result.output?.videoUrl,
      creditsUsed: result.costUsed,
      error: result.error?.message,
    }));
  }
}

/**
 * Example: Using the AI Engine in the Worker
 * -----------------------------------------
 */

export class VideoGenerationWorker {
  /**
   * Process a video generation job
   */
  static async processJob(jobId: string, prompt: string, userId: string): Promise<void> {
    try {
      logger.info('Processing video generation job', { jobId, prompt });

      // Get the best provider for video
      const tool = aiEngine.getBestToolFor('video');
      if (!tool) {
        throw new Error('No video tool available');
      }

      // Execute the tool
      const result = await aiEngine.executeSync(tool.id, { prompt }, userId);

      if (result.success) {
        logger.info('Video generation succeeded', {
          jobId,
          videoUrl: result.output.videoUrl,
        });

        // Save to database
        // await db.video.create({
        //   jobId,
        //   userId,
        //   videoUrl: result.output.videoUrl,
        //   creditsUsed: result.costUsed,
        //   status: 'completed',
        // });
      } else {
        throw new Error(result.error?.message || 'Generation failed');
      }
    } catch (error) {
      logger.error('Worker job failed', { jobId, error });

      // Mark as failed
      // await db.video.update({
      //   where: { jobId },
      //   data: { status: 'failed', error: error instanceof Error ? error.message : 'Unknown error' },
      // });
    }
  }
}

/**
 * Example: Engine Usage Dashboard
 * --------------------------------
 */

export class AIEngineDashboard {
  /**
   * Get engine health and stats
   */
  static async getDashboard() {
    const diagnostics = await aiEngine.getDiagnostics();

    return {
      engine: {
        initialized: diagnostics.initialized,
        environment: diagnostics.environment,
      },
      tools: {
        total: diagnostics.capabilities.totalTools,
        byModality: diagnostics.toolRegistry.byModality,
        byProvider: diagnostics.toolRegistry.byProvider,
      },
      providers: {
        total: diagnostics.providers.length,
        configured: diagnostics.providers.filter((p) => p.configured).length,
        status: diagnostics.providers,
      },
      execution: {
        totalProcessed: diagnostics.executor.totalJobsProcessed,
        currentlyRunning: diagnostics.executor.currentlyExecuting,
        runningJobs: diagnostics.executor.executingJobs,
      },
    };
  }

  /**
   * Get provider performance
   */
  static getProviderStats() {
    const stats = apiKeyManager.getAllMetadata();
    return Object.entries(stats).map(([provider, meta]) => ({
      provider,
      requestCount: meta.requestCount,
      errorCount: meta.errorCount,
      errorRate: meta.requestCount > 0 ? (meta.errorCount / meta.requestCount * 100).toFixed(2) + '%' : 'N/A',
      lastUsed: meta.lastUsed,
    }));
  }

  /**
   * List all active tools with provider info
   */
  static getToolsWithProvider() {
    const tools = aiEngine.getTools({ status: 'active' });

    return tools.map((tool) => {
      const meta = apiKeyManager.getMetadata(tool.provider);
      return {
        tool: {
          id: tool.id,
          name: tool.name,
          modality: tool.modality,
          version: tool.version,
          costPerUnit: tool.costPerUnit,
        },
        provider: {
          name: tool.provider,
          configured: apiKeyManager.hasKeys(tool.provider),
          requests: meta?.requestCount || 0,
          errors: meta?.errorCount || 0,
        },
      };
    });
  }
}

/**
 * Example Usage:
 * ==============
 *
 * // In API route
 * export async function POST(req) {
 *   const { prompt, duration, quality } = await req.json();
 *   const userId = req.user.id;
 *
 *   const result = await VideoGenerationService.generateVideo({
 *     userId,
 *     prompt,
 *     duration,
 *     quality,
 *   });
 *
 *   return Response.json(result);
 * }
 *
 * // In dashboard
 * export async function GET() {
 *   const dashboard = await AIEngineDashboard.getTokenDashboard();
 *   return Response.json(dashboard);
 * }
 */
