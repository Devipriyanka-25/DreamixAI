/**
 * Configuration for credit tiers and pricing
 */

export interface CreditTier {
  id: string;
  name: string;
  description: string;
  credits: number;
  priceCents: number; // in cents (e.g., 999 = $9.99)
  savings: number; // percentage discount vs starter
  features: string[];
  bestFor: string;
  popular?: boolean;
}

export const CREDIT_TIERS: Record<string, CreditTier> = {
  starter: {
    id: 'starter',
    name: 'Starter Pack',
    description: 'Perfect for trying it out',
    credits: 100,
    priceCents: 999, // $9.99
    savings: 0,
    features: ['100 credits', '~10-20 short videos', 'Email support', '30-day retention'],
    bestFor: 'Content creators',
  },
  pro: {
    id: 'pro',
    name: 'Pro Pack',
    description: 'Most popular for creators',
    credits: 500,
    priceCents: 3999, // $39.99 (20% savings)
    savings: 20,
    features: ['500 credits', '~50-100 videos', 'Priority queue', '90-day retention', 'Chat support'],
    bestFor: 'Regular creators',
    popular: true,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise Pack',
    description: 'For studios and teams',
    credits: 2000,
    priceCents: 12999, // $129.99 (35% savings)
    savings: 35,
    features: [
      '2000 credits',
      '~200-400 videos',
      'Priority support',
      '1-year retention',
      '24/7 support',
      'Bulk billing',
    ],
    bestFor: 'Studios',
  },
};

/**
 * Cost breakdown for different video generation parameters
 * These align with AI provider pricing
 */
export const CREDIT_COSTS = {
  video_generation_base: 2, // Base cost per video
  per_duration_second: 0.1, // Additional cost per second
  with_music: 1, // Add for background music
  with_subtitles: 0.5, // Add for auto-generated subtitles
} as const;

/**
 * Calculate credits needed for a video generation
 */
export function calculateVideoCredits(
  duration: number,
  options: {
    music?: boolean;
    subtitles?: boolean;
  } = {}
): number {
  let credits = CREDIT_COSTS.video_generation_base;

  // Add duration-based cost
  credits += duration * CREDIT_COSTS.per_duration_second;

  // Add optional features
  if (options.music) {
    credits += CREDIT_COSTS.with_music;
  }
  if (options.subtitles) {
    credits += CREDIT_COSTS.with_subtitles;
  }

  return Math.ceil(credits);
}

/**
 * Format credits with currency symbol
 */
export function formatCreditsPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

/**
 * Calculate price per credit
 */
export function pricePerCredit(priceCents: number, credits: number): number {
  return priceCents / credits;
}

/**
 * Compare tiers to show savings
 */
export function getTierComparison() {
  const tiers = Object.values(CREDIT_TIERS);
  const starterPricePerCredit = 999 / 100; // $0.0999 per credit

  return tiers.map((tier) => ({
    ...tier,
    pricePerCredit: tier.priceCents / tier.credits,
    savingsPerCredit: starterPricePerCredit - (tier.priceCents / tier.credits),
  }));
}
