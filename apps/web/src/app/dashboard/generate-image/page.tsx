'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ImageGenerationForm } from '@/components/dashboard/ImageGenerationForm';
import Link from 'next/link';

export default function GenerateImagePage() {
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
        <p className="text-gray-400 mb-4">Please sign in to generate images</p>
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
        <h1 className="text-4xl font-bold text-white mb-2">Generate Images with AI</h1>
        <p className="text-gray-400 text-lg">
          Create stunning images using any of our 6 state-of-the-art AI models. Choose the perfect model for your creative vision.
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-2">
          <ImageGenerationForm
            creditBalance={user.credits}
            onSuccess={handleSuccess}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Credits Card */}
          <div className="p-4 bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-700/30 rounded-lg">
            <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
              💳 Your Credits
            </h3>
            <p className="text-3xl font-bold text-blue-400">{user.credits}</p>
            <p className="text-xs text-gray-400 mt-2">
              Credits available for image generation
            </p>
            <Link
              href="/dashboard/settings"
              className="mt-3 inline-block text-sm text-blue-400 hover:text-blue-300 transition"
            >
              → Buy more credits
            </Link>
          </div>

          {/* Models Overview */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              🎨 Available Models
            </h3>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex justify-between items-center">
                <span className="font-medium">Stable Diffusion 3</span>
                <span className="text-gray-400">3 cr/img</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Flux</span>
                <span className="text-gray-400">2 cr/img</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">DALL-E 3</span>
                <span className="text-gray-400">8 cr/img</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Recraft</span>
                <span className="text-gray-400">4 cr/img</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Ideogram</span>
                <span className="text-gray-400">3 cr/img</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Playground v2</span>
                <span className="text-gray-400">2 cr/img</span>
              </div>
            </div>
          </div>

          {/* Pro Tips */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              ✨ Pro Tips
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex gap-2">
                <span>🎯</span>
                <span>Be specific with details (lighting, style, composition)</span>
              </li>
              <li className="flex gap-2">
                <span>📐</span>
                <span>Use negative prompts to avoid unwanted elements</span>
              </li>
              <li className="flex gap-2">
                <span>⚡</span>
                <span>Flux and Playground are fastest and cheapest</span>
              </li>
              <li className="flex gap-2">
                <span>👑</span>
                <span>DALL-E 3 produces the highest quality results</span>
              </li>
              <li className="flex gap-2">
                <span>🏷️</span>
                <span>Bulk generation (2-4 images) offers discounts</span>
              </li>
              <li className="flex gap-2">
                <span>💰</span>
                <span>Quality settings add 25-50% to cost</span>
              </li>
            </ul>
          </div>

          {/* Model Recommendations */}
          <div className="p-4 bg-purple-900/20 border border-purple-700/30 rounded-lg">
            <h3 className="font-semibold text-white mb-3">🎨 Model Guide</h3>
            <div className="space-y-3 text-xs text-gray-300">
              <div>
                <p className="font-medium text-purple-300">For Premium Quality:</p>
                <p className="text-gray-400">DALL-E 3 - Best photorealism</p>
              </div>
              <div>
                <p className="font-medium text-purple-300">For Speed & Value:</p>
                <p className="text-gray-400">Flux or Playground v2</p>
              </div>
              <div>
                <p className="font-medium text-purple-300">For Design Work:</p>
                <p className="text-gray-400">Recraft - Perfect for branding</p>
              </div>
              <div>
                <p className="font-medium text-purple-300">For Text in Images:</p>
                <p className="text-gray-400">Ideogram - Excellent text rendering</p>
              </div>
              <div>
                <p className="font-medium text-purple-300">All-Rounder:</p>
                <p className="text-gray-400">Stable Diffusion 3 - Balanced</p>
              </div>
            </div>
          </div>

          {/* Recent Generations */}
          <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              🖼️ Your Gallery
            </h3>
            <p className="text-xs text-gray-400 mb-3">
              View your generated images in your personal gallery
            </p>
            <Link
              href="/dashboard/history"
              className="inline-block w-full text-center py-2 px-3 bg-blue-600/20 border border-blue-600/40 text-blue-400 rounded hover:bg-blue-600/30 transition text-sm font-medium"
            >
              → View Gallery
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
