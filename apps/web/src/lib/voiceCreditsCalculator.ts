/**
 * Voice Generation & Cloning Credit Calculator
 * Calculates dynamic credits based on model, duration, and quality parameters
 */

// =============================================================================
// Types
// =============================================================================

export type VoiceModel = 'elevenlabs' | 'openai-tts' | 'bark' | 'rvc-clone';
export type VoiceQuality = 'standard' | 'high' | 'premium';
export type AudioFormat = 'mp3' | 'wav' | 'flac';

export interface VoiceGenerationParams {
  model: VoiceModel;
  textLength: number; // in characters
  quality?: VoiceQuality;
  format?: AudioFormat;
  isCloning?: boolean; // true if voice cloning (RVC)
  voiceUploadSize?: number; // in bytes, for voice clone uploads
}

export interface CreditCalculation {
  baseCredits: number;
  textLengthMultiplier: number;
  qualityMultiplier: number;
  cloningMultiplier: number;
  totalCredits: number;
  breakdown: {
    base: number;
    fromTextLength: number;
    fromQuality: number;
    fromCloning: number;
  };
}

// =============================================================================
// Model Configuration
// =============================================================================

export const VOICE_MODELS: Record<
  VoiceModel,
  {
    name: string;
    baseCredits: number;
    maxCharacters: number;
    speed: 'ultra-fast' | 'fast' | 'balanced' | 'premium';
    quality: VoiceQuality[];
    description: string;
  }
> = {
  'elevenlabs': {
    name: 'ElevenLabs',
    baseCredits: 3,
    maxCharacters: 5000,
    speed: 'fast',
    quality: ['standard', 'high', 'premium'],
    description: 'Premium natural-sounding voice with 29+ languages',
  },
  'openai-tts': {
    name: 'OpenAI TTS',
    baseCredits: 2,
    maxCharacters: 4096,
    speed: 'balanced',
    quality: ['standard', 'high'],
    description: 'Natural speech patterns with multiple voices',
  },
  'bark': {
    name: 'Bark',
    baseCredits: 1,
    maxCharacters: 3000,
    speed: 'ultra-fast',
    quality: ['standard'],
    description: 'Open-source voice synthesis with diverse speakers',
  },
  'rvc-clone': {
    name: 'RVC Voice Clone',
    baseCredits: 5,
    maxCharacters: 5000,
    speed: 'premium',
    quality: ['standard', 'high', 'premium'],
    description: 'AI voice cloning from reference audio',
  },
};

// =============================================================================
// Multiplier Functions
// =============================================================================

/**
 * Calculate multiplier based on text length
 * Longer text is cheaper per character (volume discount)
 */
export function getTextLengthMultiplier(textLength: number): number {
  if (textLength <= 100) return 1.0; // <= 100 chars: no premium
  if (textLength <= 500) return 0.95; // 100-500: 5% discount
  if (textLength <= 1000) return 0.90; // 500-1000: 10% discount
  if (textLength <= 2000) return 0.85; // 1000-2000: 15% discount
  return 0.80; // 2000+: 20% discount (max)
}

/**
 * Calculate multiplier based on audio quality
 */
export function getQualityMultiplier(quality: VoiceQuality = 'standard'): number {
  switch (quality) {
    case 'standard':
      return 1.0;
    case 'high':
      return 1.5;
    case 'premium':
      return 2.0;
    default:
      return 1.0;
  }
}

/**
 * Calculate additional multiplier for voice cloning requests
 * Includes processing overhead for reference audio analysis
 */
export function getCloningMultiplier(isCloning: boolean): number {
  return isCloning ? 1.8 : 1.0; // +80% for cloning overhead
}

// =============================================================================
// Main Calculation Functions
// =============================================================================

/**
 * Calculate credits required for text-to-speech generation
 */
export function calculateVoiceGenerationCreditsRequired(
  params: VoiceGenerationParams
): CreditCalculation {
  const { model, textLength, quality = 'standard', isCloning = false } = params;

  const modelConfig = VOICE_MODELS[model];
  if (!modelConfig) {
    throw new Error(`Unknown voice model: ${model}`);
  }

  const baseCredits = modelConfig.baseCredits;

  // Calculate multipliers
  const textLengthMultiplier = getTextLengthMultiplier(textLength);
  const qualityMultiplier = getQualityMultiplier(quality);
  const cloningMultiplier = getCloningMultiplier(isCloning);

  // Calculate breakdown
  const creditsFromTextLength = baseCredits * (textLengthMultiplier - 1);
  const creditsFromQuality = baseCredits * (qualityMultiplier - 1);
  const creditsFromCloning = baseCredits * (cloningMultiplier - 1);

  // Total calculation
  const totalCredits = Math.ceil(
    baseCredits * textLengthMultiplier * qualityMultiplier * cloningMultiplier
  );

  return {
    baseCredits,
    textLengthMultiplier,
    qualityMultiplier,
    cloningMultiplier,
    totalCredits,
    breakdown: {
      base: baseCredits,
      fromTextLength: creditsFromTextLength,
      fromQuality: creditsFromQuality,
      fromCloning: creditsFromCloning,
    },
  };
}

