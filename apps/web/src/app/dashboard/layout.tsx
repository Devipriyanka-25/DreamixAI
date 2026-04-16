'use client';

/**
 * Protected dashboard layout
 * Only accessible to authenticated users
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  role: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/users/profile');
        setUser(response.data.data);
      } catch (error) {
        router.push('/auth/login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout');
      router.push('/');
    } catch (error) {
      console.error('Logout failed');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user && !isLoading) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800">
        <div className="p-6">
          <h1 className="text-xl font-bold text-white">AIVidStudio</h1>
        </div>

        <nav className="space-y-2 px-4">
          <Link
            href="/dashboard"
            className="block px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/generator"
            className="block px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Generate Video
          </Link>
          <Link
            href="/dashboard/history"
            className="block px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            History
          </Link>
          <Link
            href="/dashboard/settings"
            className="block px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Settings
          </Link>
        </nav>

        {/* Credits */}
        <div className="absolute bottom-0 left-0 right-0 w-64 p-6 border-t border-slate-800">
          <div className="bg-slate-800 rounded-lg p-4 mb-4">
            <p className="text-xs text-slate-400 uppercase tracking-wide">Credits</p>
            <p className="text-2xl font-bold text-white">{user?.credits || 0}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-slate-900 border-b border-slate-800 px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-white font-semibold">Welcome, {user?.name}</h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">Role: {user?.role}</p>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto bg-slate-950 p-8">{children}</main>
      </div>
    </div>
  );
}
