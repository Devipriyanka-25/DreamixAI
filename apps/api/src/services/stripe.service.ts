/**
 * Stripe integration service for payment processing and webhooks
 */

import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import { env } from '@/utils/env';
import { CREDIT_TIERS } from '@/config/creditTiers';

export class StripeService {
  private stripe: Stripe;
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    if (!env.stripeSecretKey) {
      throw new Error('STRIPE_SECRET_KEY environment variable not set');
    }

    this.stripe = new Stripe(env.stripeSecretKey, {
      apiVersion: '2023-10-16',
    });
    this.prisma = prisma;
  }

  /**
   * Create Stripe customer for user
   */
  async createCustomer(userId: string, email: string, name: string) {
    try {
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata: { userId },
      });

      // Store Stripe customer ID in database
      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customer.id },
      });

      console.log(`[Stripe] Customer created: ${customer.id} for user ${userId}`);
      return customer;
    } catch (error) {
      console.error('[Stripe] Customer creation failed:', error);
      throw error;
    }
  }

  /**
   * Get or create customer for user
   */
  async getOrCreateCustomer(userId: string, email: string, name: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { stripeCustomerId: true },
    });

    if (user?.stripeCustomerId) {
      return user.stripeCustomerId;
    }

    const customer = await this.createCustomer(userId, email, name);
    return customer.id;
  }

  /**
   * Create Stripe Checkout session
   */
  async createCheckoutSession(
    userId: string,
    creditTier: string,
    successUrl: string,
    cancelUrl: string
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true, stripeCustomerId: true },
      });

      if (!user?.email) {
        throw new Error('User not found');
      }

      const tierConfig = CREDIT_TIERS[creditTier];
      if (!tierConfig) {
        throw new Error(`Invalid credit tier: ${creditTier}`);
      }

      // Get or create customer
      const customerId = await this.getOrCreateCustomer(
        userId,
        user.email,
        user.name || 'Unknown'
      );

      // Create checkout session
      const session = await this.stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `AIVidStudio Credits - ${tierConfig.name}`,
                description: `${tierConfig.credits} video generation credits`,
                images: ['https://aividstudio.com/logo.png'], // Update with actual logo
              },
              unit_amount: tierConfig.priceCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          userId,
          creditTier,
        },
      });

      // Create pending billing transaction
      await this.prisma.billingTransaction.create({
        data: {
          userId,
          stripePaymentId: session.payment_intent as string || session.id,
          amountCents: tierConfig.priceCents,
          creditsGranted: tierConfig.credits,
          status: 'pending',
        },
      });

      console.log(`[Stripe] Checkout session created: ${session.id}`);
      return session;
    } catch (error) {
      console.error('[Stripe] Checkout session creation failed:', error);
      throw error;
    }
  }

  /**
   * Handle Stripe webhook event
   */
  async handleWebhook(event: Stripe.Event) {
    try {
      switch (event.type) {
        case 'charge.succeeded':
          await this.handleChargeSucceeded(event.data.object as Stripe.Charge);
          break;

        case 'charge.failed':
          await this.handleChargeFailed(event.data.object as Stripe.Charge);
          break;

        case 'charge.refunded':
          await this.handleChargeRefunded(event.data.object as Stripe.Charge);
          break;

        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(
            event.data.object as Stripe.PaymentIntent
          );
          break;

        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(
            event.data.object as Stripe.PaymentIntent
          );
          break;

        default:
          console.log(`[Stripe] Unhandled webhook type: ${event.type}`);
      }

      return event;
    } catch (error) {
      console.error('[Stripe] Webhook handling failed:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(
    body: Buffer,
    signature: string,
    secret: string
  ): Stripe.Event {
    try {
      const event = this.stripe.webhooks.constructEvent(body, signature, secret);
      return event;
    } catch (error: any) {
      throw new Error(`Webhook signature verification failed: ${error.message}`);
    }
  }

  // Private handlers

  private async handleChargeSucceeded(charge: Stripe.Charge) {
    const userId = charge.metadata?.userId;
    if (!userId) {
      console.warn('[Stripe] Charge succeeded but no userId in metadata');
      return;
    }

    const transaction = await this.prisma.billingTransaction.findFirst({
      where: { stripePaymentId: charge.payment_intent as string },
    });

    if (!transaction) {
      console.warn(`[Stripe] Transaction not found for charge: ${charge.id}`);
      return;
    }

    // Add credits to user
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        credits: { increment: transaction.creditsGranted },
        totalCreditsPurchased: { increment: transaction.creditsGranted },
      },
    });

    // Create credit transaction log
    await this.prisma.credit.create({
      data: {
        userId,
        amount: transaction.creditsGranted,
        type: 'purchase',
        description: `Credit purchase via Stripe - ${transaction.creditsGranted} credits`,
      },
    });

    // Update billing transaction
    await this.prisma.billingTransaction.update({
      where: { id: transaction.id },
      data: {
        status: 'completed',
        invoiceUrl: charge.receipt_url || undefined,
      },
    });

    console.log(
      `[Stripe] Payment succeeded: ${charge.id}, added ${transaction.creditsGranted} credits to ${userId}`
    );
  }

  private async handleChargeFailed(charge: Stripe.Charge) {
    const userId = charge.metadata?.userId;

    const transaction = await this.prisma.billingTransaction.findFirst({
      where: { stripePaymentId: charge.payment_intent as string },
    });

    if (transaction) {
      await this.prisma.billingTransaction.update({
        where: { id: transaction.id },
        data: { status: 'failed' },
      });
    }

    console.log(`[Stripe] Payment failed: ${charge.id} for user ${userId}`);
  }

  private async handleChargeRefunded(charge: Stripe.Charge) {
    const userId = charge.metadata?.userId;
    if (!userId) {
      console.warn('[Stripe] Charge refunded but no userId in metadata');
      return;
    }

    const transaction = await this.prisma.billingTransaction.findFirst({
      where: { stripePaymentId: charge.payment_intent as string },
    });

    if (!transaction) {
      console.warn(`[Stripe] Transaction not found for refund: ${charge.id}`);
      return;
    }

    // Refund credits to user
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        credits: { decrement: transaction.creditsGranted },
      },
    });

    // Create credit refund log
    await this.prisma.credit.create({
      data: {
        userId,
        amount: -transaction.creditsGranted,
        type: 'refund',
        description: `Refund for Stripe charge: ${charge.id}`,
      },
    });

    // Update transaction
    await this.prisma.billingTransaction.update({
      where: { id: transaction.id },
      data: {
        status: 'refunded',
        refundedAt: new Date(),
        refundAmount: charge.amount_refunded,
      },
    });

    console.log(
      `[Stripe] Refund processed: ${charge.id}, removed ${transaction.creditsGranted} credits from ${userId}`
    );
  }

  private async handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    // Payment intent succeeded - actual charge will follow
    console.log(`[Stripe] Payment intent succeeded: ${paymentIntent.id}`);
  }

  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
    const userId = paymentIntent.metadata?.userId;

    const transaction = await this.prisma.billingTransaction.findFirst({
      where: { stripePaymentId: paymentIntent.id },
    });

    if (transaction) {
      await this.prisma.billingTransaction.update({
        where: { id: transaction.id },
        data: { status: 'failed' },
      });
    }

    console.log(`[Stripe] Payment intent failed: ${paymentIntent.id} for user ${userId}`);
  }
}
