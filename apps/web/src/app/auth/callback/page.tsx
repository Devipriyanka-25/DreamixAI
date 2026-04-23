'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    console.log('[Callback] Page loaded');
    console.log('[Callback] localStorage.user:', localStorage.getItem('user') ? 'exists' : 'missing');
    console.log('[Callback] localStorage.isAuthenticated:', localStorage.getItem('isAuthenticated'));

    // Check if user is authenticated
    const user = localStorage.getItem('user');
    const isAuth = localStorage.getItem('isAuthenticated');

    if (user && isAuth === 'true') {
      console.log('[Callback] ✓ User found, redirecting to dashboard');
      router.push('/dashboard');
    } else {
      console.log('[Callback] ✗ No user found, staying on login');
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
