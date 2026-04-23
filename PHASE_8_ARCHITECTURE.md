# Phase 8: Billing & Credits System

**Target Date:** April 23, 2026  
**Estimated Duration:** 10-14 hours  
**Feature Completion:** 72% → 85%  
**Status:** 🚀 Ready to Implement

---

## 📋 Overview

Phase 8 implements the complete billing system with Stripe integration, credit purchases, subscription management, and payment webhooks. Users purchase credits to generate videos, and the system tracks all transactions.

**Key Components:**
- Stripe integration
- Credit pricing tiers
- Payment processing
- Webhook handling
- Invoice generation
- Billing portal
- Usage analytics

---

## 🎯 Deliverables

### 1. Stripe Service

**File:** `apps/api/src/services/stripe.service.ts` (NEW)

```typescript
export class StripeService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(env.stripeSecretKey || '', {
      apiVersion: '2023-10-16',
    });
  }

  /**
   * Create Stripe customer for user
   */
  async createCustomer(userId: string, email: string, name: string) {
    const customer = await this.stripe.customers.create({
      email,
      name,
      metadata: { userId },
    });

    // Store Stripe customer ID in database
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customer.id },
    });

    return customer;
  }

  /**
   * Create payment intent for credit purchase
   */
  async createPaymentIntent(
    userId: string,
    creditTier: 'starter' | 'pro' | 'enterprise' | 'custom',
    amount: number // in cents
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      throw new Error('Stripe customer not found');
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount, // in cents
      currency: 'usd',
      customer: user.stripeCustomerId,
      metadata: {
        userId,
        creditTier,
      },
      description: `AIVidStudio Credits - ${creditTier}`,
    });

    // Store in database
    const billingTransaction = await prisma.billingTransaction.create({
      data: {
        userId,
        stripePaymentId: paymentIntent.id,
        amountCents: amount,
        creditsGranted: this.calculateCreditsFromAmount(creditTier, amount),
        status: 'pending',
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      transactionId: billingTransaction.id,
      amount,
    };
  }

  /**
   * Create Stripe Checkout session
   */
  async createCheckoutSession(
    userId: string,
    creditTier: CreditTier,
    successUrl: string,
    cancelUrl: string
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    const tierConfig = CREDIT_TIERS[creditTier];

    const session = await this.stripe.checkout.sessions.create({
      customer_email: user?.email,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `AIVidStudio Credits - ${tierConfig.name}`,
              description: `${tierConfig.credits} credits`,
            },
            unit_amount: tierConfig.priceCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        userId,
        creditTier,
      },
    });

    // Create pending transaction
    await prisma.billingTransaction.create({
      data: {
        userId,
        stripePaymentId: session.id,
        amountCents: tierConfig.priceCents,
        creditsGranted: tierConfig.credits,
        status: 'pending',
      },
    });

    return session;
  }

  /**
   * Handle Stripe webhook
   */
  async handleWebhook(body: Buffer, signature: string) {
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        body,
        signature,
        env.stripeWebhookSecret || ''
      );
    } catch (error: any) {
      throw new Error(`Webhook signature verification failed: ${error.message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'charge.refunded':
        await this.handleRefund(event.data.object as Stripe.Charge);
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdate(
          event.data.object as Stripe.Subscription
        );
        break;
    }

    return event;
  }

  private async handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
    const userId = paymentIntent.metadata?.userId;
    if (!userId) return;

    const transaction = await prisma.billingTransaction.findFirst({
      where: { stripePaymentId: paymentIntent.id },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    // Add credits to user
    await prisma.user.update({
      where: { id: userId },
      data: {
        credits: { increment: transaction.creditsGranted },
        totalCreditsPurchased: { increment: transaction.creditsGranted },
      },
    });

    // Create credit transaction record
    await prisma.credit.create({
      data: {
        userId,
        amount: transaction.creditsGranted,
        type: 'purchase',
        description: `Credit purchase - ${transaction.creditsGranted} credits`,
      },
    });

    // Update billing transaction
    await prisma.billingTransaction.update({
      where: { id: transaction.id },
      data: {
        status: 'completed',
      },
    });

    // Send confirmation email
    await this.sendPaymentConfirmationEmail(userId, transaction);
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const userId = paymentIntent.metadata?.userId;

    const transaction = await prisma.billingTransaction.findFirst({
      where: { stripePaymentId: paymentIntent.id },
    });

    if (transaction) {
      await prisma.billingTransaction.update({
        where: { id: transaction.id },
        data: { status: 'failed' },
      });
    }

    // Send failure email
    if (userId) {
      await this.sendPaymentFailureEmail(userId);
    }
  }

  private async handleRefund(charge: Stripe.Charge) {
    const userId = charge.metadata?.userId;
    if (!userId) return;

    const transaction = await prisma.billingTransaction.findFirst({
      where: { stripePaymentId: charge.payment_intent as string },
    });

    if (transaction) {
      // Refund credits
      await prisma.user.update({
        where: { id: userId },
        data: {
          credits: { decrement: transaction.creditsGranted },
        },
      });

      // Create credit transaction record
      await prisma.credit.create({
        data: {
          userId,
          amount: -transaction.creditsGranted,
          type: 'refund',
          description: 'Payment refund',
        },
      });

      // Update transaction
      await prisma.billingTransaction.update({
        where: { id: transaction.id },
        data: { status: 'refunded' },
      });
    }
  }

  // ... helper methods ...
}
```

---

### 2. Credit Tiers & Pricing Configuration

**File:** `apps/api/src/config/creditTiers.ts` (NEW)

```typescript
export interface CreditTier {
  id: string;
  name: string;
  credits: number;
  priceCents: number; // in cents
  savings: number; // percentage discount vs starter
  features: string[];
  bestFor: string;
}

