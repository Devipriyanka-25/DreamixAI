'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FeatureCard } from '@/components/ui/FeatureCard';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Header />

      {/* ========== HERO: Cinematic + Magical ========== */}
      <section className="relative pt-32 pb-40 px-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
        {/* Cinematic background with magical elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Magical orbs */}
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-25 animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/4 w-72 h-72 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
          
          {/* Cinematic lines */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"></div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            {/* Cinematic subtitle */}
            <div className="mb-8 inline-block">
              <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 uppercase tracking-widest">
                ✨ The Future of Video Creation
              </span>
            </div>

            {/* Magical title */}
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
              Transform
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
                Your Imagination
              </span>
              <br />
              Into Cinematic Reality
            </h1>

            {/* Cinematic description */}
            <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto font-light leading-relaxed">
              From a single text prompt to a breathtaking cinematic video. Powered by AI, crafted with magic.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16">
              <Link
                href="/auth/signup"
                className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-2xl hover:shadow-purple-500/50 hover:scale-105 transform"
              >
                Start Creating Free
              </Link>
              <Link
                href="#creation-paths"
                className="px-10 py-4 border-2 border-cyan-400 hover:border-pink-400 text-white font-semibold rounded-full transition hover:bg-white/10"
              >
                See How It Works
              </Link>
            </div>

            {/* Cinematic stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-20 pt-12 border-t border-white/10">
              <div className="group">
                <div className="text-5xl font-black bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition">
                  50K+
                </div>
                <p className="text-slate-400 group-hover:text-slate-300 transition">Videos Generated</p>
              </div>
              <div className="group">
                <div className="text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition">
                  10K+
                </div>
                <p className="text-slate-400 group-hover:text-slate-300 transition">Creators</p>
              </div>
              <div className="group">
                <div className="text-5xl font-black bg-gradient-to-r from-pink-400 to-cyan-500 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition">
                  99.9%
                </div>
                <p className="text-slate-400 group-hover:text-slate-300 transition">Uptime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== CREATION PATHS: Friendly + Visual ========== */}
      <section id="creation-paths" className="py-20 px-4 bg-white dark:bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent mb-4">
              Choose Your Creative Path
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Multiple ways to bring your ideas to life
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Text to Video */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 p-8 hover:shadow-2xl transition">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200 dark:bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 group-hover:opacity-50 transition"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4">📝</div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Text to Video</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6">Type your idea and watch it come to life in seconds</p>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p>✓ Write your prompt</p>
                  <p>✓ Choose your style</p>
                  <p>✓ Get your video</p>
                </div>
              </div>
            </div>

            {/* Image to Video */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-pink-50 to-rose-50 dark:from-slate-800 dark:to-slate-700 p-8 hover:shadow-2xl transition">
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-200 dark:bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 group-hover:opacity-50 transition"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4">🖼️</div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Image to Video</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6">Upload an image and animate it with motion and effects</p>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p>✓ Upload your image</p>
                  <p>✓ Add movement</p>
                  <p>✓ Animate in styles</p>
                </div>
              </div>
            </div>

            {/* Prompt Templates */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 p-8 hover:shadow-2xl transition">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-200 dark:bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 group-hover:opacity-50 transition"></div>
              <div className="relative z-10">
                <div className="text-5xl mb-4">⚡</div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Quick Templates</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6">Start with pre-built templates and customize them instantly</p>
                <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <p>✓ Pick a template</p>
                  <p>✓ Customize text</p>
                  <p>✓ Export video</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== MODEL SHOWCASE: Premium ========== */}
      <section className="py-20 px-4 bg-gradient-to-br from-slate-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Powered by Premium AI Models
            </h2>
            <p className="text-xl text-slate-400">
              State-of-the-art technology at your fingertips
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Stability AI */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-white/10 hover:border-purple-500/50 transition">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 group-hover:opacity-40 transition"></div>
              <div className="relative z-10">
                <div className="text-4xl font-bold text-white mb-2">Stability AI</div>
                <div className="text-sm text-purple-400 font-semibold mb-4">STABLE VIDEO DIFFUSION</div>
                <p className="text-slate-300 mb-6">Next-generation video synthesis. High-quality, fast generation with incredible detail.</p>
                <div className="space-y-2 text-sm text-slate-400">
                  <p>✨ Photorealistic videos</p>
                  <p>✨ 5-30 second outputs</p>
                  <p>✨ Multiple aspect ratios</p>
                  <p>✨ Motion controls</p>
                </div>
              </div>
            </div>

            {/* OpenAI (Coming Soon) */}
            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-white/10 hover:border-cyan-500/50 transition opacity-75">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 group-hover:opacity-40 transition"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-4xl font-bold text-white mb-2">OpenAI</div>
                    <div className="text-sm text-cyan-400 font-semibold">SORA (COMING SOON)</div>
                  </div>
                  <span className="text-xs px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full font-semibold">Early Access</span>
                </div>
                <p className="text-slate-300 mb-6">Revolutionary video generation from text. Extended duration, cinematic quality.</p>
                <div className="space-y-2 text-sm text-slate-400">
                  <p>✨ Ultra-realistic scenes</p>
                  <p>✨ Up to 60+ seconds</p>
                  <p>✨ Complex physics</p>
                  <p>✨ Advanced cinematics</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== STORYBOOK TEASER: Playful ========== */}
      <section className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              🎬 Featured Stories
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
              See what our community is creating
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-2xl aspect-video bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 mb-4 hover:scale-105 transition">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4">🎬</div>
                      <p className="text-slate-600 dark:text-slate-400">Featured Story #{i}</p>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-4">
                    <button className="w-full py-2 rounded-lg bg-white/90 hover:bg-white font-semibold text-slate-900 transition">
                      Watch Now
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                  Amazing Story #{i}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">By Creator {i}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/gallery" className="inline-block px-8 py-3 text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              View Full Gallery →
            </Link>
          </div>
        </div>
      </section>

      {/* ========== FEATURES: Clean + Modern ========== */}
      <section id="features" className="py-20 px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Powerful, intuitive tools for creators
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon="⚡"
              title="Lightning Fast"
              description="Generate videos in seconds using our advanced AI models"
            />
            <FeatureCard
              icon="🎨"
              title="Fully Customizable"
              description="Control style, music, transitions, and effects"
            />
            <FeatureCard
              icon="🌍"
              title="Multi-Language"
              description="Support for 50+ languages with AI voice synthesis"
            />
            <FeatureCard
              icon="📱"
              title="Any Format"
              description="Export to MP4, WebM, or stream directly"
            />
            <FeatureCard
              icon="👥"
              title="Team Collaboration"
              description="Work together with real-time comments and approvals"
            />
            <FeatureCard
              icon="📊"
              title="Analytics"
              description="Track performance and engagement metrics"
            />
          </div>
        </div>
      </section>

      {/* ========== PRICING: Simple + Elegant ========== */}
      <section className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Choose the plan that works for you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {[
              { name: 'Starter', credits: 100, price: '$9.99', best: false },
              { name: 'Pro', credits: 500, price: '$39.99', best: true },
              { name: 'Studio', credits: 2000, price: '$129.99', best: false }
            ].map((plan, i) => (
              <div key={i} className={`relative overflow-hidden rounded-2xl p-8 transition ${
                plan.best 
                  ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white scale-105' 
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
              }`}>
                {plan.best && (
                  <div className="absolute top-0 right-0 px-4 py-2 bg-white/20 text-sm font-semibold uppercase tracking-widest">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="text-4xl font-black mb-2">{plan.credits}</div>
                  <div className="text-sm opacity-75">credits per month</div>
                </div>
                <div className="mb-6 pt-6 border-t border-white/20">
                  <div className="text-3xl font-bold">{plan.price}</div>
                  <div className="text-sm opacity-75">/month</div>
                </div>
                <button className={`w-full py-3 rounded-lg font-semibold transition ${
                  plan.best
                    ? 'bg-white text-purple-600 hover:bg-slate-100'
                    : 'bg-purple-600 text-white hover:bg-purple-700 dark:bg-purple-700'
                }`}>
                  Get Started
                </button>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            First video is free. No credit card required. Cancel anytime.
          </p>
        </div>
      </section>

      {/* ========== GALLERY: Cinematic Grid ========== */}
      <section className="py-20 px-4 bg-gradient-to-b from-slate-900 to-slate-950 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Cinematic Gallery
            </h2>
            <p className="text-xl text-slate-400">
              Watch what's possible with our AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Large featured video */}
            <div className="group col-span-1 md:col-span-2 lg:col-span-2 relative overflow-hidden rounded-2xl aspect-video bg-gradient-to-br from-slate-700 to-slate-800 hover:shadow-2xl transition cursor-pointer">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-7xl mb-4">🎬</div>
                  <p className="text-slate-300">Featured Cinematic</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-6">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Cinematic Masterpiece</h3>
                  <button className="px-6 py-2 bg-white/90 text-slate-900 font-semibold rounded-lg hover:bg-white">
                    ▶ Play Video
                  </button>
                </div>
              </div>
            </div>

            {/* Grid of smaller videos */}
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group relative overflow-hidden rounded-2xl aspect-video bg-gradient-to-br from-slate-700 to-slate-800 hover:shadow-2xl transition cursor-pointer">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-5xl">🎬</div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-4">
                  <button className="w-full py-2 bg-white/90 text-slate-900 font-semibold rounded-lg hover:bg-white text-sm">
                    ▶ Watch
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/gallery" className="inline-block px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-full transition">
              Explore Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* ========== FAQ: Clean + Minimal ========== */}
      <section className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Everything you need to know
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                q: 'How long does it take to generate a video?',
                a: 'Most videos are generated in seconds to minutes depending on the length and complexity. Our AI processes videos incredibly fast.'
              },
              {
                q: 'Can I use generated videos commercially?',
                a: 'Yes! All videos generated on paid plans can be used for commercial purposes. Pro and Studio plans include full commercial rights.'
              },
              {
                q: 'What formats can I export to?',
                a: 'We support MP4, WebM, MOV, and streaming directly to social media platforms like YouTube, TikTok, and Instagram.'
              },
              {
                q: 'Is there a learning curve?',
                a: 'Not at all! Our interface is designed to be intuitive. Most users create their first video within minutes of signing up.'
              },
              {
                q: 'Can I cancel anytime?',
                a: 'Absolutely. You can cancel your subscription anytime with no penalties or hidden fees. Your credits don\'t expire.'
              },
              {
                q: 'What if I run out of credits?',
                a: 'You can purchase more credits anytime. Or upgrade to a higher plan for more monthly credits. Unused credits roll over.'
              }
            ].map((faq, i) => (
              <details key={i} className="group border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden hover:border-purple-400 dark:hover:border-purple-500 transition">
                <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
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
              Didn't find your answer?
            </p>
            <Link href="/contact" className="text-purple-600 dark:text-purple-400 font-semibold hover:underline">
              Contact our support team →
            </Link>
          </div>
        </div>
      </section>

      {/* ========== CTA: Cinematic Final Call ========== */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-900 via-slate-900 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
            Start Creating Today
          </h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Your first video is on us. No credit card. No strings attached.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/auth/signup"
              className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-2xl hover:scale-105 transform"
            >
              Create Your First Video Free
            </Link>
            <Link
              href="/pricing"
              className="px-10 py-4 border-2 border-white hover:bg-white/10 text-white font-semibold rounded-full transition"
            >
              See Pricing
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </>
  );
}

