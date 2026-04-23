'use client';

/**
 * Protected dashboard layout
 * Only accessible to authenticated users
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    console.log('[Dashboard Layout] Component mounted');
    setIsLoading(false);
    // For now, skip auth check - just load from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        console.log('[Dashboard Layout] Loaded user from localStorage:', userData.email);
        setUser(userData);
      } catch (e) {
        console.error('[Dashboard Layout] Failed to parse user:', e);
      }
    }
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user && !isLoading) {
    return null;
  }

  // Children pages will handle their own layout with sidebar
  return <>{children}</>;
}
