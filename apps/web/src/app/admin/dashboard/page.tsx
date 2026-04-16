'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Sidebar } from '@/components/dashboard/Sidebar';

interface AdminStats {
  totalUsers: number;
  totalGenerations: number;
  totalCreditsUsed: number;
  revenueThisMonth: number;
}

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  creditsUsed: number;
  videosGenerated: number;
  joinedDate: string;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalGenerations: 0,
    totalCreditsUsed: 0,
    revenueThisMonth: 0,
  });
  const [users, setUsers] = useState<UserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'jobs' | 'analytics'>('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, you'd fetch from admin endpoints
        setStats({
          totalUsers: 1247,
          totalGenerations: 5203,
          totalCreditsUsed: 125480,
          revenueThisMonth: 48230,
        });

        setUsers([
          {
            id: '1',
            email: 'user1@example.com',
            name: 'John Doe',
            role: 'user',
            creditsUsed: 450,
            videosGenerated: 12,
            joinedDate: '2024-01-01',
          },
          {
            id: '2',
            email: 'user2@example.com',
            name: 'Jane Smith',
            role: 'user',
            creditsUsed: 320,
            videosGenerated: 8,
            joinedDate: '2024-01-05',
          },
          {
            id: '3',
            email: 'user3@example.com',
            name: 'Alex Johnson',
            role: 'user',
            creditsUsed: 620,
            videosGenerated: 18,
            joinedDate: '2023-12-20',
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch admin data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-slate-400">Loading admin dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              System overview and management tools.
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              {
                label: 'Total Users',
                value: stats.totalUsers.toLocaleString(),
                icon: '👥',
                trend: '+12% this month',
              },
              {
                label: 'Total Generations',
                value: stats.totalGenerations.toLocaleString(),
                icon: '🎬',
                trend: '+24% this month',
              },
              {
                label: 'Credits Used',
                value: `${(stats.totalCreditsUsed / 1000).toFixed(1)}K`,
                icon: '⚡',
                trend: '+18% this month',
              },
              {
                label: 'Revenue',
                value: `$${stats.revenueThisMonth.toLocaleString()}`,
                icon: '💰',
                trend: '+32% this month',
              },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                  {stat.trend}
                </p>
              </div>
            ))}
          </div>

          {/* Tab Navigation */}
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex border-b border-slate-200 dark:border-slate-700">
              {[
                { id: 'overview', label: 'Overview', icon: '📊' },
                { id: 'users', label: 'Users', icon: '👥' },
                { id: 'jobs', label: 'Jobs', icon: '⚙️' },
                { id: 'analytics', label: 'Analytics', icon: '📈' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition ${
                    activeTab === tab.id
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                      System Status
                    </h3>
                    <div className="space-y-3">
                      {[
                        { name: 'API Server', status: 'Operational' },
                        { name: 'Video Processing', status: 'Operational' },
                        { name: 'Database', status: 'Operational' },
                        { name: 'Storage Service', status: 'Operational' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                          <span className="text-slate-900 dark:text-white font-medium">
                            {item.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                              {item.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                      Recent Activity
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      Activity feed would appear here
                    </p>
                  </div>
                </div>
              )}

              {/* Users Tab */}
              {activeTab === 'users' && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          User
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          Role
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          Videos
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          Credits Used
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          Joined
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                        >
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">
                                {user.name}
                              </p>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {user.email}
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              user.role === 'admin'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 dark:text-white">
                            {user.videosGenerated}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 dark:text-white">
                            {user.creditsUsed}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400 text-sm">
                            {new Date(user.joinedDate).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Jobs Tab */}
              {activeTab === 'jobs' && (
                <div className="text-center py-12">
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Job queue monitoring and management would appear here
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      All systems nominal
                    </span>
                  </div>
                </div>
              )}

              {/* Analytics Tab */}
              {activeTab === 'analytics' && (
                <div className="text-center py-12">
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Detailed analytics and reporting would appear here
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