/**
 * Calculate total credits including voice upload processing
 */
export function calculateTotalVoiceCredits(
  textLength: number,
  model: VoiceModel,
  quality: VoiceQuality = 'standard',
  voiceUploadSize: number = 0
): number {
  const generation = calculateVoiceGenerationCreditsRequired({
    model,
    textLength,
    quality,
    isCloning: voiceUploadSize > 0,
    voiceUploadSize,
  });

  // Add upload processing cost (1 credit per 10MB)
  const uploadProcessingCredits = Math.ceil(voiceUploadSize / (10 * 1024 * 1024));

  return generation.totalCredits + uploadProcessingCredits;
}

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Get estimated generation time
 */
export function getEstimatedProcessingTime(
  textLength: number,
  model: VoiceModel
): { min: number; max: number } {
  const charactersPerSecond = textLength / 150; // Average reading speed

  const modelConfig = VOICE_MODELS[model];
  const baseTime = (charactersPerSecond * 1000) / 2; // Half of reading time

  switch (model) {
    case 'elevenlabs':
      return { min: Math.ceil(baseTime), max: Math.ceil(baseTime * 2) };
    case 'openai-tts':
      return { min: Math.ceil(baseTime * 0.8), max: Math.ceil(baseTime * 1.5) };
    case 'bark':
      return { min: Math.ceil(baseTime * 0.5), max: Math.ceil(baseTime) };
    case 'rvc-clone':
      return { min: Math.ceil(baseTime * 3), max: Math.ceil(baseTime * 5) }; // Cloning takes longer
    default:
      return { min: baseTime, max: baseTime * 2 };
  }
}

/**
 * Get models sorted by speed (fastest first)
 */
export function getModelsBySpeed(): VoiceModel[] {
  return ['bark', 'openai-tts', 'elevenlabs', 'rvc-clone'];
}

/**
 * Get models sorted by quality (best first)
 */
export function getModelsByQuality(): VoiceModel[] {
  return ['rvc-clone', 'elevenlabs', 'openai-tts', 'bark'];
}

/**
 * Get models sorted by cost (cheapest first)
 */
export function getModelsByCost(): VoiceModel[] {
  return ['bark', 'openai-tts', 'elevenlabs', 'rvc-clone'];
}

/**
 * Check if model is available
 */
export function isModelAvailable(model: VoiceModel): boolean {
  const config = VOICE_MODELS[model];
  return !!config;
}

/**
 * Get all available voices for a model
 */
export function getAvailableVoices(model: VoiceModel): string[] {
  switch (model) {
    case 'elevenlabs':
      return ['Adam', 'Bella', 'Chris', 'Domi', 'Eli', 'Elli', 'Gigi', 'Giovanni', 'Glinda', 'Ivy', 'Jessie', 'Josh', 'Lah', 'Liam', 'Matilda', 'Michael', 'Mimi', 'Nina', 'Olaf', 'Pablo', 'Sarah', 'Serena', 'Thomas', 'Victoria'];
    case 'openai-tts':
      return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
    case 'bark':
      return ['speaker_0', 'speaker_1', 'speaker_2', 'speaker_3', 'speaker_4', 'speaker_5', 'speaker_6', 'speaker_7', 'speaker_8', 'speaker_9'];
    case 'rvc-clone':
      return ['custom']; // User uploads their own
    default:
      return [];
  }
}

/**
 * Estimate audio duration from text length
 * Average reading speed: 140-160 words per minute
 * Average word: 4.7 characters
 */
export function estimateAudioDuration(textLength: number): number {
  const averageWordLength = 4.7;
  const wordsInText = textLength / averageWordLength;
  const readingSpeedWPM = 150;
  const durationSeconds = (wordsInText / readingSpeedWPM) * 60;
  return Math.ceil(durationSeconds);
}

/**
 * Validate text length for model
 */
export function validateTextLength(
  textLength: number,
  model: VoiceModel
): { valid: boolean; reason?: string } {
  const config = VOICE_MODELS[model];
  if (!config) {
    return { valid: false, reason: 'Unknown model' };
  }

  if (textLength > config.maxCharacters) {
    return {
      valid: false,
      reason: `Text exceeds ${model} limit of ${config.maxCharacters} characters`,
    };
  }

  if (textLength < 1) {
    return { valid: false, reason: 'Text cannot be empty' };
  }

  return { valid: true };
}

/**
 * Format credit cost for display
 */
export function formatCredits(credits: number): string {
  return `${Math.ceil(credits)} credits`;
}

/**
 * Get model info for UI display
 */
export function getModelInfo(model: VoiceModel) {
  return VOICE_MODELS[model] || null;
}
