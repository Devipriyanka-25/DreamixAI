'use client';

/**
 * Dashboard home page
 */

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <p className="text-sm text-slate-400 mb-2">Total Videos Generated</p>
          <p className="text-3xl font-bold text-white">0</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <p className="text-sm text-slate-400 mb-2">This Month</p>
          <p className="text-3xl font-bold text-white">0</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <p className="text-sm text-slate-400 mb-2">Total Duration</p>
          <p className="text-3xl font-bold text-white">0:00</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <p className="text-sm text-slate-400 mb-2">Credits Used</p>
          <p className="text-3xl font-bold text-white">0</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="flex gap-4">
          <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition">
            Generate New Video
          </button>
          <button className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition">
            View History
          </button>
        </div>
      </div>

      {/* Recent videos */}
      <div className="mt-8 bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Videos</h2>
        <p className="text-slate-400">No videos generated yet. Start by clicking "Generate New Video" above.</p>
      </div>
    </div>
  );
}
