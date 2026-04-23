'use client';

import { useState } from 'react';
import Image from 'next/image';

interface GalleryItem {
  id: string;
  title: string;
  category: 'video' | 'image' | 'voice' | 'storybook';
  description: string;
  thumbnail: string;
  views: number;
  likes: number;
}

export function GalleryComponent() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'video' | 'image' | 'voice' | 'storybook'>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'trending' | 'liked'>('latest');

  const galleryItems: GalleryItem[] = [
    {
      id: '1',
      title: 'Sci-Fi Cinematic Trailer',
      category: 'video',
      description: 'AI-generated 4K sci-fi trailer with epic soundtrack',
      thumbnail: '🎬',
      views: 12500,
      likes: 3420,
    },
    {
      id: '2',
      title: 'Fantasy Landscape',
      category: 'image',
      description: 'Dreamy fantasy art generated with Stable Diffusion 3',
      thumbnail: '🌅',
      views: 8900,
      likes: 2150,
    },
    {
      id: '3',
      title: 'Corporate Voiceover',
      category: 'voice',
      description: 'Professional narration for corporate video',
      thumbnail: '🎤',
      views: 5600,
      likes: 1240,
    },
    {
      id: '4',
      title: 'Children\'s Storybook',
      category: 'storybook',
      description: 'Personalized storybook with AI-generated images',
      thumbnail: '📖',
      views: 7800,
      likes: 2890,
    },
    {
      id: '5',
      title: 'Product Showcase Video',
      category: 'video',
      description: '60-second product demo video for e-commerce',
      thumbnail: '📦',
      views: 15200,
      likes: 4560,
    },
    {
      id: '6',
      title: 'Portrait Enhancement',
      category: 'image',
      description: '8K portrait upscaling with AI enhancement',
      thumbnail: '👤',
      views: 9300,
      likes: 2780,
    },
    {
      id: '7',
      title: 'Podcast Intro Music',
      category: 'voice',
      description: 'AI-generated podcast intro with voice effects',
      thumbnail: '🎧',
      views: 4200,
      likes: 890,
    },
    {
      id: '8',
      title: 'Adventure Storybook',
      category: 'storybook',
      description: 'Interactive storybook for kids aged 5-10',
      thumbnail: '🗺️',
      views: 6700,
      likes: 1950,
    },
  ];

  const filteredItems = selectedCategory === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'latest') return parseInt(b.id) - parseInt(a.id);
    if (sortBy === 'trending') return b.views - a.views;
    if (sortBy === 'liked') return b.likes - a.likes;
    return 0;
  });

  const categories = [
    { id: 'all', label: '✨ All', count: galleryItems.length },
    { id: 'video', label: '🎬 Videos', count: galleryItems.filter(i => i.category === 'video').length },
    { id: 'image', label: '🖼️ Images', count: galleryItems.filter(i => i.category === 'image').length },
    { id: 'voice', label: '🎤 Voice', count: galleryItems.filter(i => i.category === 'voice').length },
    { id: 'storybook', label: '📖 Storybooks', count: galleryItems.filter(i => i.category === 'storybook').length },
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <p className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-3">
            ✨ Showcase
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Gallery of Creations
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Explore amazing creations from our community of creators
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div className="mb-12 space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id as 'all' | 'video' | 'image' | 'voice' | 'storybook')}
                className={`px-6 py-2 rounded-full font-medium transition transform hover:scale-105 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >
                {category.label} ({category.count})
              </button>
            ))}
          </div>

          {/* Sort Options */}
          <div className="flex justify-center gap-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'latest' | 'trending' | 'liked')}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg border border-slate-200 dark:border-slate-600 transition focus:ring-2 focus:ring-purple-500"
            >
              <option value="latest">Latest</option>
              <option value="trending">Trending</option>
              <option value="liked">Most Liked</option>
            </select>
          </div>
        </div>

        {/* Gallery Grid */}
        {sortedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedItems.map((item, index) => (
              <div
                key={item.id}
                className="group bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition transform hover:scale-105 hover:-translate-y-2 animate-fade-in cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-900 dark:to-pink-900 flex items-center justify-center overflow-hidden group-hover:scale-110 transition">
                  <span className="text-6xl group-hover:scale-125 transition">{item.thumbnail}</span>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Category Badge */}
                  <div className="mb-4">
                    <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-full">
                      {item.category === 'video' && '🎬 Video'}
                      {item.category === 'image' && '🖼️ Image'}
                      {item.category === 'voice' && '🎤 Voice'}
                      {item.category === 'storybook' && '📖 Storybook'}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 pt-3">
                    <span className="flex items-center gap-1">👁️ {item.views.toLocaleString()}</span>
                    <span className="flex items-center gap-1">❤️ {item.likes.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-slate-600 dark:text-slate-400">
              No creations found in this category
            </p>
          </div>
        )}

        {/* View All CTA */}
        <div className="text-center mt-12">
          <button className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-lg hover:shadow-xl transform hover:scale-105">
            Explore More ✨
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
