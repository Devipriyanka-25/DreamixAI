/**
 * Tool Executor Service
 * Executes registered AI tools through their providers
 */

import { logger } from '@/utils/logger';
import {
  AITool,
  ToolExecutionRequest,
  ToolExecutionResult,
  ExecutionStatus,
  ProviderName,
} from './types';
import { toolRegistry } from './ToolRegistry';
import { apiKeyManager } from './APIKeyManager';
import { AIProviderFactory } from '../providers/AIProviderFactory';

interface ExecutingJob {
  jobId: string;
  status: ExecutionStatus;
  startTime: number;
}

export class ToolExecutor {
  private executingJobs: Map<string, ExecutingJob> = new Map();
  private jobCounter: number = 0;

  /**
   * Execute a tool synchronously (for short-running operations)
   */
  async execute(request: ToolExecutionRequest): Promise<ToolExecutionResult> {
    const startTime = Date.now();

    try {
      // Validate tool exists
      const tool = toolRegistry.getTool(request.toolId);
      if (!tool) {
        return {
          success: false,
          error: {
            code: 'TOOL_NOT_FOUND',
            message: `Tool '${request.toolId}' not found in registry`,
          },
          executionTime: Date.now() - startTime,
          costUsed: 0,
        };
      }

      // Validate input
      const validation = toolRegistry.validateToolInput(request.toolId, request.input);
      if (!validation.valid) {
        return {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'Input validation failed',
            details: validation.errors,
          },
          executionTime: Date.now() - startTime,
          costUsed: 0,
        };
      }

      // Check if provider has valid keys
      const keyValidation = apiKeyManager.validateProvider(tool.provider);
      if (!keyValidation.valid) {
        return {
          success: false,
          error: {
            code: 'MISSING_CREDENTIALS',
            message: `Provider '${tool.provider}' is missing required API keys`,
            details: keyValidation.missing,
          },
          executionTime: Date.now() - startTime,
          costUsed: 0,
        };
      }

      // Get provider
      const provider = AIProviderFactory.getProvider(tool.provider);
      if (!provider) {
        return {
          success: false,
          error: {
            code: 'PROVIDER_NOT_AVAILABLE',
            message: `Provider '${tool.provider}' is not available`,
          },
          executionTime: Date.now() - startTime,
          costUsed: 0,
        };
      }

      // Execute tool
      logger.info(`Executing tool: ${request.toolId}`, { input: request.input });
      const output = await provider.execute(request.toolId, request.input);

      // Record success
      apiKeyManager.recordSuccess(tool.provider);

      const executionTime = Date.now() - startTime;

      return {
        success: true,
        output,
        executionTime,
        costUsed: tool.costPerUnit,
        metadata: {
          providerId: tool.provider,
        },
      };
    } catch (error) {
      logger.error(`Tool execution failed: ${request.toolId}`, { error });

      // Record error
      const tool = toolRegistry.getTool(request.toolId);
      if (tool) {
        apiKeyManager.recordError(tool.provider);
      }

      return {
        success: false,
        error: {
          code: 'EXECUTION_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: error,
        },
        executionTime: Date.now() - startTime,
        costUsed: 0,
      };
    }
  }

  /**
   * Submit a tool for async execution (for long-running operations like video generation)
   * Returns a job ID that can be used to check status
   */
  async submitAsync(request: ToolExecutionRequest): Promise<{ jobId: string; status: ExecutionStatus }> {
    const jobId = `job-${++this.jobCounter}-${Date.now()}`;
    const status: ExecutionStatus = {
      jobId,
      status: 'queued',
      progress: 0,
    };

    const executingJob: ExecutingJob = {
      jobId,
      status,
      startTime: Date.now(),
    };

    this.executingJobs.set(jobId, executingJob);

    // Submit to job queue (would be BullMQ in production)
    logger.info(`Submitted async job: ${jobId}`, { toolId: request.toolId });

    return { jobId, status };
  }

  /**
   * Get status of an executing job
   */
  getJobStatus(jobId: string): ExecutionStatus | null {
    const job = this.executingJobs.get(jobId);
    return job?.status || null;
  }

  /**
   * Cancel a job
   */
  cancelJob(jobId: string): boolean {
    const job = this.executingJobs.get(jobId);
    if (job) {
      job.status.status = 'cancelled';
      return true;
    }
    return false;
  }

  /**
   * Get execution complexity score (for billing purposes)
   * Factors in tool cost, complexity, and resource requirements
   */
  calculateComplexityScore(toolId: string): number {
    const tool = toolRegistry.getTool(toolId);
    if (!tool) return 1;

    let score = 1;

    // Base cost
    score *= tool.costPerUnit;

    // Provider complexity
    const providerComplexity: Record<ProviderName, number> = {
      'stability-ai': 1.2,
      'openai': 1.5,
      'elevenlabs': 1.0,
      'runwayml': 1.3,
      'mock': 0.1,
    };
    score *= providerComplexity[tool.provider as ProviderName] || 1;

    // Modality complexity
    const modalityComplexity: Record<string, number> = {
      video: 3,
      image: 2,
      voice: 1.5,
      editing: 2.5,
      text: 1,
    };
    score *= modalityComplexity[tool.modality] || 1;

    return Math.round(score);
  }

  /**
   * Get supported operations for a tool
   */
  getSupportedOperations(toolId: string): { operation: string; description: string }[] {
    const tool = toolRegistry.getTool(toolId);
    if (!tool) return [];

    return [
      {
        operation: 'execute',
        description: 'Execute the tool and wait for result',
      },
      {
        operation: 'submit_async',
        description: 'Submit the tool for async execution',
      },
      {
        operation: 'validate_input',
        description: 'Validate input without executing',
      },
    ];
  }

  /**
   * Execute batch tools (multiple tools in sequence or parallel)
   */
  async executeBatch(
    requests: ToolExecutionRequest[],
    options?: { parallel: boolean; failOnError: boolean }
  ): Promise<ToolExecutionResult[]> {
    const parallel = options?.parallel ?? false;
    const failOnError = options?.failOnError ?? false;

    if (parallel) {
      return Promise.all(requests.map((req) => this.execute(req)));
    } else {
      const results: ToolExecutionResult[] = [];
      for (const req of requests) {
        const result = await this.execute(req);
        results.push(result);

        if (!result.success && failOnError) {
          break;
        }
      }
      return results;
    }
  }

  /**
   * Get execution stats
   */
  getStats() {
    return {
      totalJobsProcessed: this.jobCounter,
      currentlyExecuting: this.executingJobs.size,
      executingJobs: Array.from(this.executingJobs.values()).map((job) => ({
        jobId: job.jobId,
        status: job.status.status,
        progress: job.status.progress,
        duration: Date.now() - job.startTime,
      })),
    };
  }

  /**
   * Clean up completed jobs
   */
  cleanup(maxAge: number = 3600000): number {
    // Remove jobs older than maxAge (default 1 hour)
    const now = Date.now();
    let removed = 0;

    for (const [jobId, job] of this.executingJobs.entries()) {
      if (job.status.status === 'completed' || job.status.status === 'failed') {
        if (now - job.startTime > maxAge) {
          this.executingJobs.delete(jobId);
          removed++;
        }
      }
    }

    return removed;
  }
}

// Singleton instance
export const toolExecutor = new ToolExecutor();
