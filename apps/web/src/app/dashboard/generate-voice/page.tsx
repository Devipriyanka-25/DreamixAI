'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import VoiceGenerationWorkspace from '@/components/dashboard/VoiceGenerationWorkspace';
import { VOICE_MODELS } from '@/lib/voiceCreditsCalculator';

export default function GenerateVoicePage() {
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
            🎙️ Voice Generation & Cloning
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Convert text to realistic speech or clone voices using AI
          </p>
        </div>

        {/* Credit Balance */}
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Available Credits</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{user.credits}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Account Status</p>
              <p className="text-lg font-semibold text-green-600">Active</p>
            </div>
          </div>
        </div>

        {/* Low Credit Warning */}
        {user.credits < 10 && (
          <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <p className="text-yellow-800 dark:text-yellow-200">
              ⚠️ Low credit balance. Consider purchasing more credits to continue.
            </p>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Workspace */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <VoiceGenerationWorkspace />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Model Guide */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-bold text-lg mb-4">Model Guide</h3>

              <div className="space-y-4">
                <div>
                  <p className="font-semibold text-sm mb-1">⚡ Fast & Cheap</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                    Good for quick generations
                  </p>
                  <p className="text-blue-600 dark:text-blue-400 font-mono text-xs">Bark</p>
                </div>

                <div className="h-px bg-gray-200 dark:bg-gray-700"></div>

                <div>
                  <p className="font-semibold text-sm mb-1">⚙️ Balanced</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                    Best value mix of speed/quality
                  </p>
                  <p className="text-blue-600 dark:text-blue-400 font-mono text-xs">
                    OpenAI TTS
                  </p>
                </div>

                <div className="h-px bg-gray-200 dark:bg-gray-700"></div>

                <div>
                  <p className="font-semibold text-sm mb-1">🏆 Premium</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                    Best quality voices
                  </p>
                  <p className="text-blue-600 dark:text-blue-400 font-mono text-xs">
                    ElevenLabs + RVC
                  </p>
                </div>
              </div>
            </div>

            {/* Model Comparison */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="font-bold text-lg mb-4">Comparison</h3>
              <div className="space-y-3 text-sm">
                {Object.entries(VOICE_MODELS).map(([key, model]) => (
                  <div key={key} className="pb-3 border-b border-gray-200 dark:border-gray-700 last:border-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium">{model.name}</span>
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {model.baseCredits} cr
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {model.speed} • Max: {model.maxCharacters} chars
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 p-6">
              <h3 className="font-bold text-sm mb-3 text-blue-900 dark:text-blue-200">
                💡 Pro Tips
              </h3>
              <ul className="space-y-2 text-xs text-blue-800 dark:text-blue-300">
                <li>• Use shorter sentences for better quality</li>
                <li>• Voices: ~20 per model for variety</li>
                <li>• Voice clone needs 30-120s sample</li>
                <li>• Quality increases price 1.5-2x</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Voice Generation Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">🎤</div>
              <h3 className="font-semibold mb-2">Multiple Models</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Choose from ElevenLabs, OpenAI, Bark, and RVC voice cloning
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">🎨</div>
              <h3 className="font-semibold mb-2">Voice Customization</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Adjust speed, quality, and emotional tone of generated speech
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold mb-2">Voice Cloning</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Clone unique voices from reference audio samples
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">⚡</div>
              <h3 className="font-semibold mb-2">Real-time Processing</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                See generation status and estimated completion time
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">💾</div>
              <h3 className="font-semibold mb-2">Easy Download</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download generated audio in multiple formats
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-3xl mb-2">💰</div>
              <h3 className="font-semibold mb-2">Smart Pricing</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Dynamic credit costs based on length and quality
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
