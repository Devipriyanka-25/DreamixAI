'use client';

/**
 * Home page - Landing page for unauthenticated users
 */

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold mb-4">AIVidStudio</h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
          Generate professional AI videos from text prompts in minutes
        </p>
        <div className="flex gap-4 justify-center">
          <button className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            Get Started
          </button>
          <button className="px-6 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900">
            Learn More
          </button>
        </div>
      </div>
    </main>
  );
}
