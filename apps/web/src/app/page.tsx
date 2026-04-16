'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FeatureCard } from '@/components/ui/FeatureCard';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Header />

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-0 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Generate Professional
              <br />
              <span className="bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
                AI Videos Instantly
              </span>
            </h1>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Transform your text prompts into stunning videos in seconds. No filming, editing, or production skills required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/auth/signup"
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition shadow-lg hover:shadow-xl"
              >
                Get Started Free
              </Link>
              <Link
                href="#features"
                className="px-8 py-3 border-2 border-slate-400 hover:border-white text-white font-semibold rounded-lg transition"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-12 border-t border-slate-700">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">50K+</div>
              <p className="text-slate-400">Videos Generated</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">10K+</div>
              <p className="text-slate-400">Active Users</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <p className="text-slate-400">Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Everything you need to create stunning AI videos.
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
              title="Customizable"
              description="Full control over style, effects, music, and transitions"
            />
            <FeatureCard
              icon="🌍"
              title="Multi-Language"
              description="Support for 50+ languages with voice synthesis"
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

      {/* Use Cases Section */}
      <section className="py-20 px-4 bg-slate-50 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Built for Everyone
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              From creators to enterprises, use AI Video for any purpose
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'Content Creators',
                description: 'Generate viral TikToks, Reels, and YouTube shorts in minutes'
              },
              {
                title: 'Marketing Teams',
                description: 'Create product demos and promotional videos at scale'
              },
              {
                title: 'Educators',
                description: 'Transform lessons into engaging video content'
              },
              {
                title: 'Enterprises',
                description: 'Produce training materials and internal communications'
              }
            ].map((useCase, i) => (
              <div key={i} className="p-6 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {useCase.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300">{useCase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-indigo-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to create amazing videos?</h2>
          <p className="text-lg mb-8 text-indigo-100">
            Join thousands of creators and businesses using AIVidStudio
          </p>
          <Link
            href="/auth/signup"
            className="inline-block px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-slate-100 transition"
          >
            Start for Free
          </Link>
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
