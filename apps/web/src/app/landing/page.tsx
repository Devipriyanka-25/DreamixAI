'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { GalleryComponent } from '@/components/showcase/GalleryComponent';
import { TestimonialsComponent } from '@/components/showcase/TestimonialsComponent';
import { FAQComponent } from '@/components/showcase/FAQComponent';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function EnhancedLandingPage() {
  const [scrollPosition, setScrollPosition] = useState(0);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrollPosition(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <Header />

      {/* ========== HERO: Cinematic Premium ========== */}
      <section className="relative pt-32 pb-40 px-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Animated Orbs */}
          <div
            className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob"
            style={{ transform: `translateY(${scrollPosition * 0.05}px)` }}
          ></div>
          <div
            className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-25 animate-blob"
            style={{ animationDelay: '1s', transform: `translateY(${scrollPosition * 0.03}px)` }}
          ></div>
          <div
            className="absolute top-1/2 left-1/4 w-72 h-72 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob"
            style={{ animationDelay: '2s', transform: `translateY(${scrollPosition * 0.04}px)` }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            {/* Animated Badge */}
            <div className="mb-8 inline-block animate-fade-in">
              <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 uppercase tracking-widest">
                ✨ The Future of Creation
              </span>
            </div>

            {/* Animated Title */}
            <h1
              className="text-6xl md:text-8xl font-black mb-8 leading-tight animate-fade-in"
              style={{ animationDelay: '100ms' }}
            >
              Transform
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient">
                Your Imagination
              </span>
              <br />
              Into Digital Reality
            </h1>

            {/* Description */}
            <p
              className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto font-light leading-relaxed animate-fade-in"
              style={{ animationDelay: '200ms' }}
            >
              From text to video, image, voice, and storybook. All powered by cutting-edge AI. All in one platform.
            </p>

            {/* CTA Buttons */}
            <div
              className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16 animate-fade-in"
              style={{ animationDelay: '300ms' }}
            >
              <Link
                href="/auth/signup"
                className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-2xl hover:shadow-purple-500/50 hover:scale-105 transform duration-300"
              >
                Start Free Now
              </Link>
              <Link
                href="#features"
                className="px-10 py-4 border-2 border-cyan-400 hover:border-pink-400 text-white font-semibold rounded-full transition hover:bg-white/10 duration-300"
              >
                See How It Works
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-20 pt-12 border-t border-white/10">
              {[
                { value: '500K+', label: 'Videos Created', delay: '0ms' },
                { value: '50K+', label: 'Active Users', delay: '100ms' },
                { value: '99.9%', label: 'Uptime', delay: '200ms' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="group animate-fade-in"
                  style={{ animationDelay: stat.delay }}
                >
                  <div className="text-5xl font-black bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent mb-2 group-hover:scale-110 transition">
                    {stat.value}
                  </div>
                  <p className="text-slate-400 group-hover:text-slate-300 transition">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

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
          @keyframes gradient {
            0%, 100% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
          }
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
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animate-gradient {
            background-size: 200% 200%;
            animation: gradient 3s ease infinite;
          }
          .animate-fade-in {
            animation: fade-in 0.8s ease-out forwards;
          }
        `}</style>
      </section>

      {/* ========== FEATURES: Interactive ========== */}
      <section
        id="features"
        ref={featuresRef}
        className="py-20 px-4 bg-gradient-to-b from-slate-900 to-slate-800"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Complete AI Suite</h2>
            <p className="text-xl text-slate-400">All creative tools in one platform</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { emoji: '🎬', title: 'Video Generation', desc: '6 AI models, up to 180s', color: 'from-blue-500 to-cyan-500' },
              { emoji: '🖼️', title: 'Image Generation', desc: '6 models + 8 editing tools', color: 'from-purple-500 to-pink-500' },
              { emoji: '🎤', title: 'Voice Creation', desc: '4 models + voice cloning', color: 'from-amber-500 to-orange-500' },
              { emoji: '📖', title: 'Storybooks', desc: '6 themes, personalized', color: 'from-emerald-500 to-teal-500' },
            ].map((feature, i) => (
              <div
                key={i}
                className={`group bg-gradient-to-br ${feature.color} p-0.5 rounded-xl hover:scale-105 transition duration-300 animate-fade-in`}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="bg-slate-800 rounded-[10px] p-6 h-full">
                  <div className="text-5xl mb-3 group-hover:scale-125 transition">{feature.emoji}</div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400">{feature.desc}</p>
                </div>
              </div>
            ))}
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

      {/* ========== GALLERY ========== */}
      <GalleryComponent />

      {/* ========== TESTIMONIALS ========== */}
      <TestimonialsComponent />

      {/* ========== FAQ ========== */}
      <FAQComponent />

      {/* ========== CTA SECTION: Premium ========== */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 animate-fade-in">
            Ready to Create Amazing Content?
          </h2>
          <p className="text-xl text-purple-100 mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
            Join thousands of creators, studios, and enterprises transforming their creative workflow.
          </p>
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in"
            style={{ animationDelay: '200ms' }}
          >
            <Link
              href="/auth/signup"
              className="px-10 py-4 bg-white text-purple-600 hover:bg-slate-100 font-semibold rounded-full transition shadow-lg hover:shadow-xl transform hover:scale-105 duration-300"
            >
              Start Creating Free
            </Link>
            <Link
              href="/pricing"
              className="px-10 py-4 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-full transition border-2 border-white duration-300"
            >
              View Plans & Pricing
            </Link>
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
            animation: fade-in 0.8s ease-out forwards;
          }
        `}</style>
      </section>

      <Footer />
    </>
  );
}
