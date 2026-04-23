'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ImageEditingWorkspace } from '@/components/dashboard/ImageEditingWorkspace';
import { AlertCircle, Loader } from 'lucide-react';

interface UserCredits {
  credits: number;
  totalCredits: number;
  spent: number;
}

export default function EditImagePage() {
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
            <h1 className="text-4xl font-bold text-slate-900">Edit Images</h1>
            <p className="text-slate-600 mt-2">Apply AI-powered editing tools to enhance your images</p>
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
        {credits.credits < 2 && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-900">Low on credits</p>
              <p className="text-amber-800 mt-1">
                Most editing tools require 2-6 credits. Consider{' '}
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

        {/* Tool guide */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Available Tools</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="text-blue-800">
              <p className="font-medium">Background Removal</p>
              <p className="text-xs text-blue-700">3 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Image Upscale</p>
              <p className="text-xs text-blue-700">5 credits (4x/8x)</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Face Enhancement</p>
              <p className="text-xs text-blue-700">2 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Object Removal</p>
              <p className="text-xs text-blue-700">4 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Replace Background</p>
              <p className="text-xs text-blue-700">4 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Color Correction</p>
              <p className="text-xs text-blue-700">2 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Style Transfer</p>
              <p className="text-xs text-blue-700">5 credits</p>
            </div>
            <div className="text-blue-800">
              <p className="font-medium">Face Swap</p>
              <p className="text-xs text-blue-700">6 credits</p>
            </div>
          </div>
        </div>

        {/* Image editing workspace */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <ImageEditingWorkspace
            userCredits={credits.credits}
            onCreditDeduction={handleCreditDeduction}
          />
        </div>

        {/* Tips section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">💡 Tip: Best Results</h4>
            <p className="text-sm text-slate-600">
              For best results, use high-quality images (2MP+) and ensure good lighting and focus.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">⚡ Quick Tools</h4>
            <p className="text-sm text-slate-600">
              Face Enhancement and Color Correction are the fastest (2 credits each) and process in seconds.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">📥 Export Options</h4>
            <p className="text-sm text-slate-600">
              Download your edited images in PNG or JPEG format directly after processing completes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
