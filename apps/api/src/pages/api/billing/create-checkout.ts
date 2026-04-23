/**
 * API endpoint: Create Stripe checkout session
 * POST /api/billing/create-checkout
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { StripeService } from '@/services/stripe.service';
import { logger } from '@/utils/logger';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { creditTier } = req.body;

    if (!creditTier) {
      return res.status(400).json({ error: 'Credit tier is required' });
    }

    const stripeService = new StripeService(prisma);

    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?status=success`;
    const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?status=cancelled`;

    const session_data = await stripeService.createCheckoutSession(
      session.user.id,
      creditTier,
      successUrl,
      cancelUrl
    );

    logger.info(`Checkout session created for user ${session.user.id}`);

    return res.status(200).json({
      sessionId: session_data.id,
      url: session_data.url,
    });
  } catch (error: any) {
    logger.error('Checkout session creation failed:', error);
    return res.status(500).json({
      error: error.message || 'Internal server error',
    });
  }
}
