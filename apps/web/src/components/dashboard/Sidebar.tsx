'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import axios from 'axios';

export function Sidebar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    { icon: '📊', label: 'Dashboard', href: '/dashboard' },
    { icon: '🎬', label: 'Generate Video', href: '/dashboard/generate' },
    { icon: '📋', label: 'My Jobs', href: '/dashboard/jobs' },
    { icon: '📹', label: 'History', href: '/dashboard/history' },
    { icon: '🎨', label: 'Generate Image', href: '/dashboard/generate-image' },
    { icon: '🎤', label: 'Generate Voice', href: '/dashboard/generate-voice' },
    { icon: '📖', label: 'Storybooks', href: '/dashboard/storybooks' },
    { icon: '⚙️', label: 'Settings', href: '/dashboard/settings' },
    { icon: '👨‍💼', label: 'Admin', href: '/admin', role: 'admin' },
  ];

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout');
      // Clear localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');
      console.log('[Logout] Cleared localStorage');
      router.push('/');
    } catch (error) {
      console.error('Logout failed');
    }
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 transition-all duration-300 ${
          isOpen ? 'w-64' : 'w-20'
        } z-40 lg:relative`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
            {isOpen && <span className="font-bold text-white">AIVidStudio</span>}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-400 hover:text-white transition"
            >
              {isOpen ? '←' : '→'}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-2">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
              >
                <span className="text-lg">{item.icon}</span>
                {isOpen && <span className="text-sm font-medium">{item.label}</span>}
              </Link>
            ))}
          </nav>

          {/* User Profile & Logout */}
          <div className="px-3 py-4 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <span className="text-lg">🚪</span>
              {isOpen && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-4 right-4 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg z-50"
      >
        ☰
      </button>
    </>
  );
}
