'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface JobData {
  jobId: string;
  title: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  videoUrl?: string;
  errorMessage?: string;
  updatedAt: string;
}

interface JobProgressCardProps {
  jobId: string;
  initialData?: Partial<JobData>;
  onRefresh?: () => void;
}

export function JobProgressCard({
  jobId,
  initialData,
  onRefresh,
}: JobProgressCardProps) {
  const [job, setJob] = useState<JobData | null>(
    initialData ? ({ jobId, ...initialData } as JobData) : null
  );
  const [isLoading, setIsLoading] = useState(!initialData);
  const [isAutoRefreshing, setIsAutoRefreshing] = useState(true);

  // Fetch job status
  const fetchStatus = async () => {
    try {
      const res = await axios.get(`/api/videos/${jobId}/status`);
      if (res.data) {
        setJob(res.data);
        // Stop auto-refresh once completed or failed
        if (res.data.status === 'completed' || res.data.status === 'failed') {
          setIsAutoRefreshing(false);
        }
      }
    } catch (error) {
      console.error('Failed to fetch job status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll for status updates
  useEffect(() => {
    fetchStatus();

    if (!isAutoRefreshing) return;

    const interval = setInterval(fetchStatus, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [jobId, isAutoRefreshing]);

  if (isLoading || !job) {
    return (
      <div className="p-4 bg-gray-800 rounded-lg border border-gray-700 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-24 mb-3" />
        <div className="h-4 bg-gray-700 rounded w-full" />
      </div>
    );
  }

  const statusConfig = {
    queued: {
      color: 'bg-yellow-900/20 text-yellow-200 border-yellow-700',
      badge: 'fa-hourglass-end',
      label: '⏳ Queued',
    },
    processing: {
      color: 'bg-blue-900/20 text-blue-200 border-blue-700',
      badge: 'fa-spinner',
      label: '🔄 Processing',
    },
    completed: {
      color: 'bg-green-900/20 text-green-200 border-green-700',
      badge: 'fa-check-circle',
      label: '✅ Completed',
    },
    failed: {
      color: 'bg-red-900/20 text-red-200 border-red-700',
      badge: 'fa-exclamation-circle',
      label: '❌ Failed',
    },
  };

  const config = statusConfig[job.status];

  return (
    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-white text-lg">{job.title}</h3>
          <p className="text-xs text-gray-400 mt-1">Job ID: {job.jobId.slice(0, 12)}...</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
          {config.label}
        </span>
      </div>

      {/* Progress Bar */}
      {job.status !== 'completed' && job.status !== 'failed' && (
        <div className="mb-3">
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${job.progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-300 mt-1">Progress: {job.progress}%</p>
        </div>
      )}

      {/* Completed Progress Bar */}
      {job.status === 'completed' && (
        <div className="mb-3">
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full"
              style={{ width: '100%' }}
            />
          </div>
          <p className="text-xs text-green-400 mt-1">✓ Complete</p>
        </div>
      )}

      {/* Error Message */}
      {job.status === 'failed' && job.errorMessage && (
        <div className="mb-3 p-3 bg-red-900/30 border border-red-700/30 rounded text-red-200 text-sm">
          {job.errorMessage}
        </div>
      )}

      {/* Updated Time */}
      <p className="text-xs text-gray-500 mb-3">
        Updated: {new Date(job.updatedAt).toLocaleTimeString()}
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        {job.status === 'completed' && job.videoUrl && (
          <>
            <a
              href={job.videoUrl}
              download
              className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition text-center"
              title="Download video"
            >
              ⬇️ Download
            </a>
            <a
              href={job.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition text-center"
              title="Preview video"
            >
              👁️ Preview
            </a>
          </>
        )}

        {(job.status === 'queued' || job.status === 'processing') && (
          <button
            onClick={() => {
              setIsAutoRefreshing(!isAutoRefreshing);
            }}
            className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-medium transition"
          >
            {isAutoRefreshing ? '⏸️ Pause' : '▶️ Resume'}
          </button>
        )}

        {job.status === 'failed' && (
          <button
            onClick={onRefresh}
            className="flex-1 px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded text-sm font-medium transition"
          >
            🔄 Retry
          </button>
        )}
      </div>
    </div>
  );
}
