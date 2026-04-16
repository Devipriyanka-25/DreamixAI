'use client';

/**
 * Login page
 */

import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            AIVidStudio
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Login to your account
          </p>
        </div>

        <LoginForm />

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <a
            href="/auth/signup"
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
          >
            Create one now
          </a>
        </p>
      </div>
    </div>
  );
}