export const CREDIT_TIERS: Record<string, CreditTier> = {
  starter: {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    priceCents: 999, // $9.99
    savings: 0,
    features: ['100 credits', 'Video storage', 'Email support'],
    bestFor: 'New creators',
  },
  pro: {
    id: 'pro',
    name: 'Pro Pack',
    credits: 500,
    priceCents: 3999, // $39.99 (20% savings)
    savings: 20,
    features: ['500 credits', 'Priority processing', 'Chat support'],
    bestFor: 'Regular creators',
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 2000,
    priceCents: 12999, // $129.99 (35% savings)
    savings: 35,
    features: ['2000 credits', '24/7 support', 'API access'],
    bestFor: 'Teams & agencies',
  },
  custom: {
    id: 'custom',
    name: 'Custom Plan',
    credits: 0, // Determined by contact
    priceCents: 0,
    savings: 0,
    features: ['Custom credits', 'Dedicated support'],
    bestFor: 'Enterprise customers',
  },
};

// Credits per action (for estimating costs)
export const CREDIT_COSTS = {
  video_generation_base: 2, // Base cost per video
  per_duration_second: 0.1, // Additional cost per second
  with_music: 1, // Add for music
  with_subtitles: 0.5, // Add for subtitles
  high_quality: 2, // Add for 4K/high quality
};
```

---

### 3. Billing API Endpoints

**File:** `apps/api/src/pages/api/billing/create-checkout.ts` (NEW)

```typescript
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { creditTier } = req.body;

    if (!CREDIT_TIERS[creditTier]) {
      return res.status(400).json({ error: 'Invalid credit tier' });
    }

    const stripeService = new StripeService();
    const checkoutSession = await stripeService.createCheckoutSession(
      session.user.id,
      creditTier,
      `${env.appUrl}/billing/success`,
      `${env.appUrl}/billing/cancelled`
    );

    return res.status(200).json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error) {
    logger.error('Checkout error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
```

**File:** `apps/api/src/pages/api/billing/webhook.ts` (NEW)

```typescript
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const stripeService = new StripeService();
    const body = JSON.stringify(req.body);
    const signature = req.headers['stripe-signature'] as string;

    await stripeService.handleWebhook(Buffer.from(body), signature);

    return res.status(200).json({ received: true });
  } catch (error: any) {
    logger.error('Webhook error:', error);
    return res.status(400).json({ error: error.message });
  }
}
```

---

### 4. Frontend: Pricing & Purchase Pages

**File:** `apps/web/src/app/pricing/page.tsx` (Updated in Phase 4, enhance here)

Features:
- Show all credit tiers
- Comparison table
- FAQ section
- Call-to-action buttons
- Monthly/annual toggle

**File:** `apps/web/src/app/dashboard/billing/page.tsx` (NEW)

Features:
- Current credit balance
- Credit history/transactions
- Purchase history
- Billing settings
- Invoice download

---

### 5. Subscription Management (Future)

**File:** `apps/api/src/services/subscription.service.ts` (Future Phase)

For when implementing recurring subscriptions:
```typescript
export class SubscriptionService {
  async createSubscription(userId: string, plan: 'monthly' | 'annual') {
    // Create recurring subscription with Stripe
  }

  async cancelSubscription(userId: string) {
    // Cancel active subscription
  }

