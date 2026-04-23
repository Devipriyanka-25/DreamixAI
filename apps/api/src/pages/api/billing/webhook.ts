/**
 * API endpoint: Stripe webhook handler
 * POST /api/billing/webhook
 * 
 * This endpoint receives events from Stripe and processes them
 * Make sure to configure the webhook URL in Stripe dashboard:
 * https://dashboard.stripe.com/webhooks
 */

import { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { StripeService } from '@/services/stripe.service';
import { logger } from '@/utils/logger';

// Disable body parsing for webhook
export const config = {
  api: {
    bodyParser: false,
  },
};

/**
 * Helper to get raw body
 */
async function getRawBody(req: NextApiRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      resolve(Buffer.from(data));
    });
    req.on('error', reject);
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rawBody = await getRawBody(req);
    const signature = req.headers['stripe-signature'] as string;

    if (!signature) {
      logger.warn('Webhook request missing stripe-signature header');
      return res.status(400).json({ error: 'Missing stripe-signature header' });
    }

    const stripeService = new StripeService(prisma);
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secret) {
      logger.error('STRIPE_WEBHOOK_SECRET not configured');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    // Verify and parse webhook
    let event: Stripe.Event;
    try {
      event = stripeService.verifyWebhookSignature(rawBody, signature, secret);
    } catch (error: any) {
      logger.error('Webhook signature verification failed:', error.message);
      return res.status(400).json({ error: 'Invalid signature' });
    }

    // Process the event
    await stripeService.handleWebhook(event);

    logger.info(`Webhook processed: ${event.type} (${event.id})`);

    return res.status(200).json({ received: true });
  } catch (error: any) {
    logger.error('Webhook processing failed:', error);
    return res.status(500).json({
      error: error.message || 'Internal server error',
    });
  }
}
