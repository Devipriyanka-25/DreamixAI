'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PricingCard } from '@/components/ui/PricingCard';
import Link from 'next/link';
import { useState } from 'react';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: 'Starter',
      monthlyPrice: 9.99,
      annualPrice: 99.90,
      credits: 100,
      description: 'Perfect for trying it out',
      features: [
        '100 video credits/month',
        'Up to 30-second videos',
        'HD quality exports',
        'All templates access',
        'Image generation (3 models)',
        'Voice generation (Bark)',
        'Storybook creation (3 books/month)',
        'Community support',
        '30-day credit retention',
      ],
    },
    {
      name: 'Pro',
      monthlyPrice: 39.99,
      annualPrice: 399.90,
      credits: 500,
      description: 'For active creators',
      features: [
        '500 video credits/month',
        'Up to 60-second videos',
        '4K quality exports',
        'Custom templates',
        'All image generation (6 models)',
        'All voice models + voice cloning',
        'Storybook creation (unlimited)',
        'Storybook photo uploads (10MB each)',
        'Storybook PDF exports',
        'Email + chat support',
        '90-day credit retention',
        'Advanced analytics',
        'Team workspace (up to 5)',
      ],
      highlighted: true,
    },
    {
      name: 'Studio',
      monthlyPrice: 129.99,
      annualPrice: 1299.90,
      credits: 2000,
      description: 'For studios & teams',
      features: [
        '2000 video credits/month',
        'Unlimited video duration',
        '4K+ quality exports',
        'Unlimited custom templates',
        'All image generation + editing (8 tools)',
        'All voice features + custom cloning',
        'Unlimited storybook creation',
        'Storybook bulk publishing',
        'Storybook watermark customization',
        'Storybook EPUB/HTML export',
        '24/7 priority support',
        '1-year credit retention',
        'Advanced + custom analytics',
        'Unlimited team members',
        'API access',
        'White-label options',
      ],
    },
  ];

  const getPrice = (plan: typeof plans[0]) => {
    const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
    const monthlyEquivalent =
      billingCycle === 'annual' ? Math.round((price / 12) * 100) / 100 : price;
    return { price, monthlyEquivalent };
  };

  return (
    <>
      <Header />

      {/* ========== PRICING HERO: Simple + Elegant ========== */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-white to-slate-50 dark:from-slate-950 dark:to-slate-900">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-6">
            Transparent Pricing
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 font-light">
            No hidden fees. No surprises. Scale as you grow.
          </p>

          {/* Elegant Billing Toggle */}
          <div className="inline-flex items-center gap-2 p-2 bg-slate-200 dark:bg-slate-800 rounded-full mb-12">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-8 py-3 rounded-full font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-lg'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-8 py-3 rounded-full font-semibold transition relative ${
                billingCycle === 'annual'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-lg'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Annual
              {billingCycle === 'annual' && (
                <span className="absolute -top-3 -right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  Save 17%
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ========== PRICING CARDS: Elegant Layout ========== */}
      <section className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {plans.map((plan) => {
              const { price } = getPrice(plan);
              return (
                <div
                  key={plan.name}
                  className={`relative overflow-hidden rounded-2xl p-8 transition transform ${
                    plan.highlighted
                      ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white scale-105 shadow-2xl'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute top-0 right-0 px-4 py-2 bg-white/20 text-xs font-bold uppercase tracking-widest rounded-bl-2xl">
                      Most Popular
                    </div>
                  )}

                  <div className="mb-8">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <p className={`text-sm ${plan.highlighted ? 'text-white/80' : 'text-slate-600 dark:text-slate-400'}`}>
                      {plan.description}
                    </p>
                  </div>

                  <div className="mb-8 pb-8 border-b border-white/20 dark:border-slate-700">
                    <div className={`text-5xl font-black mb-2 ${plan.highlighted ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                      ${price.toFixed(2)}
                    </div>
                    <div className={`text-sm ${plan.highlighted ? 'text-white/70' : 'text-slate-600 dark:text-slate-400'}`}>
                      {billingCycle === 'annual' ? 'per month (billed annually)' : 'per month'}
                    </div>
                    <div className={`text-sm font-semibold mt-3 ${plan.highlighted ? 'text-white' : 'text-purple-600 dark:text-purple-400'}`}>
                      {plan.credits.toLocaleString()} credits included
                    </div>
                  </div>

                  <button
                    className={`w-full py-3 rounded-lg font-semibold mb-6 transition ${
                      plan.highlighted
                        ? 'bg-white text-purple-600 hover:bg-slate-100 shadow-lg'
                        : 'bg-purple-600 dark:bg-purple-700 text-white hover:bg-purple-700 dark:hover:bg-purple-600'
                    }`}
                  >
                    Get Started
                  </button>

                  <div className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm">
                        <span className={`text-lg mt-0.5 ${plan.highlighted ? 'text-white' : 'text-purple-600 dark:text-purple-400'}`}>
                          ✓
                        </span>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Value Proposition */}
          <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-12 text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-3">
              ✨ No Risk Guarantee
            </p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
              30-Day Money Back
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Try any plan with zero risk. If you're not satisfied, we'll refund you 100%.
            </p>
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-4 px-6 text-slate-900 dark:text-white font-semibold">Feature</th>
                  <th className="py-4 px-6 text-center text-slate-900 dark:text-white font-semibold">Starter</th>
                  <th className="py-4 px-6 text-center text-slate-900 dark:text-white font-semibold">Pro</th>
                  <th className="py-4 px-6 text-center text-slate-900 dark:text-white font-semibold">Studio</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Monthly Credits', starter: '100', pro: '500', studio: '2000' },
                  { feature: 'Max Video Duration', starter: '30s', pro: '60s', studio: 'Unlimited' },
                  { feature: 'Video Quality', starter: 'HD', pro: '4K', studio: '4K+' },
                  { feature: 'Video Templates', starter: 'Basic', pro: 'All + Custom', studio: 'Unlimited' },
                  { feature: 'Image Generation Models', starter: '3', pro: '6', studio: '6 + 8 editing' },
                  { feature: 'Voice Models', starter: 'Bark', pro: 'All 4 + cloning', studio: 'All 4 + cloning' },
                  { feature: 'Storybook Creation', starter: '3/month', pro: 'Unlimited', studio: 'Unlimited' },
                  { feature: 'Storybook Themes', starter: '6', pro: '6', studio: '6' },
                  { feature: 'Storybook PDF Export', starter: '✗', pro: '✓', studio: '✓' },
                  { feature: 'Storybook EPUB/HTML', starter: '✗', pro: '✗', studio: '✓' },
                  { feature: 'Support', starter: 'Community', pro: 'Email + Chat', studio: '24/7 Priority' },
                  { feature: 'Team Members', starter: '1', pro: 'Up to 5', studio: 'Unlimited' },
                  { feature: 'API Access', starter: '✗', pro: '✗', studio: '✓' },
                  { feature: 'Custom Analytics', starter: '✗', pro: '✓', studio: '✓' },
                ].map((row, i) => (
                  <tr key={i} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{row.feature}</td>
                    <td className="py-4 px-6 text-center text-slate-600 dark:text-slate-400">{row.starter}</td>
                    <td className="py-4 px-6 text-center text-slate-600 dark:text-slate-400">{row.pro}</td>
                    <td className="py-4 px-6 text-center text-slate-600 dark:text-slate-400">{row.studio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ========== FAQ: Clean + Minimal ========== */}
      <section className="py-20 px-4 bg-slate-50 dark:bg-slate-800">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Questions About Pricing
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Find answers to common questions
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'Can I change my plan?',
                a: 'Yes, upgrade or downgrade anytime. Changes take effect immediately.'
              },
              {
                q: 'Do unused credits roll over?',
                a: 'Yes, unused credits roll over each month based on your plan retention period.'
              },
              {
                q: 'Is there a free trial?',
                a: 'Yes, start with our Free plan (if available) or use our 30-day money-back guarantee.'
              },
              {
                q: 'What about bulk purchases?',
                a: 'Contact our sales team for custom volume pricing and enterprise solutions.'
              },
              {
                q: 'Do you offer discounts?',
                a: 'Yes, annual plans include automatic savings. Contact us for bulk/non-profit discounts.'
              },
              {
                q: 'Can I cancel anytime?',
                a: 'Absolutely. Cancel on your dashboard anytime with no penalties or hidden fees.'
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden hover:border-purple-400 dark:hover:border-purple-500 transition bg-white dark:bg-slate-700"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-600 transition">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {faq.q}
                  </h3>
                  <span className="text-slate-600 dark:text-slate-400 group-open:rotate-180 transition">
                    ▼
                  </span>
                </summary>
                <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Still have questions?
            </p>
            <Link href="/contact" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              Contact our team →
            </Link>
          </div>
        </div>
      </section>

      {/* ========== BUNDLE PRICING & ADD-ONS ========== */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-3">
              💎 Smart Bundles
            </p>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Get More for Less
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Combine AI creative tools and save up to 30% with our intelligent bundle pricing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Bundle 1: Creator Bundle */}
            <div className="bg-white dark:bg-slate-700 rounded-2xl p-8 border-2 border-purple-200 dark:border-purple-700 hover:border-purple-400 dark:hover:border-purple-500 transition">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-3xl">🎬</span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Creator Bundle</h3>
                <span className="ml-auto bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-bold px-3 py-1 rounded-full">
                  Save 15%
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Perfect for content creators doing it all
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>Video + Image + Voice generation</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>All 28+ AI tools included</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>Advanced analytics dashboard</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>Team workspace (up to 10)</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                <span className="font-bold text-slate-900 dark:text-white">+$15/month</span> on Pro plan
              </p>
              <button className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition">
                Add to Pro Plan
              </button>
            </div>

            {/* Bundle 2: Studio Bundle */}
            <div className="bg-white dark:bg-slate-700 rounded-2xl p-8 border-2 border-pink-200 dark:border-pink-700 hover:border-pink-400 dark:hover:border-pink-500 transition">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-3xl">🎨</span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Studio Bundle</h3>
                <span className="ml-auto bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-bold px-3 py-1 rounded-full">
                  Save 25%
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Enterprise-grade AI suite with everything
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>All creative AI tools (video, image, voice, storybooks)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>White-label & custom branding</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>Dedicated support engineer</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="text-green-500">✓</span>
                  <span>Custom credit packages & volume pricing</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                <span className="font-bold text-slate-900 dark:text-white">+$50/month</span> on Studio plan
              </p>
              <button className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-lg transition">
                Add to Studio Plan
              </button>
            </div>
          </div>

          {/* Add-ons */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 text-center">
              À la Carte Add-ons
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 mb-2">📖 STORYBOOK PLUS</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">$4.99</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">/month</p>
                <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-2 mb-4 text-left">
                  <li>✓ 10 storybooks/month</li>
                  <li>✓ All export formats</li>
                  <li>✓ Premium photo processing</li>
                </ul>
                <button className="w-full py-2 bg-purple-100 dark:bg-purple-900/30 hover:bg-purple-200 dark:hover:bg-purple-900/50 text-purple-600 dark:text-purple-400 font-semibold rounded-lg transition text-sm">
                  Add to Plan
                </button>
              </div>

              <div className="text-center">
                <p className="text-sm font-semibold text-pink-600 dark:text-pink-400 mb-2">🚀 PRIORITY SUPPORT</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">$9.99</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">/month</p>
                <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-2 mb-4 text-left">
                  <li>✓ 24/7 dedicated support</li>
                  <li>✓ Phone & email priority</li>
                  <li>✓ 1-hour response time</li>
                </ul>
                <button className="w-full py-2 bg-pink-100 dark:bg-pink-900/30 hover:bg-pink-200 dark:hover:bg-pink-900/50 text-pink-600 dark:text-pink-400 font-semibold rounded-lg transition text-sm">
                  Add to Plan
                </button>
              </div>

              <div className="text-center">
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mb-2">💳 EXTRA CREDITS</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">$19.99</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">/month</p>
                <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-2 mb-4 text-left">
                  <li>✓ +500 bonus credits</li>
                  <li>✓ No expiration</li>
                  <li>✓ Stack multiple add-ons</li>
                </ul>
                <button className="w-full py-2 bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg transition text-sm">
                  Add to Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== FINAL CTA ========== */}
      <section className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Ready to start creating?
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
            Join thousands of creators using AIVidStudio
          </p>
          <Link
            href="/auth/signup"
            className="inline-block px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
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
