'use client';

export default function LoginLogsPage() {
  const logs = JSON.parse(typeof window !== 'undefined' ? localStorage.getItem('login_logs') || '[]' : '[]');

  const handleClear = () => {
    localStorage.removeItem('login_logs');
    window.location.reload();
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Login Debug Logs</h1>
      
      <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg mb-4 max-h-96 overflow-auto">
        <pre className="text-xs font-mono whitespace-pre-wrap break-words">
          {logs.length === 0 ? 'No logs yet. Try logging in to see what happens.' : logs.join('\n')}
        </pre>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleClear}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Clear Logs
        </button>
        <a
          href="/auth/login"
          className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          Back to Login
        </a>
      </div>
    </div>
  );
}
