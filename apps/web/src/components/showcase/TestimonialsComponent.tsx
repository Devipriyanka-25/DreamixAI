'use client';

import { useState } from 'react';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  image: string;
  quote: string;
  rating: number;
  category: 'creator' | 'studio' | 'enterprise';
}

export function TestimonialsComponent() {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials: Testimonial[] = [
    {
      id: '1',
      name: 'Sarah Chen',
      role: 'Content Creator',
      company: 'YouTuber (500K subs)',
      image: '👩‍🦰',
      quote:
        'AIVidStudio reduced my video production time by 80%. What used to take 2 weeks now takes 2 days. Absolutely game-changing.',
      rating: 5,
      category: 'creator',
    },
    {
      id: '2',
      name: 'Marcus Johnson',
      role: 'Creative Director',
      company: 'TechFlow Studios',
      image: '👨‍💼',
      quote:
        'The AI tools are incredibly intuitive. Our team went from skeptical to obsessed within the first week. This is the future of creative work.',
      rating: 5,
      category: 'studio',
    },
    {
      id: '3',
      name: 'Elena Rodriguez',
      role: 'Founder & CEO',
      company: 'BrightBrand Inc.',
      image: '👩‍💻',
      quote:
        'We tested 5 competitors. AIVidStudio was the only one that actually delivered Hollywood-quality results. Worth every penny.',
      rating: 5,
      category: 'enterprise',
    },
    {
      id: '4',
      name: 'James Wilson',
      role: 'Marketing Manager',
      company: 'DigitalFirst Co.',
      image: '👨‍🎨',
      quote:
        'Our content production costs dropped 60%. Plus, the team is having way more fun experimenting with creative ideas.',
      rating: 5,
      category: 'creator',
    },
    {
      id: '5',
      name: 'Priya Patel',
      role: 'Video Editor',
      company: 'Creative House LA',
      image: '👩‍🔬',
      quote:
        'As someone who\'s edited professionally for 10 years, I\'m impressed. The AI understands pacing and composition better than many freelancers.',
      rating: 5,
      category: 'studio',
    },
  ];

  const stats = [
    { label: 'Happy Users', value: '10,000+', emoji: '😊' },
    { label: 'Videos Created', value: '500,000+', emoji: '🎬' },
    { label: 'Avg Time Saved', value: '80%', emoji: '⏱️' },
    { label: 'Satisfaction Rate', value: '98.5%', emoji: '⭐' },
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto">
        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="text-center p-6 bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-lg transition transform hover:scale-105 animate-fade-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="text-4xl mb-3">{stat.emoji}</div>
              <div className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                {stat.value}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Testimonials Header */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-3">
            💬 Social Proof
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Loved by Creators Worldwide
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Join thousands of creators who are transforming their workflow with AIVidStudio
          </p>
        </div>

        {/* Featured Testimonial Carousel */}
        <div className="mb-16">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-12 text-white shadow-2xl transform transition">
            <div className="flex items-start gap-4 mb-6">
              <div className="text-6xl">{testimonials[activeIndex].image}</div>
              <div>
                <div className="flex gap-1 mb-2">
                  {[...Array(testimonials[activeIndex].rating)].map((_, i) => (
                    <span key={i} className="text-2xl">⭐</span>
                  ))}
                </div>
                <h3 className="text-2xl font-bold">{testimonials[activeIndex].name}</h3>
                <p className="text-pink-100">{testimonials[activeIndex].role}</p>
                <p className="text-pink-200 text-sm">{testimonials[activeIndex].company}</p>
              </div>
            </div>
            <blockquote className="text-xl font-light italic mb-8 leading-relaxed">
              "{testimonials[activeIndex].quote}"
            </blockquote>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={`w-3 h-3 rounded-full transition ${
                      i === activeIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                  className="px-4 py-2 bg-white/20 hover:bg-white/40 rounded-lg transition"
                >
                  ← Previous
                </button>
                <button
                  onClick={() => setActiveIndex((prev) => (prev + 1) % testimonials.length)}
                  className="px-4 py-2 bg-white/20 hover:bg-white/40 rounded-lg transition"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Testimonial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.slice(1).map((testimonial, index) => (
            <div
              key={testimonial.id}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-md hover:shadow-lg transition transform hover:scale-105 animate-fade-in border border-slate-200 dark:border-slate-700"
              style={{ animationDelay: `${(index + 1) * 100}ms` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="text-4xl">{testimonial.image}</div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{testimonial.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{testimonial.role}</p>
                </div>
              </div>
              <div className="flex gap-1 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <span key={i} className="text-lg">⭐</span>
                ))}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 italic">{testimonial.quote}</p>
              <span className="inline-block mt-4 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-full">
                {testimonial.category === 'creator' && '🎬 Creator'}
                {testimonial.category === 'studio' && '🎨 Studio'}
                {testimonial.category === 'enterprise' && '🏢 Enterprise'}
              </span>
            </div>
          ))}
        </div>

        {/* Case Studies CTA */}
        <div className="mt-16 text-center">
          <button className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-lg hover:shadow-xl transform hover:scale-105">
            Read Case Studies →
          </button>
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
