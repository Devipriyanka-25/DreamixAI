'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { VideoHistoryCard } from '@/components/ui/VideoHistoryCard';

export default function HistoryPage() {
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'processing' | 'failed'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'name'>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const allVideos = [
    {
      id: '1',
      title: 'Product Demo Q4',
      prompt: 'A professional product demonstration video showcasing our new features',
      status: 'completed' as const,
      duration: '1:30',
      creditsCost: 120,
      thumbnail: undefined,
      createdAt: '2024-01-15T10:30:00',
    },
    {
      id: '2',
      title: 'Marketing Explainer',
      prompt: 'Explain our service benefits to potential customers',
      status: 'completed' as const,
      duration: '2:15',
      creditsCost: 180,
      thumbnail: undefined,
      createdAt: '2024-01-14T15:45:00',
    },
    {
      id: '3',
      title: 'Team Announcement',
      prompt: 'Celebrate team milestone and growth',
      status: 'processing' as const,
      duration: '1:00',
      creditsCost: 80,
      thumbnail: undefined,
      createdAt: '2024-01-14T09:20:00',
    },
    {
      id: '4',
      title: 'Social Media Campaign',
      prompt: 'Create engaging TikTok and Instagram Reels content',
      status: 'completed' as const,
      duration: '0:45',
      creditsCost: 60,
      thumbnail: undefined,
      createdAt: '2024-01-13T16:00:00',
    },
    {
      id: '5',
      title: 'Training Video',
      prompt: 'Internal employee training material',
      status: 'failed' as const,
      duration: '5:00',
      creditsCost: 0,
      thumbnail: undefined,
      createdAt: '2024-01-12T11:30:00',
    },
  ];

  const filteredVideos = allVideos
    .filter(v => filterStatus === 'all' || v.status === filterStatus)
    .filter(v => v.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const videosPerPage = 9;
  const totalPages = Math.ceil(filteredVideos.length / videosPerPage);
  const displayedVideos = filteredVideos.slice(
    (currentPage - 1) * videosPerPage,
    currentPage * videosPerPage
  );

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Video History
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Manage and review all your generated videos.
            </p>
          </div>

          {/* Filters and Search */}
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Search Videos
                </label>
                <input
                  type="text"
                  placeholder="Search by title or prompt..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="processing">Processing</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="recent">Most Recent</option>
                  <option value="oldest">Oldest</option>
                  <option value="name">Name (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Videos Grid */}
          {displayedVideos.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {displayedVideos.map((video) => (
                  <VideoHistoryCard
                    key={video.id}
                    {...video}
                    onDownload={() => console.log('Download', video.id)}
                    onDelete={() => console.log('Delete', video.id)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    ← Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 rounded-lg transition ${
                        currentPage === page
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                No videos found matching your filters.
              </p>
              <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition">
                Generate Your First Video
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
