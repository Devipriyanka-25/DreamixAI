'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import StorybookProjects from '@/components/dashboard/StorybookProjects';

export default function StorybooksPage() {
  const { user, status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  if (status === 'loading' || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📖 Storybooks
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create personalized storybooks for your children with AI-generated stories
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-2">📖</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Storybooks Created</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">—</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-2">⭐</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Features Included</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">6</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-2">👨‍👩‍👧‍👦</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">For Your Family</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">Ages 2-10</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
          <StorybookProjects />
        </div>

        {/* Features Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">✨</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              AI-Generated Stories
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Stories personalized for your child's age and interests
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">📸</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Personal Photos
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Include your child's photo with automatic face blur for privacy
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">🎨</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Custom Themes
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Choose from adventure, fantasy, animals, space, and more
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">📥</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              PDF Export
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Download and print your storybook or share with family
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">💧</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Watermark Protection
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your custom watermark on every page for brand protection
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-3xl mb-3">📱</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Mobile-Friendly
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Create and manage storybooks from any device
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-3">Ready to Create?</h2>
          <p className="text-lg mb-6 text-white/90">
            Build a magical personalized storybook for your child in just minutes
          </p>
          <a
            href="/dashboard/create-storybook"
            className="inline-block px-8 py-3 bg-white text-purple-600 font-semibold rounded-lg hover:bg-gray-100 transition"
          >
            Start Creating Now →
          </a>
        </div>
      </div>
    </div>
  );
}
