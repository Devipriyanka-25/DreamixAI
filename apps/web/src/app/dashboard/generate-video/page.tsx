'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { VideoGenerationWorkspace } from '@/components/dashboard/VideoGenerationWorkspace';
import { AlertCircle, Loader } from 'lucide-react';

interface UserCredits {
  credits: number;
  totalCredits: number;
  spent: number;
}

export default function GenerateVideoPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch user credits
  useEffect(() => {
    if (!user) return;

    const fetchCredits = async () => {
      try {
        const response = await fetch('/api/users/credits');
        if (!response.ok) throw new Error('Failed to fetch credits');
        const data = await response.json();
        setCredits(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load credits');
      } finally {
        setLoading(false);
      }
    };

    fetchCredits();
  }, [user]);

  // Handle credit deduction
  const handleCreditDeduction = async (deductedCredits: number) => {
    if (!credits) return;

    try {
      const response = await fetch('/api/users/credits/deduct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: deductedCredits }),
      });

      if (!response.ok) throw new Error('Failed to deduct credits');
      const updatedCredits = await response.json();
      setCredits(updatedCredits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update credits');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/auth/login');
    return null;
  }

  if (!credits) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-center gap-4">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h2 className="font-semibold text-red-900 mb-1">Error Loading Credits</h2>
              <p className="text-red-800 text-sm">{error || 'Unable to load your credits information'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Header with credits */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Generate Videos</h1>
            <p className="text-slate-600 mt-2">Create stunning videos with AI-powered generation models</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-600 mb-1">Available Credits</p>
            <p className="text-3xl font-bold text-blue-600">{credits.credits.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">
              Spent: {credits.spent.toLocaleString()} / {credits.totalCredits.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Credit warning */}
        {credits.credits < 10 && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-900">Low on credits</p>
              <p className="text-amber-800 mt-1">
                Most video models require 10-30 credits per generation. Consider{' '}
                <a href="/pricing" className="underline hover:text-amber-900">
                  purchasing more credits
                </a>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-900">Error</p>
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Model guide */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-3">Available Video Models</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-blue-800">
              <p className="font-medium">⚡ Fast & Affordable</p>
              <p className="text-xs text-blue-700 mt-1">Kling Video (10 credits)</p>
              <p className="text-xs text-blue-700">Perfect for quick iterations</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">🎬 Balanced</p>
              <p className="text-xs text-blue-700 mt-1">Pika Labs (12 credits)</p>
              <p className="text-xs text-blue-700">Great quality & speed</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">🏆 Premium</p>
              <p className="text-xs text-blue-700 mt-1">Runway Gen-2 & Luma (15-18 credits)</p>
              <p className="text-xs text-blue-700">Professional-grade results</p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-blue-100 rounded border border-blue-300">
            <p className="text-xs text-blue-900">
              🚀 <strong>Coming Soon:</strong> Veo (Google) and Sora (OpenAI) for ultimate quality
            </p>
          </div>
        </div>

        {/* Video generation workspace */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <VideoGenerationWorkspace
            userCredits={credits.credits}
            onCreditDeduction={handleCreditDeduction}
          />
        </div>

        {/* Tips section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">💡 Tip: Effective Prompts</h4>
            <p className="text-sm text-slate-600">
              Include specific details about the scene, camera movement, lighting, and desired mood. More descriptive prompts yield better results.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">⏱️ Processing Times</h4>
            <p className="text-sm text-slate-600">
              Videos take 1-5 minutes to process depending on model and duration. You can check progress in real-time while waiting.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">🎨 Duration & Quality</h4>
            <p className="text-sm text-slate-600">
              Longer videos and higher quality settings cost more credits. Start with 30 seconds at high quality to find your sweet spot.
            </p>
          </div>
        </div>

        {/* Model comparison */}
        <div className="mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Model Comparison</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-900">Model</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-900">Speed</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-900">Quality</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-900">Base Cost</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-900">Max Duration</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">⚡ Kling Video</td>
                  <td className="px-4 py-3 text-slate-600">Ultra Fast</td>
                  <td className="px-4 py-3 text-slate-600">Excellent</td>
                  <td className="px-4 py-3 text-slate-600">10 credits</td>
                  <td className="px-4 py-3 text-slate-600">60s</td>
                </tr>
                <tr className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">🎨 Pika Labs</td>
                  <td className="px-4 py-3 text-slate-600">Very Fast</td>
                  <td className="px-4 py-3 text-slate-600">Excellent</td>
                  <td className="px-4 py-3 text-slate-600">12 credits</td>
                  <td className="px-4 py-3 text-slate-600">60s</td>
                </tr>
                <tr className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">🎬 Runway Gen-2</td>
                  <td className="px-4 py-3 text-slate-600">Fast</td>
                  <td className="px-4 py-3 text-slate-600">Professional</td>
                  <td className="px-4 py-3 text-slate-600">15 credits</td>
                  <td className="px-4 py-3 text-slate-600">120s</td>
                </tr>
                <tr className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">🏆 Luma Dream</td>
                  <td className="px-4 py-3 text-slate-600">Moderate</td>
                  <td className="px-4 py-3 text-slate-600">Exceptional</td>
                  <td className="px-4 py-3 text-slate-600">18 credits</td>
                  <td className="px-4 py-3 text-slate-600">120s</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">🚀 Sora & Veo</td>
                  <td className="px-4 py-3 text-amber-600">Coming Soon</td>
                  <td className="px-4 py-3 text-amber-600">Hollywood</td>
                  <td className="px-4 py-3 text-amber-600">20-30 credits</td>
                  <td className="px-4 py-3 text-amber-600">180s</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
