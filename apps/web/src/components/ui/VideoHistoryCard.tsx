'use client';

/**
 * Video history card component
 */

interface VideoHistoryCardProps {
  id: string;
  title: string;
  prompt: string;
  status: 'completed' | 'processing' | 'failed';
  duration: string;
  creditsCost: number;
  thumbnail?: string;
  createdAt: string;
  onDownload?: () => void;
  onDelete?: () => void;
}

export function VideoHistoryCard({
  id,
  title,
  prompt,
  status,
  duration,
  creditsCost,
  thumbnail,
  createdAt,
  onDownload,
  onDelete,
}: VideoHistoryCardProps) {
  const statusColors = {
    completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition">
      {/* Thumbnail */}
      <div className="w-full h-40 bg-slate-200 dark:bg-slate-700 relative">
        {thumbnail ? (
          <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-slate-400">
              {status === 'processing' && <span className="animate-spin">⏳</span>}
              {status === 'completed' && <span>▶️</span>}
              {status === 'failed' && <span>❌</span>}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1">
            {title}
          </h3>
          <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[status]}`}>
            {status}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
          {prompt}
        </p>

        <div className="space-y-2 mb-4 text-xs text-slate-600 dark:text-slate-400">
          <p>Duration: {duration}</p>
          <p>Credits Used: {creditsCost}</p>
          <p>Created: {new Date(createdAt).toLocaleDateString()}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {status === 'completed' && (
            <>
              <button
                onClick={onDownload}
                className="flex-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs rounded font-medium transition"
              >
                Download
              </button>
              <button
                onClick={onDelete}
                className="flex-1 px-3 py-1 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded font-medium transition"
              >
                Delete
              </button>
            </>
          )}
          {status === 'failed' && (
            <button className="flex-1 px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-xs rounded font-medium transition">
              Retry
            </button>
          )}
          {status === 'processing' && (
            <button disabled className="flex-1 px-3 py-1 bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300 text-xs rounded font-medium cursor-not-allowed">
              Processing...
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
