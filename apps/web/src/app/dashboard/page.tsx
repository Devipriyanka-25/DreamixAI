'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';

interface StatsCard {
  title: string;
  value: string;
  change: string;
  icon: string;
}

export default function DashboardPage() {
  const [stats] = useState<StatsCard[]>([
    {
      title: 'Total Videos',
      value: '24',
      change: '+2 this month',
      icon: '🎬',
    },
    {
      title: 'Credits Used',
      value: '480',
      change: '+120 this month',
      icon: '⚡',
    },
    {
      title: 'Total Duration',
      value: '2h 45m',
      change: '+45m this month',
      icon: '⏱️',
    },
    {
      title: 'Credits Remaining',
      value: '520',
      change: 'Free tier',
      icon: '💳',
    },
  ]);

  const recentVideos = [
    {
      id: '1',
      title: 'Product Demo Q4',
      prompt: 'A professional product demonstration video',
      status: 'completed',
      createdAt: '2024-01-15',
      duration: '1:30',
    },
    {
      id: '2',
      title: 'Marketing Explainer',
      prompt: 'Explain our service benefits',
      status: 'completed',
      createdAt: '2024-01-14',
      duration: '2:15',
    },
    {
      id: '3',
      title: 'Team Announcement',
      prompt: 'Celebrate team milestone',
      status: 'processing',
      createdAt: '2024-01-14',
      duration: '1:00',
    },
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Welcome back! Here's your video generation overview.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                  {stat.change}
                </p>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Videos */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                  Recent Videos
                </h2>

                <div className="space-y-4">
                  {recentVideos.map((video) => (
                    <div
                      key={video.id}
                      className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                          {video.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {video.prompt}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {video.duration}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            video.status === 'completed'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          }`}
                        >
                          {video.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="w-full mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition">
                  View All
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-6">
              {/* Quick Create */}
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">
                  Quick Create
                </h3>
                <button className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition mb-3">
                  Generate Video
                </button>
                <button className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                  Use Template
                </button>
              </div>

              {/* Credits Info */}
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg p-6 text-white">
                <h3 className="font-bold mb-2">Credits</h3>
                <p className="text-4xl font-bold mb-2">520</p>
                <p className="text-indigo-100 text-sm mb-4">
                  Credits remaining this month
                </p>
                <div className="w-full bg-indigo-900 rounded-full h-2 mb-4">
                  <div className="bg-indigo-300 round-full h-2 w-2/3 rounded-full transition-all"></div>
                </div>
                <button className="w-full px-4 py-2 bg-white text-indigo-600 rounded-lg font-medium hover:bg-indigo-50 transition">
                  Upgrade Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
