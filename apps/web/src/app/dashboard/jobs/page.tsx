'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { JobProgressCard } from '@/components/dashboard/JobProgressCard';
import axios from 'axios';
import Link from 'next/link';

interface Job {
  jobId: string;
  title: string;
  status: string;
  progress: number;
  createdAt: string;
}

export default function JobsPage() {
  const { user, isLoading } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pageJobs, setPageJobs] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [filter, setFilter] = useState<'all' | 'queued' | 'processing' | 'completed' | 'failed'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Fetch jobs
  const fetchJobs = async () => {
    try {
      const res = await axios.get('/api/videos/user/active');
      if (res.data.jobs) {
        setJobs(res.data.jobs);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  // Auto-refresh jobs
  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  // Filter and paginate jobs
  useEffect(() => {
    let filtered = jobs;

    if (filter !== 'all') {
      filtered = jobs.filter((job) => job.status === filter);
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setPageJobs(filtered.slice(startIndex, endIndex));
  }, [jobs, filter, currentPage]);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-gray-800 rounded w-64" />
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-800 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 mb-4">Please sign in to view your jobs</p>
        <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
          Sign In
        </Link>
      </div>
    );
  }

  const filteredCount = jobs.filter(
    (job) => filter === 'all' || (filter && job.status === filter)
  ).length;
  const totalPages = Math.ceil(filteredCount / itemsPerPage);

  const statusColors: Record<string, string> = {
    queued: 'bg-yellow-900/20 text-yellow-200',
    processing: 'bg-blue-900/20 text-blue-200',
    completed: 'bg-green-900/20 text-green-200',
    failed: 'bg-red-900/20 text-red-200',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-800 pb-6">
        <h1 className="text-4xl font-bold text-white mb-2">Video Generation Jobs</h1>
        <p className="text-gray-400">Track all your video generation requests</p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: jobs.length, status: 'all' },
          { label: 'Queued', value: jobs.filter((j) => j.status === 'queued').length, status: 'queued' },
          { label: 'Processing', value: jobs.filter((j) => j.status === 'processing').length, status: 'processing' },
          { label: 'Completed', value: jobs.filter((j) => j.status === 'completed').length, status: 'completed' },
        ].map((item) => (
          <button
            key={item.status}
            onClick={() => {
              setFilter(item.status as any);
              setCurrentPage(1);
            }}
            className={`p-4 rounded-lg border transition text-center ${
              filter === item.status
                ? 'bg-blue-900/40 border-blue-600 text-white'
                : 'bg-gray-800/50 border-gray-700 text-gray-300 hover:border-gray-600'
            }`}
          >
            <p className="text-2xl font-bold">{item.value}</p>
            <p className="text-xs mt-1">{item.label}</p>
          </button>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { label: 'All', value: 'all' },
          { label: '⏳ Queued', value: 'queued' },
          { label: '🔄 Processing', value: 'processing' },
          { label: '✅ Completed', value: 'completed' },
          { label: '❌ Failed', value: 'failed' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setFilter(tab.value as any);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition text-sm font-medium ${
              filter === tab.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Jobs Grid */}
      {pageJobs.length === 0 ? (
        <div className="border-2 border-dashed border-gray-700 rounded-lg p-12 text-center">
          <p className="text-gray-400 text-lg mb-4">
            {jobs.length === 0 ? 'No video generation jobs yet' : `No ${filter} jobs`}
          </p>
          <Link
            href="/dashboard/generate"
            className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            Generate Your First Video
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pageJobs.map((job) => (
              <JobProgressCard
                key={job.jobId}
                jobId={job.jobId}
                initialData={job}
                onRefresh={() => fetchJobs()}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-800">
              <p className="text-sm text-gray-400">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition text-sm"
                >
                  ← Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded transition text-sm ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-white'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded transition text-sm"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 border-t border-gray-800">
        <Link
          href="/dashboard/generate"
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium"
        >
          + New Generation
        </Link>
        <button
          onClick={() => fetchJobs()}
          className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition font-medium"
        >
          🔄 Refresh
        </button>
      </div>
    </div>
  );
}
