'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PricingCard } from '@/components/ui/PricingCard';
import { useState } from 'react';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: 'Free',
      monthlyPrice: 0,
      annualPrice: 0,
      description: 'Perfect for getting started',
      features: [
        '10 video credits/month',
        'SD video quality',
        '5 minute max duration',
        'Basic templates',
        'Community support',
        'Standard export formats',
      ],
    },
    {
      name: 'Supporter',
      monthlyPrice: 19,
      annualPrice: 190,
      description: 'For active content creators',
      features: [
        '100 video credits/month',
        'HD video quality',
        '30 minute max duration',
        'All templates + custom',
        'Email support',
        'Priority processing',
        'Advanced analytics',
        'Team collaboration (2 users)',
      ],
      highlighted: true,
    },
    {
      name: 'Pro',
      monthlyPrice: 99,
      annualPrice: 990,
      description: 'For professional teams',
      features: [
        'Unlimited video credits',
        '4K video quality',
        'Unlimited duration',
        'Custom templates',
        'Priority 24/7 support',
        'Instant processing',
        'Advanced analytics',
        'Unlimited team members',
        'API access',
        'Custom branding',
      ],
    },
  ];

  const getPrice = (plan: typeof plans[0]) => {
    const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
    const monthlyEquivalent =
      billingCycle === 'annual' ? Math.round(price / 12) : price;
    return { price, monthlyEquivalent };
  };

  return (
    <>
      <Header />

      {/* Pricing Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4">Simple, Transparent Pricing</h1>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Choose the plan that fits your needs. Scale as you grow.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-lg font-medium transition ${
                  billingCycle === 'monthly'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-6 py-2 rounded-lg font-medium transition ${
                  billingCycle === 'annual'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Annual
                <span className="ml-2 text-sm text-yellow-400">Save 17%</span>
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {plans.map((plan) => {
              const { price, monthlyEquivalent } = getPrice(plan);
              return (
                <PricingCard
                  key={plan.name}
                  name={plan.name}
                  price={price}
                  description={plan.description}
                  features={plan.features}
                  highlighted={plan.highlighted}
                  buttonText={billingCycle === 'annual' && price === 0 ? 'Get Free' : 'Choose Plan'}
                />
              );
            })}
          </div>

          {/* FAQ Section */}
          <div className="max-w-2xl mx-auto mt-20">
            <h2 className="text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                {
                  question: 'Can I change my plan anytime?',
                  answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'
                },
                {
                  question: 'Do you offer refunds?',
                  answer: 'We offer a 30-day money-back guarantee if you\'re not satisfied with our service.'
                },
                {
                  question: 'What happens to my videos if I cancel?',
                  answer: 'Your videos remain available for download for 30 days after cancellation.'
                },
                {
                  question: 'Is there a free trial?',
                  answer: 'Yes! Start with our free plan and upgrade whenever you need more credits.'
                },
              ].map((faq, i) => (
                <details
                  key={i}
                  className="p-4 bg-slate-700 rounded-lg cursor-pointer group"
                >
                  <summary className="font-semibold flex items-center justify-between">
                    {faq.question}
                    <span className="group-open:rotate-180 transition">↓</span>
                  </summary>
                  <p className="mt-3 text-slate-300 text-sm">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