  async updateSubscription(userId: string, newPlan: string) {
    // Change subscription plan
  }
}
```

---

### 6. Database Schema Updates

**File:** `apps/api/prisma/schema.prisma` (Updated)

```prisma
model User {
  // ... existing fields ...

  // Phase 8: Billing fields
  stripeCustomerId   String?           // Stripe customer reference
  subscriptionId     String?           // Active subscription ID
  subscriptionPlan   String?           // 'free' | 'monthly' | 'annual'
  subscriptionStatus String?           // 'active' | 'cancelled' | 'expired'
  subscriptionEndsAt DateTime?

  @@index([stripeCustomerId])
  @@index([subscriptionStatus])
}

model BillingTransaction {
  // ... existing fields ...

  // Phase 8: Enhanced fields
  invoiceUrl        String?           // PDF invoice URL
  receiptUrl        String?           // Receipt URL
  refundedAt        DateTime?         // Refund timestamp
  refundAmount      Int?              // Refund amount in cents
}
```

---

### 7. Credit Refund on Failed Generation

**File:** `apps/api/src/services/videoGeneration.service.ts` (Updated)

When a video generation fails after 90 minutes:
```typescript
async refundFailedGeneration(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });

  if (!job) return;

  const generation = await prisma.generation.findUnique({
    where: { id: job.videoId || undefined },
  });

  if (generation?.creditsCost) {
    // Refund credits
    await prisma.user.update({
      where: { id: job.userId },
      data: { credits: { increment: generation.creditsCost } },
    });

    // Log refund
    await prisma.credit.create({
      data: {
        userId: job.userId,
        amount: generation.creditsCost,
        type: 'refund',
        description: `Refund for failed video generation: ${job.title}`,
        relatedGenerationId: generation.id,
      },
    });
  }
}
```

---

### 8. Admin Dashboard: Billing Analytics

**File:** `apps/web/src/app/admin/billing/page.tsx` (NEW)

Features:
- Total revenue
- Revenue by tier
- Failed transactions
- Refund tracking
- Active subscriptions
- Payment methods

---

## 🔗 Stripe Integration Checklist

- [ ] Create Stripe account
- [ ] Get API keys (test & live)
- [ ] Install Stripe: `pnpm add stripe @stripe/stripe-js`
- [ ] Create StripeService class
- [ ] Create checkout endpoint
- [ ] Create webhook endpoint
- [ ] Update database schema
- [ ] Create pricing page
- [ ] Create billing dashboard
- [ ] Test with Stripe test cards
- [ ] Setup in production cluster
- [ ] Configure webhook in Stripe dashboard
- [ ] Monitor webhook deliveries

---

## 💳 Stripe Test Cards

| Card | Number | Exp | CVC |
|------|--------|-----|-----|
| **Success** | 4242 4242 4242 4242 | 12/29 | 123 |
| **Decline** | 4000 0000 0000 0002 | 12/29 | 123 |
| **Auth Required** | 4000 0025 0000 3155 | 12/29 | 123 |

---

## 📊 Pricing Strategy

| Tier | Price | Credits | Per-Video Cost |
|------|-------|---------|-----------------|
| Starter | $9.99 | 100 | $0.04-0.10 |
| Pro | $39.99 | 500 | $0.03-0.08 |
| Enterprise | $129.99 | 2,000 | $0.02-0.06 |

**Per-Video Generation Cost:**
- Base: 2 credits (~$0.04)
- +0.1 per second duration
- +1 for music
- +0.5 for subtitles
- +2 for high quality

---

## 🚀 Implementation Checklist

- [ ] Create Stripe service
- [ ] Define credit tiers
- [ ] Create checkout endpoint
- [ ] Create webhook handler
- [ ] Update user schema with Stripe ID
- [ ] Build pricing page UI
- [ ] Build billing dashboard UI
- [ ] Implement credit refund logic
- [ ] Add payment success notifications
- [ ] Add payment failure notifications
- [ ] Send invoices
- [ ] Test complete payment flow
- [ ] Test webhook handling
- [ ] Test refund flow
- [ ] Document Stripe setup

---

## ⚠️ Important Notes

1. **PCI Compliance:** Never store credit card details. Use Stripe Elements.

2. **Webhook Security:** Always verify webhook signatures before processing.

3. **Production Keys:** Use environment variables for production Stripe keys.

4. **Rate Limiting:** Implement rate limiting on payment endpoints.

5. **Idempotency:** Use Stripe's idempotency keys for payment retries.

6. **Reconciliation:** Regularly reconcile Stripe records with database.

---

## 🎯 What's Next After Phase 8

- Phase 9: Admin Panel & Analytics
- Phase 10: Testing & Quality Assurance
- Phase 11: Deployment to Production

---

## 📞 Support

For Stripe integration help:
- [Stripe Documentation](https://stripe.com/docs)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
