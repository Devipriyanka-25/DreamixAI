'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

type Category = 'all' | 'videos' | 'images' | 'cinematic' | 'animation' | 'commercial' | 'music' | 'shorts';

interface GeneratedImage {
  id: string;
  title: string;
  prompt: string;
  imageUrl: string;
  provider: string;
  createdAt: string;
  resolution?: string;
}

export default function GalleryPage() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);

  // Fetch generated images
  useEffect(() => {
    if (user?.id) {
      setIsLoadingImages(true);
      fetch('/api/images/gallery')
        .then((res) => res.json())
        .then((data) => {
          if (data.images) {
            setGeneratedImages(data.images);
          }
        })
        .catch((err) => console.error('Failed to load images:', err))
        .finally(() => setIsLoadingImages(false));
    }
  }, [user]);

  // Mock video data
  const videos = [
    {
      id: 1,
      title: 'Mountain Drone Flight',
      category: 'cinematic' as const,
      thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=450&fit=crop',
      views: '2.4M',
      duration: '2:45',
      creator: 'SkyView Studio',
      featured: true,
      type: 'video',
    },
    {
      id: 2,
      title: 'Tokyo Neon Nights',
      category: 'cinematic' as const,
      thumbnail: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=450&fit=crop',
      views: '1.8M',
      duration: '3:12',
      creator: 'Urban Explorer',
      featured: true,
      type: 'video',
    },
    {
      id: 3,
      title: 'Animated Logo Reveal',
      category: 'animation' as const,
      thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=450&fit=crop',
      views: '856K',
      duration: '0:30',
      creator: 'Motion Labs',
      type: 'video',
    },
  ];

  const categories = [
    { id: 'all' as const, label: '🎬 All Content' },
    { id: 'videos' as const, label: '🎥 Videos' },
    { id: 'images' as const, label: '🖼️ AI Generated Images' },
  ];

  const filteredVideos =
    selectedCategory === 'all' || selectedCategory === 'videos' ? videos : [];

  const filteredImages =
    selectedCategory === 'all' || selectedCategory === 'images'
      ? generatedImages
      : [];

  const featuredVideos = videos.filter((v) => v.featured);

  return (
    <>
      <Header />

      {/* ========== HERO: Gallery ========== */}
      <section className="pt-32 pb-16 px-4 bg-black text-white">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-6xl md:text-7xl font-black mb-6">
            <span className="bg-gradient-to-r from-white via-slate-300 to-slate-500 bg-clip-text text-transparent">
              Gallery
            </span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mb-12">
            Discover amazing AI-generated content and featured videos
          </p>

          {/* Featured Videos Grid */}
          {(selectedCategory === 'all' || selectedCategory === 'videos') && (
            <>
              <h2 className="text-3xl font-bold mb-6 text-white">Featured Videos</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                {/* Main Featured Video */}
                {featuredVideos[0] && (
                  <div
                    onClick={() => setSelectedItem(featuredVideos[0])}
                    className="lg:col-span-2 group cursor-pointer relative overflow-hidden rounded-2xl h-96 lg:h-full"
                  >
                    <div className="relative w-full h-full">
                      <Image
                        src={featuredVideos[0].thumbnail}
                        alt={featuredVideos[0].title}
                        fill
                        className="object-cover group-hover:scale-110 transition duration-500"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <span className="px-3 py-1 bg-purple-600/80 backdrop-blur text-xs font-bold rounded-full uppercase mb-3 inline-block">
                        Featured
                      </span>
                      <h2 className="text-3xl font-bold mb-2">
                        {featuredVideos[0].title}
                      </h2>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300 text-sm">
                          {featuredVideos[0].creator}
                        </span>
                        <span className="text-slate-300 text-sm">
                          {featuredVideos[0].views} views
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Secondary Featured Videos */}
                <div className="grid grid-cols-1 gap-6">
                  {featuredVideos.slice(1, 3).map((video) => (
                    <div
                      key={video.id}
                      onClick={() => setSelectedItem(video)}
                      className="group cursor-pointer relative overflow-hidden rounded-2xl h-44 lg:h-full"
                    >
                      <div className="relative w-full h-full">
                        <Image
                          src={video.thumbnail}
                          alt={video.title}
                          fill
                          className="object-cover group-hover:scale-110 transition duration-500"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="text-lg font-bold text-white">
                          {video.title}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ========== CATEGORY FILTER ========== */}
      <section className="py-12 px-4 bg-slate-900 sticky top-0 z-40 border-b border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="flex overflow-x-auto gap-3 pb-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition flex-shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ========== GENERATED IMAGES SECTION ========== */}
      {(selectedCategory === 'all' || selectedCategory === 'images') && (
        <section className="py-20 px-4 bg-black">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-4xl font-bold text-white">
                AI-Generated Images
              </h2>
              <Link
                href="/dashboard/generate-image"
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition"
              >
                Create New →
              </Link>
            </div>

            {isLoadingImages ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-slate-800 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : generatedImages.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-slate-400 text-lg mb-6">
                  No images generated yet
                </p>
                <Link
                  href="/dashboard/generate-image"
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition inline-block"
                >
                  Generate Your First Image
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedImages.map((image) => (
                  <div
                    key={image.id}
                    onClick={() => setSelectedItem(image)}
                    className="group cursor-pointer relative overflow-hidden rounded-lg bg-slate-900"
                  >
                    <div className="relative w-full aspect-square">
                      {image.imageUrl ? (
                        <Image
                          src={image.imageUrl}
                          alt={image.title}
                          fill
                          className="object-cover group-hover:scale-110 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-800">
                          <span className="text-slate-500">Processing...</span>
                        </div>
                      )}
                    </div>

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-between p-4">
                      <div />
                      <div>
                        <h3 className="text-lg font-bold text-white mb-2">
                          {image.title}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <span className="px-2 py-1 bg-purple-600/80 backdrop-blur rounded">
                            {image.provider}
                          </span>
                          <span>{image.resolution}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ========== VIDEO GRID ========== */}
      {(selectedCategory === 'all' || selectedCategory === 'videos') && (
        <section className="py-20 px-4 bg-slate-950">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-12">All Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  onClick={() => setSelectedItem(video)}
                  className="group cursor-pointer"
                >
                  <div className="relative overflow-hidden rounded-lg aspect-video bg-slate-900">
                    <Image
                      src={video.thumbnail}
                      alt={video.title}
                      fill
                      className="object-cover group-hover:scale-110 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-80 transition duration-300 flex items-center justify-center">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                        <span className="w-0 h-0 border-l-6 border-l-transparent border-r-6 border-r-transparent border-t-6 border-t-gray-800 ml-1" />
                      </div>
                    </div>

                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/50 backdrop-blur text-white text-xs font-bold rounded">
                      {video.duration}
                    </div>
                  </div>
                  <h3 className="mt-3 font-semibold text-white text-sm">
                    {video.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {video.creator} • {video.views}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </>
  );
}
                          viewBox="0 0 20 20"
                        >
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                      </div>
                    </div>

                    {/* Duration Badge */}
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-white">
                      {video.duration}
                    </div>
                  </div>

                  {/* Video Info */}
                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition line-clamp-2">
                      {video.title}
                    </h3>
                    <div className="flex items-center justify-between mt-2 text-sm text-slate-400">
                      <span>{video.creator}</span>
                      <span>{video.views} views</span>
                    </div>
                    <span className="inline-block mt-2 text-xs uppercase tracking-widest font-semibold text-purple-400">
                      {video.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ========== VIDEO MODAL ========== */}
      {selectedVideo && (
        <div
          onClick={() => setSelectedVideo(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-slate-900 rounded-2xl overflow-hidden"
          >
            {/* Video Player */}
            <div className="relative aspect-video bg-black">
              <Image
                src={selectedVideo.thumbnail}
                alt={selectedVideo.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center hover:bg-purple-600/60 transition cursor-pointer">
                  <svg
                    className="w-10 h-10 text-white ml-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur rounded-full flex items-center justify-center transition"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Video Info */}
            <div className="p-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">{selectedVideo.title}</h2>
                  <div className="flex items-center gap-4 text-slate-400 text-sm">
                    <span>By {selectedVideo.creator}</span>
                    <span>•</span>
                    <span>{selectedVideo.views} views</span>
                    <span>•</span>
                    <span>{selectedVideo.duration} duration</span>
                  </div>
                </div>
                <span className="px-4 py-2 bg-purple-600/20 border border-purple-600 text-purple-300 rounded-full text-sm font-semibold uppercase tracking-widest">
                  {selectedVideo.category}
                </span>
              </div>

              <div className="flex gap-4 pt-6 border-t border-slate-700">
                <button className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition">
                  View Full Video
                </button>
                <button className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition">
                  Create Similar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== CTA SECTION ========== */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-600/10 to-pink-600/10 border-t border-slate-800">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Create Cinematic Videos Like These
          </h2>
          <p className="text-xl text-slate-400 mb-10">
            Start with AI-powered video generation and bring your creative vision to life
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Get Started Free
            </Link>
            <Link
              href="/dashboard/generate"
              className="px-10 py-4 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-full transition"
            >
              Create Video
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
