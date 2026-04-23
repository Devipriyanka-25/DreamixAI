'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface StorybookProject {
  id: string;
  title: string;
  theme: string;
  childAge: number;
  pages: number;
  createdAt: string;
  status: 'draft' | 'completed' | 'published';
  previewUrl?: string;
  pdfUrl?: string;
}

export default function StorybookProjects() {
  const [projects, setProjects] = useState<StorybookProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/storybook/projects');
      if (!response.ok) throw new Error('Failed to fetch projects');

      const data = await response.json();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const getThemeEmoji = (theme: string): string => {
    const emojis: Record<string, string> = {
      adventure: '🏙️',
      fantasy: '✨',
      animals: '🐻',
      space: '🚀',
      'fairy-tale': '👑',
      school: '🎓',
    };
    return emojis[theme] || '📖';
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200';
      case 'published':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200';
      case 'draft':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200';
      default:
        return 'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your storybooks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">📖 My Storybooks</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {projects.length} storybook{projects.length !== 1 ? 's' : ''} created
          </p>
        </div>
        <Link
          href="/dashboard/create-storybook"
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition"
        >
          + Create New
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Empty State */}
      {projects.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <div className="text-5xl mb-4">📖</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No storybooks yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first personalized storybook for your child
          </p>
          <Link
            href="/dashboard/create-storybook"
            className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition"
          >
            Create Your First Storybook
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition"
            >
              {/* Thumbnail */}
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 h-32 flex items-center justify-center">
                <div className="text-5xl">{getThemeEmoji(project.theme)}</div>
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex-1 line-clamp-2">
                    {project.title}
                  </h3>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <p>👶 Age: {project.childAge} years</p>
                  <p>📄 Pages: {project.pages}</p>
                  <p>📅 {new Date(project.createdAt).toLocaleDateString()}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {project.previewUrl && (
                    <a
                      href={project.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-center text-sm font-semibold rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 transition"
                    >
                      👁️ Preview
                    </a>
                  )}
                  {project.pdfUrl && (
                    <a
                      href={project.pdfUrl}
                      download
                      className="flex-1 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-center text-sm font-semibold rounded hover:bg-green-100 dark:hover:bg-green-900/30 transition"
                    >
                      📥 Download
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
