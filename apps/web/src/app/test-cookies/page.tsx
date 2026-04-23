'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function CookieTestPage() {
  const [cookies, setCookies] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const testCookies = async () => {
    setLoading(true);
    setError('');

    try {
      // Step 1: Login
      console.log('Step 1: Logging in...');
      const loginResponse = await axios.post('/api/auth/login', {
        email: 'test@example.com',
        password: 'TestPassword123',
      });
      console.log('✓ Login response:', loginResponse.data);

      // Step 2: Check cookies
      console.log('Step 2: Checking cookies...');
      const cookieList = document.cookie.split(';').map(c => c.trim()).filter(c => c);
      setCookies(cookieList);
      console.log('Cookies:', cookieList);

      // Step 3: Get profile
      console.log('Step 3: Getting profile...');
      const profileResponse = await axios.get('/api/users/profile');
      console.log('✓ Profile response:', profileResponse.data);
      setProfile(profileResponse.data.data);
    } catch (err: any) {
      const msg = `Error: ${err.response?.status} - ${err.response?.data?.error?.message || err.message}`;
      console.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">🔍 Cookie & Auth Test</h1>

      <button
        onClick={testCookies}
        disabled={loading}
        className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 mb-6"
      >
        {loading ? 'Testing...' : 'Run Full Test'}
      </button>

      <div className="space-y-4">
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-2">🍪 Cookies Found:</h2>
          {cookies.length === 0 ? (
            <p className="text-gray-500">No cookies yet</p>
          ) : (
            <div className="bg-slate-100 p-3 rounded font-mono text-sm">
              {cookies.map((c, i) => (
                <div key={i} className="break-all">{c}</div>
              ))}
            </div>
          )}
        </div>

        {profile && (
          <div className="border rounded-lg p-4 bg-green-50">
            <h2 className="text-xl font-bold mb-2">✅ Profile Loaded:</h2>
            <div className="bg-white p-3 rounded font-mono text-sm">
              <pre>{JSON.stringify(profile, null, 2)}</pre>
            </div>
          </div>
        )}

        {error && (
          <div className="border rounded-lg p-4 bg-red-50 border-red-300">
            <h2 className="text-xl font-bold mb-2 text-red-700">❌ Error:</h2>
            <p className="font-mono text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
