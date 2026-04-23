/**
 * AI Engine - Unified Types for all AI modalities
 */

// =============================================================================
// Tool Types
// =============================================================================

export type AIModality = 'video' | 'image' | 'voice' | 'voice-cloning' | 'editing' | 'image-editing' | 'text';
export type ProviderName = 'stability-ai' | 'openai' | 'elevenlabs' | 'elevenlabs-tts' | 'openai-tts' | 'bark' | 'rvc' | 'runwayml' | 'mock' | 'removal-ai' | 'upscayl' | 'faceapi' | 'adobe' | 'runway-gen2' | 'pika-labs' | 'luma-ai' | 'kling-video' | 'veo-ai' | 'sora' | string;

/**
 * Tool configuration and metadata
 */
export interface AITool {
  id: string;
  name: string;
  provider: ProviderName;
  modality: AIModality;
  description: string;
  version: string;
  status: 'active' | 'beta' | 'deprecated';
  
  // Input/output specifications
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
  
  // Cost in credits
  costPerUnit: number;
  
  // Configuration
  maxDuration?: number; // seconds
  maxFileSize?: number; // bytes
  supportedFormats?: string[];
  rateLimit?: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
}

/**
 * Tool execution request
 */
export interface ToolExecutionRequest {
  toolId: string;
  input: Record<string, unknown>;
  metadata?: {
    userId?: string;
    projectId?: string;
    tags?: string[];
  };
}

/**
 * Tool execution result
 */
export interface ToolExecutionResult {
  success: boolean;
  output?: Record<string, unknown>;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  executionTime: number; // milliseconds
  costUsed: number; // credits
  metadata?: {
    providerId?: string;
    externalJobId?: string;
    warnings?: string[];
  };
}

/**
 * Tool execution status for long-running jobs
 */
export interface ExecutionStatus {
  jobId: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress?: number; // 0-100
  startedAt?: Date;
  completedAt?: Date;
  result?: ToolExecutionResult;
}

// =============================================================================
// Provider Types
// =============================================================================

/**
 * Unified provider interface for all modalities
 */
export interface AIProvider {
  name: ProviderName;
  modalities: AIModality[];
  
  /**
   * Execute a tool/operation
   */
  execute(toolId: string, input: Record<string, unknown>): Promise<Record<string, unknown>>;
  
  /**
   * Check status of a long-running job
   */
  getJobStatus(jobId: string): Promise<ExecutionStatus>;
  
  /**
   * Cancel a running job
   */
  cancelJob(jobId: string): Promise<void>;
  
  /**
   * Validate that all required API keys are configured
   */
  validateConfiguration(): Promise<boolean>;
  
  /**
   * Get provider info and supported tools
   */
  getInfo(): Promise<{
    name: ProviderName;
    modalities: AIModality[];
    tools: AITool[];
    authenticated: boolean;
  }>;
}

// =============================================================================
// Video Modality Specific Types
// =============================================================================

export interface VideoGenerationParams {
  prompt: string;
  duration?: number; // seconds
  width?: number;
  height?: number;
  fps?: number;
  style?: string;
  quality?: 'standard' | 'high';
}

export interface VideoGenerationResult {
  videoUrl: string;
  duration: number;
  width: number;
  height: number;
  size: number; // bytes
  format: string;
}

// =============================================================================
// Image Modality Specific Types
// =============================================================================

export interface ImageGenerationParams {
  prompt: string;
  width?: number;
  height?: number;
  style?: string;
  quality?: 'standard' | 'high' | 'ultra';
  count?: number;
}

export interface ImageGenerationResult {
  images: Array<{
    url: string;
    width: number;
    height: number;
    seed?: number;
  }>;
}

// =============================================================================
// Voice Modality Specific Types
// =============================================================================

export interface VoiceGenerationParams {
  text: string;
  voice?: string;
  language?: string;
  speed?: number;
  tone?: string;
}

export interface VoiceGenerationResult {
  audioUrl: string;
  duration: number;
  format: string;
}

// =============================================================================
// Editing Modality Specific Types
// =============================================================================

export interface EditingParams {
  operation: 'trim' | 'resize' | 'speed' | 'effect' | 'merge' | 'add-subtitle';
  videoUrl?: string;
  videoUrls?: string[];
  parameters: Record<string, unknown>;
}

export interface EditingResult {
  videoUrl: string;
  duration: number;
  format: string;
}

// =============================================================================
// API Key Management
// =============================================================================

export interface APIKeyConfig {
  provider: ProviderName;
  keys: Record<string, string>; // e.g., { 'api_key': '...', 'secret': '...' }
  environment?: string; // 'development' | 'staging' | 'production'
  active: boolean;
  createdAt: Date;
  rotatedAt?: Date;
}

export interface APIKeyMetadata {
  provider: ProviderName;
  lastUsed?: Date;
  requestCount: number;
  errorCount: number;
  rateLimitStatus?: {
    remaining: number;
    resetAt?: Date;
  };
}

// =============================================================================
// Job Queue Types
// =============================================================================

export interface AIJobPayload {
  toolId: string;
  input: Record<string, unknown>;
  userId?: string;
  projectId?: string;
  credits?: number;
  maxRetries?: number;
  timeout?: number; // milliseconds
}

export interface AIJobResult {
  jobId: string;
  toolId: string;
  status: 'success' | 'failure' | 'cancelled';
  output?: Record<string, unknown>;
  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
  creditUsed: number;
  duration: number; // milliseconds
  completedAt: Date;
}

// =============================================================================
// Engine Configuration
// =============================================================================

export interface AIEngineConfig {
  environment: 'development' | 'staging' | 'production';
  redisUrl: string;
  providers: {
    [key in ProviderName]?: {
      enabled: boolean;
      priority?: number; // for fallback logic
      config?: Record<string, unknown>;
    };
  };
  jobQueue: {
    concurrency: number;
    maxAttempts: number;
    timeout: number; // milliseconds
    backoffMultiplier: number;
  };
}
