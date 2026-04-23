'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function CreateStorybook() {
  const router = useRouter();
  const { user, status } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    theme: 'adventure',
    childAge: 4,
  });

  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return null;
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/storybook/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create storybook project');
      }

      const { launchUrl } = await response.json();

      // Redirect to kidzstorymagic
      window.location.href = launchUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsLoading(false);
    }
  };

  const themes = [
    { id: 'adventure', label: '🏙️ Adventure', description: 'Exciting journeys and quests' },
    { id: 'fantasy', label: '✨ Fantasy', description: 'Magic and mythical creatures' },
    { id: 'animals', label: '🐻 Animals', description: 'Cute animal characters' },
    { id: 'space', label: '🚀 Space', description: 'Astronauts and planets' },
    { id: 'fairy-tale', label: '👑 Fairy Tale', description: 'Classic storybook style' },
    { id: 'school', label: '🎓 School', description: 'Learning and friendship' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
            📖 Create a Storybook
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Build a personalized storybook for your child powered by AI
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 space-y-6"
        >
          {/* Title Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Storybook Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., The Adventure of Emma"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
              required
            />
          </div>

          {/* Child Age */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Child's Age
            </label>
            <select
              value={formData.childAge}
              onChange={(e) => setFormData({ ...formData, childAge: parseInt(e.target.value) })}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((age) => (
                <option key={age} value={age}>
                  {age} years old
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              We'll customize the story complexity for this age
            </p>
          </div>

          {/* Theme Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
              Choose a Theme
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, theme: theme.id })}
                  className={`p-4 rounded-lg border-2 text-left transition ${
                    formData.theme === theme.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {theme.label}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {theme.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !formData.title}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isLoading ? 'Launching Storybook Creator...' : 'Start Creating Storybook'}
          </button>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-blue-900 dark:text-blue-200">
              💡 <strong>Next:</strong> You'll be guided through our 6-step wizard to customize your storybook
              with photos, themes, and more. The complete story will be ready for download as a PDF!
            </p>
          </div>
        </form>

        {/* Features Preview */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">✨</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">AI-Powered</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Stories generated with AI, customized for your child's age
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">📸</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Personal Photos</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Include your child's photo with automatic face blur for privacy
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">📥</div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">PDF Export</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Download and print your storybook or share with family
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
