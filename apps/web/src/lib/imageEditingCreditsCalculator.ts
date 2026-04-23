/**
 * Image Editing Credit Calculator
 * Used for real-time credit cost estimation for image editing tools
 */

export type ImageEditingTool =
  | 'bg-remove'
  | 'upscale'
  | 'face-enhance'
  | 'obj-remove'
  | 'bg-replace'
  | 'color-correct'
  | 'style-transfer'
  | 'face-swap';

export interface ImageEditingCreditParams {
  tool: ImageEditingTool;
  imageSize?: number; // bytes
  megapixels?: number; // image resolution in MP (width * height / 1,000,000)
  scale?: '4x' | '8x'; // for upscale
  quality?: 'standard' | 'high';
}

export interface ImageEditingCreditResult {
  baseCredits: number;
  sizeMultiplier: number;
  qualityMultiplier: number;
  totalCredits: number;
}

/**
 * Tool base cost mapping
 */
const TOOL_COSTS: Record<ImageEditingTool, number> = {
  'bg-remove': 3,
  'upscale': 5,
  'face-enhance': 2,
  'obj-remove': 4,
  'bg-replace': 4,
  'color-correct': 2,
  'style-transfer': 5,
  'face-swap': 6,
};

/**
 * Get tool description
 */
const TOOL_DESCRIPTIONS: Record<ImageEditingTool, { name: string; description: string }> = {
  'bg-remove': {
    name: 'Background Removal',
    description: 'Remove or replace background - transparent or custom color',
  },
  'upscale': {
    name: 'Image Upscale',
    description: 'Enhance and enlarge images up to 4x or 8x resolution',
  },
  'face-enhance': {
    name: 'Face Enhancement',
    description: 'Enhance facial features, clarity, and beauty',
  },
  'obj-remove': {
    name: 'Object Removal',
    description: 'Remove unwanted objects from images',
  },
  'bg-replace': {
    name: 'Replace Background',
    description: 'Replace background with color, image, or AI-generated',
  },
  'color-correct': {
    name: 'Color Correction',
    description: 'Auto-correct white balance, exposure, and saturation',
  },
  'style-transfer': {
    name: 'Style Transfer',
    description: 'Apply artistic styles to images',
  },
  'face-swap': {
    name: 'Face Swap',
    description: 'Swap faces between two images',
  },
};

/**
 * Calculate size multiplier based on image megapixels
 */
function getSizeMultiplier(megapixels?: number): number {
  if (!megapixels) return 1;

  // Base: up to 2MP (e.g., 1920x1080 ≈ 2MP)
  // 2-10MP: 1.25x
  // 10-20MP: 1.5x
  // 20+MP: 2x

  if (megapixels <= 2) return 1;
  if (megapixels <= 10) return 1.25;
  if (megapixels <= 20) return 1.5;
  return 2;
}

/**
 * Calculate upscale multiplier
 */
function getUpscaleMultiplier(scale?: '4x' | '8x'): number {
  if (scale === '8x') return 1.5; // 8x is more expensive
  if (scale === '4x') return 1;
  return 1;
}

/**
 * Calculate quality multiplier
 */
function getQualityMultiplier(quality?: 'standard' | 'high'): number {
  if (quality === 'high') return 1.3; // 30% more for high quality
  return 1;
}

/**
 * Calculate the credits required for image editing
 * @param params - Editing parameters
 * @returns Breakdown of credits and total
 */
export function calculateImageEditingCreditsRequired(
  params: ImageEditingCreditParams
): ImageEditingCreditResult {
  const baseCredits = TOOL_COSTS[params.tool] || 3;
  const sizeMultiplier = getSizeMultiplier(params.megapixels);
  const qualityMultiplier = getQualityMultiplier(params.quality);
  const scaleMultiplier = params.scale ? getUpscaleMultiplier(params.scale) : 1;

  const totalMultiplier = sizeMultiplier * qualityMultiplier * scaleMultiplier;
  const totalCredits = Math.ceil(baseCredits * totalMultiplier);

  return {
    baseCredits,
    sizeMultiplier: Math.round(sizeMultiplier * 100) / 100,
    qualityMultiplier: Math.round(qualityMultiplier * 100) / 100,
    totalCredits,
  };
}

/**
 * Calculate only the total credits (for quick lookups)
 * @param params - Editing parameters
 * @returns Total credits required
 */
export function calculateTotalEditingCredits(params: ImageEditingCreditParams): number {
  return calculateImageEditingCreditsRequired(params).totalCredits;
}

/**
 * Get all available tools
 */
export const IMAGE_EDITING_TOOLS = {
  'bg-remove': {
    ...TOOL_DESCRIPTIONS['bg-remove'],
    baseCredits: 3,
    fastestTime: '5 seconds',
  },
  'upscale': {
    ...TOOL_DESCRIPTIONS['upscale'],
    baseCredits: 5,
    fastestTime: '10 seconds',
  },
  'face-enhance': {
    ...TOOL_DESCRIPTIONS['face-enhance'],
    baseCredits: 2,
    fastestTime: '3 seconds',
  },
  'obj-remove': {
    ...TOOL_DESCRIPTIONS['obj-remove'],
    baseCredits: 4,
    fastestTime: '8 seconds',
  },
  'bg-replace': {
    ...TOOL_DESCRIPTIONS['bg-replace'],
    baseCredits: 4,
    fastestTime: '8 seconds',
  },
  'color-correct': {
    ...TOOL_DESCRIPTIONS['color-correct'],
    baseCredits: 2,
    fastestTime: '2 seconds',
  },
  'style-transfer': {
    ...TOOL_DESCRIPTIONS['style-transfer'],
    baseCredits: 5,
    fastestTime: '10 seconds',
  },
  'face-swap': {
    ...TOOL_DESCRIPTIONS['face-swap'],
    baseCredits: 6,
    fastestTime: '15 seconds',
  },
} as const;

/**
 * Get tool info
 */
export function getToolInfo(tool: ImageEditingTool) {
  return TOOL_DESCRIPTIONS[tool];
}

/**
 * Get tool cost
 */
export function getToolCost(tool: ImageEditingTool): number {
  return TOOL_COSTS[tool] || 3;
}

/**
 * Estimate image size in megapixels
 */
export function estimateMegapixels(width: number, height: number): number {
  return (width * height) / 1000000;
}

/**
 * Get estimated processing time
 */
export function getEstimatedTime(
  tool: ImageEditingTool,
  megapixels?: number
): number {
  const baseTime: Record<ImageEditingTool, number> = {
    'bg-remove': 5,
    'upscale': 10,
    'face-enhance': 3,
    'obj-remove': 8,
    'bg-replace': 8,
    'color-correct': 2,
    'style-transfer': 10,
    'face-swap': 15,
  };

  let time = baseTime[tool] || 5;

  // Add time for larger images
  if (megapixels) {
    if (megapixels > 10) time += 5;
    if (megapixels > 20) time += 10;
  }

  return time;
}
