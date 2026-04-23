/**
 * Credit Calculator - Frontend Mirror of Backend Logic
 * Used for real-time credit cost estimation
 */

export interface CreditCalculationParams {
  duration: number; // in seconds
  music: boolean;
  subtitles: boolean;
}

export interface CreditCalculationResult {
  baseCredits: number;
  durationCredits: number;
  musicCredits: number;
  subtitleCredits: number;
  totalCredits: number;
}

/**
 * Calculate the credits required for video generation
 * @param params - Generation parameters
 * @returns Breakdown of credits and total
 */
export function calculateCreditsRequired(params: CreditCalculationParams): CreditCalculationResult {
  const baseCredits = 10;
  const durationCredits = Math.ceil((params.duration / 5) * 2);
  const musicCredits = params.music ? 5 : 0;
  const subtitleCredits = params.subtitles ? 3 : 0;

  const totalCredits = baseCredits + durationCredits + musicCredits + subtitleCredits;

  return {
    baseCredits,
    durationCredits,
    musicCredits,
    subtitleCredits,
    totalCredits,
  };
}

/**
 * Calculate only the total credits (for quick lookups)
 * @param params - Generation parameters
 * @returns Total credits required
 */
export function calculateTotalCredits(params: CreditCalculationParams): number {
  return calculateCreditsRequired(params).totalCredits;
}

/**
 * Get human-readable breakdown of credit costs
 * @param result - Result from calculateCreditsRequired
 * @returns Formatted string
 */
export function formatCreditBreakdown(result: CreditCalculationResult): string {
  const parts = [
    `Base: ${result.baseCredits}`,
    result.durationCredits > 0 && `Duration: ${result.durationCredits}`,
    result.musicCredits > 0 && `Music: ${result.musicCredits}`,
    result.subtitleCredits > 0 && `Subtitles: ${result.subtitleCredits}`,
  ].filter(Boolean);

  return `${parts.join(' + ')} = ${result.totalCredits} credits`;
}
