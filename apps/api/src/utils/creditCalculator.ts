/**
 * Credit Calculator for Video Generation
 * 
 * Formula:
 * Base cost: 10 credits
 * Duration: +2 credits per 5 seconds
 * Music: +5 credits
 * Subtitles: +3 credits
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
  const parts = [`Base: ${result.baseCredits}`, `Duration: ${result.durationCredits}`, `Music: ${result.musicCredits}`, `Subtitles: ${result.subtitleCredits}`];
  return `${parts.join(' + ')} = ${result.totalCredits} credits`;
}
