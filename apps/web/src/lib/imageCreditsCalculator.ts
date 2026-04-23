/**
 * Image Credit Calculator - Frontend Mirror of Backend Logic
 * Used for real-time credit cost estimation for image generation
 */

export interface ImageCreditParams {
  model: 'sd3' | 'flux' | 'dalle3' | 'recraft' | 'ideogram' | 'playground';
  quality?: 'standard' | 'high' | 'hd' | 'premium';
  count?: number;
  width?: number;
  height?: number;
}

export interface ImageCreditResult {
  baseCredits: number;
  qualityCredits: number;
  countCredits: number;
  resolutionCredits: number;
  totalCredits: number;
}

/**
 * Model base cost mapping
 */
const MODEL_COSTS: Record<string, number> = {
  'sd3': 3,        // Stable Diffusion 3 - balanced
  'flux': 2,       // Flux - fast and efficient
  'dalle3': 8,     // DALL-E 3 - premium quality
  'recraft': 4,    // Recraft - specialized for design
  'ideogram': 3,   // Ideogram - good for text
  'playground': 2, // Playground v2 - fast
};

/**
 * Calculate quality multiplier
 */
function getQualityMultiplier(model: string, quality?: string): number {
  const normalizedQuality = quality?.toLowerCase() || 'standard';
  
  if (normalizedQuality === 'hd' || normalizedQuality === 'premium') {
    return 1.5;
  } else if (normalizedQuality === 'high') {
    return 1.25;
  }
  return 1; // standard
}

/**
 * Calculate resolution multiplier
 */
function getResolutionMultiplier(width?: number, height?: number): number {
  if (!width || !height) return 1;
  
  const pixelCount = width * height;
  
  // Base: 512x512 = 262,144 pixels
  // 1024x1024 = 1,048,576 pixels (4x)
  // 1792x1024 = 1,835,008 pixels (7x)
  
  if (pixelCount <= 262144) {
    return 0.8; // -20% for smaller images
  } else if (pixelCount <= 1048576) {
    return 1; // standard
  } else if (pixelCount <= 1835008) {
    return 1.5; // +50% for large images
  }
  
  return 2; // 2x for ultra-large
}

/**
 * Calculate count multiplier (slight discount for bulk generation)
 */
function getCountMultiplier(count: number): number {
  if (count <= 1) return 1;
  if (count <= 2) return 1.8; // 10% discount per image
  if (count <= 4) return 3.5; // 15% discount per image
  return 5.2; // 20% discount per image (max 4)
}

/**
 * Calculate the credits required for image generation
 * @param params - Generation parameters
 * @returns Breakdown of credits and total
 */
export function calculateImageCreditsRequired(params: ImageCreditParams): ImageCreditResult {
  const baseCredits = MODEL_COSTS[params.model] || 3;
  
  const qualityMultiplier = getQualityMultiplier(params.model, params.quality);
  const qualityCredits = Math.round(baseCredits * (qualityMultiplier - 1));
  
  const count = params.count || 1;
  const countCredits = Math.round(getCountMultiplier(count) - 1);
  
  const resolutionMultiplier = getResolutionMultiplier(params.width, params.height);
  const resolutionCredits = Math.round(baseCredits * (resolutionMultiplier - 1));
  
  const totalCredits = Math.max(
    1,
    baseCredits + qualityCredits + countCredits + resolutionCredits
  );

  return {
    baseCredits,
    qualityCredits,
    countCredits,
    resolutionCredits,
    totalCredits: Math.ceil(totalCredits * count),
  };
}

/**
 * Calculate only the total credits (for quick lookups)
 * @param params - Generation parameters
 * @returns Total credits required
 */
export function calculateTotalImageCredits(params: ImageCreditParams): number {
  return calculateImageCreditsRequired(params).totalCredits;
}

/**
 * Get model info and pricing
 */
export const IMAGE_MODELS = {
  'sd3': {
    name: 'Stable Diffusion 3',
    description: 'Balanced quality and speed',
    costPerImage: 3,
    speeds: ['fast', 'normal', 'quality'],
  },
  'flux': {
    name: 'Flux',
    description: 'Fast and efficient image generation',
    costPerImage: 2,
    speeds: ['very fast'],
  },
  'dalle3': {
    name: 'DALL-E 3',
    description: 'Premium quality images',
    costPerImage: 8,
    speeds: ['normal'],
  },
  'recraft': {
    name: 'Recraft',
    description: 'Specialized for design and branding',
    costPerImage: 4,
    speeds: ['normal'],
  },
  'ideogram': {
    name: 'Ideogram',
    description: 'Excellent for text-heavy content',
    costPerImage: 3,
    speeds: ['normal'],
  },
  'playground': {
    name: 'Playground v2',
    description: 'Fast and versatile generation',
    costPerImage: 2,
    speeds: ['fast'],
  },
} as const;

/**
 * Get recommended model based on use case
 */
export function getRecommendedModel(useCase: 'quality' | 'speed' | 'balanced' | 'design'): string {
  switch (useCase) {
    case 'quality':
      return 'dalle3';
    case 'speed':
      return 'flux';
    case 'design':
      return 'recraft';
    case 'balanced':
    default:
      return 'sd3';
  }
}
