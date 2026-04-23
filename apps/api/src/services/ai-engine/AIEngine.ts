/**
 * Unified AI Engine
 * Central orchestrator for all AI operations with dynamic provider selection
 */

import { logger } from '@/utils/logger';
import { env } from '@/utils/env';
import {
  AIEngineConfig,
  AITool,
  AIModality,
  ProviderName,
  ToolExecutionRequest,
  ToolExecutionResult,
  ExecutionStatus,
} from './types';
import { toolRegistry, ToolRegistry } from './ToolRegistry';
import { toolExecutor, ToolExecutor } from './ToolExecutor';
import { apiKeyManager, APIKeyManager } from './APIKeyManager';
import { AIProviderFactory } from '../providers/AIProviderFactory';

export interface AIEngineOptions {
  config?: Partial<AIEngineConfig>;
  autoInitialize?: boolean;
}

export class AIEngine {
  private registry: ToolRegistry;
  private executor: ToolExecutor;
  private keyManager: APIKeyManager;
  private config: AIEngineConfig;
  private initialized: boolean = false;

  constructor(options: AIEngineOptions = {}) {
    this.registry = toolRegistry;
    this.executor = toolExecutor;
    this.keyManager = apiKeyManager;

    // Setup configuration
    this.config = {
      environment: (env.environment as 'development' | 'staging' | 'production') || 'production',
      redisUrl: env.redis_url || 'redis://localhost:6379',
      providers: {
        'stability-ai': { enabled: true, priority: 1 },
        'openai': { enabled: true, priority: 2 },
        'elevenlabs': { enabled: true, priority: 1 },
        'runwayml': { enabled: true, priority: 2 },
        'mock': { enabled: true, priority: 100 },
      },
      jobQueue: {
        concurrency: 5,
        maxAttempts: 3,
        timeout: 3600000, // 1 hour
        backoffMultiplier: 2,
      },
      ...options.config,
    };

    if (options.autoInitialize) {
      this.initialize();
    }

    logger.info('AI Engine initialized', {
      environment: this.config.environment,
      providers: Object.keys(this.config.providers),
    });
  }

  /**
   * Initialize and validate the engine
   */
  async initialize(): Promise<void> {
    try {
      logger.info('Initializing AI Engine...');

      // Validate all configured providers
      for (const [providerName, config] of Object.entries(this.config.providers)) {
        if (!config?.enabled) continue;

        const validation = this.keyManager.validateProvider(providerName as ProviderName);
        if (!validation.valid && providerName !== 'mock') {
          logger.warn(`Provider ${providerName} is missing keys`, { missing: validation.missing });
        } else if (validation.valid) {
          logger.info(`Provider ${providerName} is configured correctly`);
        }
      }

      this.initialized = true;
      logger.info('AI Engine initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize AI Engine', { error });
      throw error;
    }
  }

  /**
   * Execute a tool and return result immediately
   */
  async executeSync(
    toolId: string,
    input: Record<string, unknown>,
    userId?: string
  ): Promise<ToolExecutionResult> {
    const request: ToolExecutionRequest = {
      toolId,
      input,
      metadata: { userId },
    };

    return this.executor.execute(request);
  }

  /**
   * Submit a tool for async execution
   */
  async executeAsync(
    toolId: string,
    input: Record<string, unknown>,
    userId?: string
  ): Promise<{ jobId: string; status: ExecutionStatus }> {
    const request: ToolExecutionRequest = {
      toolId,
      input,
      metadata: { userId },
    };

    return this.executor.submitAsync(request);
  }

  /**
   * Get status of an async job
   */
  getJobStatus(jobId: string): ExecutionStatus | null {
    return this.executor.getJobStatus(jobId);
  }

  /**
   * Cancel an async job
   */
  cancelJob(jobId: string): boolean {
    return this.executor.cancelJob(jobId);
  }

  /**
   * Get a tool by ID
   */
  getTool(toolId: string): AITool | null {
    return this.registry.getTool(toolId);
  }

  /**
   * Get all tools or filtered tools
   */
  getTools(filter?: { provider?: ProviderName; modality?: AIModality; status?: string }): AITool[] {
    return this.registry.getAllTools(filter);
  }

  /**
   * Get the best tool for a modality
   * Returns the first active tool for the modality with highest priority
   */
  getBestToolFor(modality: AIModality): AITool | null {
    const tools = this.registry
      .getToolsByModality(modality)
      .filter((t) => t.status === 'active')
      .sort((a, b) => {
        const priorityA = this.config.providers[a.provider]?.priority ?? 999;
        const priorityB = this.config.providers[b.provider]?.priority ?? 999;
        return priorityA - priorityB;
      });

    return tools.length > 0 ? tools[0] : null;
  }

