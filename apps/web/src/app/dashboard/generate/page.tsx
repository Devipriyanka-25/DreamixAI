'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { VideoGenerationForm } from '@/components/dashboard/VideoGenerationForm';
import Link from 'next/link';

export default function GeneratePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 bg-gray-800 rounded w-64" />
        <div className="h-6 bg-gray-800 rounded w-96" />
        <div className="h-96 bg-gray-800 rounded" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 mb-4">Please sign in to generate videos</p>
        <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
          Sign In
        </Link>
      </div>
    );
  }

  const handleSuccess = () => {
    router.push('/dashboard/jobs');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-800 pb-6">
        <h1 className="text-4xl font-bold text-white mb-2">Generate New Video</h1>
        <p className="text-gray-400 text-lg">
          Create amazing videos with AI. Tell us what you want, and we'll generate it for you.
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-2">
          <VideoGenerationForm creditBalance={user.credits} onSuccess={handleSuccess} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Credits Card */}
          <div className="p-4 bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-700/30 rounded-lg">
            <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
              💳 Your Credits
            </h3>
            <p className="text-3xl font-bold text-blue-400">{user.credits}</p>
            <p className="text-xs text-gray-400 mt-2">Credits available for video generation</p>
            <Link
              href="/dashboard/settings"
              className="mt-3 inline-block text-sm text-blue-400 hover:text-blue-300 transition"
            >
              → Buy more credits
            </Link>
          </div>

          {/* Tips Section */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              ✨ Pro Tips
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex gap-2">
                <span>📝</span>
                <span>Be specific in your prompt for better results</span>
              </li>
              <li className="flex gap-2">
                <span>🎵</span>
                <span>Music adds 5 credits but enhances videos</span>
              </li>
              <li className="flex gap-2">
                <span>🎬</span>
                <span>Cinematic style is best for professional content</span>
              </li>
              <li className="flex gap-2">
                <span>⏱️</span>
                <span>Shorter videos process faster</span>
              </li>
            </ul>
          </div>

          {/* Pricing Info */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <h3 className="font-semibold text-white mb-3">📊 Pricing</h3>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Base cost:</span>
                <span className="text-blue-400">10 credits</span>
              </div>
              <div className="flex justify-between">
                <span>Per 5 seconds:</span>
                <span className="text-blue-400">2 credits</span>
              </div>
              <div className="flex justify-between">
                <span>Music:</span>
                <span className="text-blue-400">5 credits</span>
              </div>
              <div className="flex justify-between">
                <span>Subtitles:</span>
                <span className="text-blue-400">3 credits</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <Link
              href="/dashboard/jobs"
              className="block p-3 text-center bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-white text-sm font-medium transition"
            >
              View All Jobs
            </Link>
            <Link
              href="/dashboard/history"
              className="block p-3 text-center bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-white text-sm font-medium transition"
            >
              Video History
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
