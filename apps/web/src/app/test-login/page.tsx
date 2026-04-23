'use client';

import { useState } from 'react';
import axios from 'axios';

export default function LoginTestPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testLogin = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post('/api/auth/login', {
        email: 'test@example.com',
        password: 'TestPassword123',
      });

      setResult({
        status: response.status,
        data: response.data,
        headers: response.headers,
        success: true,
      });
    } catch (error: any) {
      setResult({
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        success: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Login API Test</h1>

      <button
        onClick={testLogin}
        disabled={loading}
        className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 mb-6"
      >
        {loading ? 'Testing...' : 'Test Login API'}
      </button>

      {result && (
        <div className={`p-4 rounded-lg border-2 ${result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <h2 className="text-xl font-bold mb-4">
            {result.success ? '✅ Success!' : '❌ Failed!'}
          </h2>
          <div className="bg-white p-4 rounded border font-mono text-xs overflow-auto max-h-96">
            <div className="mb-2">
              <span className="font-bold">Status:</span> {result.status}
            </div>
            <div className="mb-2">
              <span className="font-bold">Response:</span>
              <pre className="mt-2 whitespace-pre-wrap">{JSON.stringify(result.data, null, 2)}</pre>
            </div>
            {result.message && (
              <div>
                <span className="font-bold">Message:</span>
                <pre className="mt-2 whitespace-pre-wrap">{result.message}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