  /**
   * Quick helper: Generate video from text
   */
  async generateVideo(
    prompt: string,
    options?: { duration?: number; quality?: 'standard' | 'high'; userId?: string }
  ): Promise<ToolExecutionResult> {
    const tool = this.getBestToolFor('video');
    if (!tool) {
      return {
        success: false,
        error: {
          code: 'NO_VIDEO_TOOL',
          message: 'No video generation tool available',
        },
        executionTime: 0,
        costUsed: 0,
      };
    }

    return this.executeSync(
      tool.id,
      {
        prompt,
        duration: options?.duration ?? 5,
        quality: options?.quality ?? 'standard',
      },
      options?.userId
    );
  }

  /**
   * Quick helper: Generate image from text
   */
  async generateImage(
    prompt: string,
    options?: { width?: number; height?: number; count?: number; userId?: string }
  ): Promise<ToolExecutionResult> {
    const tool = this.getBestToolFor('image');
    if (!tool) {
      return {
        success: false,
        error: {
          code: 'NO_IMAGE_TOOL',
          message: 'No image generation tool available',
        },
        executionTime: 0,
        costUsed: 0,
      };
    }

    return this.executeSync(
      tool.id,
      {
        prompt,
        width: options?.width ?? 1024,
        height: options?.height ?? 1024,
        count: options?.count ?? 1,
      },
      options?.userId
    );
  }

  /**
   * Quick helper: Generate voice from text
   */
  async generateVoice(
    text: string,
    options?: { voice?: string; language?: string; userId?: string }
  ): Promise<ToolExecutionResult> {
    const tool = this.getBestToolFor('voice');
    if (!tool) {
      return {
        success: false,
        error: {
          code: 'NO_VOICE_TOOL',
          message: 'No voice generation tool available',
        },
        executionTime: 0,
        costUsed: 0,
      };
    }

    return this.executeSync(
      tool.id,
      {
        text,
        voice: options?.voice ?? 'default',
        language: options?.language ?? 'en',
      },
      options?.userId
    );
  }

  /**
   * Register a new tool
   */
  registerTool(tool: AITool): void {
    this.registry.register(tool);
    logger.info(`Tool registered: ${tool.id}`, { provider: tool.provider, modality: tool.modality });
  }

  /**
   * Get all available modalities
   */
  getModalities(): AIModality[] {
    return this.registry.getAllModalities();
  }

  /**
   * Get all available providers
   */
  getProviders(): ProviderName[] {
    return this.registry.getAllProviders();
  }

  /**
   * List all configured providers and their status
   */
  getProviderStatus(): Array<{
    provider: ProviderName;
    configured: boolean;
    requestCount: number;
    errorCount: number;
    lastUsed?: Date;
  }> {
    return this.keyManager.getSummary();
  }

  /**
   * Get engine diagnostics
   */
  async getDiagnostics(): Promise<{
    initialized: boolean;
    environment: string;
    toolRegistry: ReturnType<ToolRegistry['getSummary']>;
    providers: ReturnType<APIKeyManager['getSummary']>;
    executor: ReturnType<ToolExecutor['getStats']>;
    capabilities: {
      modalities: AIModality[];
      providers: ProviderName[];
      totalTools: number;
    };
  }> {
    return {
      initialized: this.initialized,
      environment: this.config.environment,
      toolRegistry: this.registry.getSummary(),
      providers: this.keyManager.getSummary(),
      executor: this.executor.getStats(),
      capabilities: {
        modalities: this.getModalities(),
        providers: this.getProviders(),
        totalTools: this.registry.getAllTools().length,
      },
    };
  }

  /**
   * Set environment for a provider
   */
  setProviderEnvironment(provider: ProviderName, environment: 'development' | 'staging' | 'production'): void {
    this.config.providers[provider] = this.config.providers[provider] || {};
    this.config.providers[provider]!.enabled = true;
  }

  /**
   * Enable/disable a provider
   */
  setProviderEnabled(provider: ProviderName, enabled: boolean): void {
    if (!this.config.providers[provider]) {
      this.config.providers[provider] = {};
    }
    this.config.providers[provider]!.enabled = enabled;
  }

  /**
   * Is the engine initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get engine configuration
   */
  getConfig(): AIEngineConfig {
    return { ...this.config };
  }

  /**
   * Get executor for direct access (advanced usage)
   */
  getExecutor(): ToolExecutor {
    return this.executor;
  }

  /**
   * Get registry for direct access (advanced usage)
   */
  getRegistry(): ToolRegistry {
    return this.registry;
  }

  /**
   * Get key manager for direct access (advanced usage)
   */
  getKeyManager(): APIKeyManager {
    return this.keyManager;
  }
}

// Singleton instance - automatically initialize
export const aiEngine = new AIEngine({ autoInitialize: true });
