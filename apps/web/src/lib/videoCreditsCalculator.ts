/**
 * Video Generation Credit Calculator
 * Used for real-time credit cost estimation for video generation models
 */

export type VideoModel =
  | 'runway-gen2'
  | 'pika-labs'
  | 'luma-dream'
  | 'kling-video'
  | 'veo'
  | 'sora';

export type VideoQuality = 'standard' | 'high' | 'ultra' | '4k' | '8k';

export interface VideoGenerationCreditParams {
  model: VideoModel;
  durationSeconds?: number;
  quality?: VideoQuality;
  aspectRatio?: string;
  additionalOptions?: Record<string, unknown>;
}

export interface VideoGenerationCreditResult {
  baseCredits: number;
  durationMultiplier: number;
  qualityMultiplier: number;
  totalCredits: number;
}

/**
 * Base credit cost per model
 */
const MODEL_COSTS: Record<VideoModel, number> = {
  'runway-gen2': 15,
  'pika-labs': 12,
  'luma-dream': 18,
  'kling-video': 10,
  'veo': 20,
  'sora': 30,
};

/**
 * Model information
 */
const MODEL_INFO: Record<VideoModel, { name: string; description: string; maxDuration: number }> = {
  'runway-gen2': {
    name: 'Runway Gen-2',
    description: 'Professional motion and style consistency',
    maxDuration: 120,
  },
  'pika-labs': {
    name: 'Pika Labs',
    description: 'Fast creative generation with style transfer',
    maxDuration: 60,
  },
  'luma-dream': {
    name: 'Luma Dream Machine',
    description: 'Physics-based with realistic motion',
    maxDuration: 120,
  },
  'kling-video': {
    name: 'Kling Video',
    description: 'Ultra-fast with excellent motion synthesis',
    maxDuration: 60,
  },
  'veo': {
    name: 'Veo (Google)',
    description: 'Next-gen photorealism (Coming Soon)',
    maxDuration: 180,
  },
  'sora': {
    name: 'Sora (OpenAI)',
    description: 'Hollywood-quality output (Coming Soon)',
    maxDuration: 120,
  },
};

/**
 * Calculate duration multiplier based on video length
 */
function getDurationMultiplier(seconds?: number): number {
  if (!seconds) return 1;

  // Base: up to 30 seconds
  // 30-60s: 1.25x
  // 60-90s: 1.5x
  // 90+s: 2x

  if (seconds <= 30) return 1;
  if (seconds <= 60) return 1.25;
  if (seconds <= 90) return 1.5;
  return 2;
}

/**
 * Calculate quality multiplier
 */
function getQualityMultiplier(quality?: VideoQuality): number {
  const multipliers: Record<VideoQuality, number> = {
    'standard': 1,
    'high': 1.3,
    'ultra': 1.6,
    '4k': 2,
    '8k': 3,
  };
  return multipliers[quality || 'standard'];
}

/**
 * Calculate the credits required for video generation
 * @param params - Generation parameters
 * @returns Breakdown of credits and total
 */
export function calculateVideoGenerationCreditsRequired(
  params: VideoGenerationCreditParams
): VideoGenerationCreditResult {
  const baseCredits = MODEL_COSTS[params.model] || 15;
  const durationMultiplier = getDurationMultiplier(params.durationSeconds);
  const qualityMultiplier = getQualityMultiplier(params.quality);

  const totalMultiplier = durationMultiplier * qualityMultiplier;
  const totalCredits = Math.ceil(baseCredits * totalMultiplier);

  return {
    baseCredits,
    durationMultiplier: Math.round(durationMultiplier * 100) / 100,
    qualityMultiplier: Math.round(qualityMultiplier * 100) / 100,
    totalCredits,
  };
}

/**
 * Calculate only the total credits (for quick lookups)
 * @param params - Generation parameters
 * @returns Total credits required
 */
export function calculateTotalVideoCredits(params: VideoGenerationCreditParams): number {
  return calculateVideoGenerationCreditsRequired(params).totalCredits;
}

/**
 * Get all available video models
 */
export const VIDEO_MODELS = {
  'runway-gen2': {
    ...MODEL_INFO['runway-gen2'],
    baseCredits: 15,
    quality: 'Professional',
    speed: 'Fast',
  },
  'pika-labs': {
    ...MODEL_INFO['pika-labs'],
    baseCredits: 12,
    quality: 'Excellent',
    speed: 'Very Fast',
  },
  'luma-dream': {
    ...MODEL_INFO['luma-dream'],
    baseCredits: 18,
    quality: 'Exceptional',
    speed: 'Moderate',
  },
  'kling-video': {
    ...MODEL_INFO['kling-video'],
    baseCredits: 10,
    quality: 'Good',
    speed: 'Ultra Fast',
  },
  'veo': {
    ...MODEL_INFO['veo'],
    baseCredits: 20,
    quality: 'Outstanding',
    speed: 'Coming Soon',
  },
  'sora': {
    ...MODEL_INFO['sora'],
    baseCredits: 30,
    quality: 'Hollywood',
    speed: 'Coming Soon',
  },
} as const;

/**
 * Get model info
 */
export function getModelInfo(model: VideoModel) {
  return MODEL_INFO[model];
}

/**
 * Get model cost
 */
export function getModelCost(model: VideoModel): number {
  return MODEL_COSTS[model] || 15;
}

/**
 * Get estimated processing time based on model and duration
 */
export function getEstimatedProcessingTime(model: VideoModel, durationSeconds?: number): number {
  const baseTime: Record<VideoModel, number> = {
    'runway-gen2': 120,
    'pika-labs': 90,
    'luma-dream': 150,
    'kling-video': 60,
    'veo': 180,
    'sora': 300,
  };

  let time = baseTime[model] || 120;

  // Add time for longer videos
  if (durationSeconds) {
    if (durationSeconds > 60) time += 60;
    if (durationSeconds > 90) time += 60;
  }

  return time;
}

/**
 * Get all models sorted by speed
 */
export function getModelsBySpeeed(): VideoModel[] {
  return ['kling-video', 'pika-labs', 'runway-gen2', 'luma-dream', 'veo', 'sora'];
}

/**
 * Get all models sorted by quality
 */
export function getModelsByQuality(): VideoModel[] {
  return ['sora', 'veo', 'luma-dream', 'runway-gen2', 'pika-labs', 'kling-video'];
}

/**
 * Get all models sorted by cost
 */
export function getModelsByCost(): VideoModel[] {
  return ['kling-video', 'pika-labs', 'runway-gen2', 'luma-dream', 'veo', 'sora'];
}

/**
 * Check if model is available (not coming soon)
 */
export function isModelAvailable(model: VideoModel): boolean {
  return !['veo', 'sora'].includes(model);
}

/**
 * Get available models only
 */
export function getAvailableModels(): VideoModel[] {
  return (['runway-gen2', 'pika-labs', 'luma-dream', 'kling-video'] as const) satisfies readonly VideoModel[];
}
