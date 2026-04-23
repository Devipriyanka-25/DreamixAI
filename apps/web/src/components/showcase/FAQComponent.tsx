'use client';

import { useState } from 'react';

interface FAQItem {
  category: string;
  questions: {
    q: string;
    a: string;
  }[];
}

export function FAQComponent() {
  const [activeCategory, setActiveCategory] = useState('general');
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  const faqData: FAQItem[] = [
    {
      category: 'general',
      questions: [
        {
          q: 'What is AIVidStudio?',
          a: 'AIVidStudio is an all-in-one AI-powered creative platform that lets you generate videos, images, voices, and storybooks from text prompts. No prior experience needed.',
        },
        {
          q: 'Do I need any special skills or software?',
          a: 'Not at all! Our platform is designed for everyone. Just describe what you want to create, and our AI handles the technical work. No software installation required.',
        },
        {
          q: 'Can I use the content commercially?',
          a: 'Yes! Content created with AIVidStudio is yours to use. Pro and Studio plans include full commercial licensing rights.',
        },
        {
          q: 'Is my data secure?',
          a: 'Absolutely. We use enterprise-grade encryption, secure servers, and comply with GDPR and other privacy regulations. Your data is never shared with third parties.',
        },
      ],
    },
    {
      category: 'billing',
      questions: [
        {
          q: 'What are credits and how do they work?',
          a: 'Credits are how we measure usage across all AI tools. Different tools cost different amounts (e.g., 1 video = 10-30 credits depending on length/quality). Credits reset monthly and roll over based on your plan.',
        },
        {
          q: 'Can I change my plan anytime?',
          a: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately. If upgrading mid-month, you\'ll only pay the prorated difference.',
        },
        {
          q: 'Is there a free trial?',
          a: 'Yes! All new users get 100 free credits to try the platform. No credit card required for the trial. Upgrade anytime to keep creating.',
        },
        {
          q: 'Do unused credits roll over?',
          a: 'Yes, unused credits roll over month-to-month based on your plan (30 days for Starter, 90 days for Pro, 1 year for Studio).',
        },
        {
          q: 'What\'s your refund policy?',
          a: 'We offer a 30-day money-back guarantee. If you\'re not satisfied, contact us for a full refund. No questions asked.',
        },
      ],
    },
    {
      category: 'technical',
      questions: [
        {
          q: 'What video formats and qualities are supported?',
          a: 'We support MP4, WebM, and ProRes formats. Quality options range from HD (1080p) up to 8K depending on your plan. You can also customize aspect ratio (16:9, 9:16, 1:1, 4:3).',
        },
        {
          q: 'What\'s the maximum video length?',
          a: 'Starter: 30 seconds. Pro: 60 seconds. Studio: Unlimited. Longer videos use more credits based on duration and quality.',
        },
        {
          q: 'Can I export in different formats?',
          a: 'Yes! Videos export as MP4 (compatible with all platforms). We also support WebM for web, ProRes for editing, and MOV for Mac. Images export as PNG, JPG, or WebP.',
        },
        {
          q: 'How long does rendering take?',
          a: 'Most videos render in 3-10 minutes. Some advanced features take longer (up to 1 hour for complex effects). You\'ll get a notification when your creation is ready.',
        },
        {
          q: 'Can I use the API?',
          a: 'Yes, the Studio plan includes API access for custom integrations. Contact our team for enterprise API documentation and pricing.',
        },
      ],
    },
    {
      category: 'features',
      questions: [
        {
          q: 'How many AI models are available?',
          a: 'We support 28+ AI models across 6 categories: 6 video models, 6 image models, 8 image editing tools, 4 voice models, plus storybook creation and text models.',
        },
        {
          q: 'Can I combine multiple AI tools?',
          a: 'Yes! You can generate a video, enhance it with image editing, add voice-over, and even create accompanying storybooks. All in one platform, all with one credit system.',
        },
        {
          q: 'Do you support voice cloning?',
          a: 'Yes! Pro and Studio plans include voice cloning. Upload a 30-second audio sample and we\'ll clone the voice for your content.',
        },
        {
          q: 'Can I create custom templates?',
          a: 'Yes! Pro and Studio plans allow you to create and save custom templates. Save time by reusing favorite settings and styles.',
        },
      ],
    },
    {
      category: 'support',
      questions: [
        {
          q: 'How can I contact support?',
          a: 'Starter: Community forums. Pro: Email & chat support (24 hours). Studio: 24/7 phone and priority email. All plans get access to our knowledge base.',
        },
        {
          q: 'How fast is support response?',
          a: 'Starter/Pro: 24-48 hours. Studio: 1-hour response guarantee. Critical issues get faster response regardless of plan.',
        },
        {
          q: 'Is there training available?',
          a: 'Yes! We offer video tutorials, webinars, and documentation for all users. Studio plans include dedicated onboarding and training sessions.',
        },
        {
          q: 'Can I get a dedicated account manager?',
          a: 'Yes, Studio plan customers get a dedicated account manager. Contact our sales team for enterprise support options.',
        },
      ],
    },
  ];

  const categories = [
    { id: 'general', label: '❓ General' },
    { id: 'billing', label: '💳 Billing' },
    { id: 'technical', label: '⚙️ Technical' },
    { id: 'features', label: '✨ Features' },
    { id: 'support', label: '🤝 Support' },
  ];

  const activeData = faqData.find((item) => item.category === activeCategory);

  return (
    <section className="py-20 px-4 bg-white dark:bg-slate-900">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-3">
            ❓ Questions?
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Everything you need to know about AIVidStudio
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-3 justify-center mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setExpandedQuestion(null);
              }}
              className={`px-6 py-2 rounded-full font-medium transition transform hover:scale-105 ${
                activeCategory === cat.id
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {activeData?.questions.map((item, index) => (
            <details
              key={index}
              open={expandedQuestion === `${activeCategory}-${index}`}
              onClick={() =>
                setExpandedQuestion(
                  expandedQuestion === `${activeCategory}-${index}` ? null : `${activeCategory}-${index}`
                )
              }
              className="group border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden hover:border-purple-400 dark:hover:border-purple-500 transition bg-slate-50 dark:bg-slate-800 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
                  {item.q}
                </h3>
                <span className="text-slate-600 dark:text-slate-400 group-open:rotate-180 transition flex-shrink-0 ml-4">
                  ▼
                </span>
              </summary>
              <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700">
                {item.a}
              </div>
            </details>
          ))}
        </div>

        {/* Still Have Questions */}
        <div className="mt-16 p-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl text-center border border-purple-200 dark:border-purple-700">
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
            Still have questions?
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Can't find the answer you're looking for? Our team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-full font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition">
              📧 Email Support
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-full font-semibold transition shadow-lg">
              💬 Start Chat
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
      `}</style>
    </section>
  );
}
