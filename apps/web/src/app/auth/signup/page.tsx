'use client';

/**
 * Signup page
 */

import { SignupForm } from '@/components/auth/SignupForm';

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            AIVidStudio
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Create account and start generating videos
          </p>
        </div>

        <SignupForm />

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          By signing up, you agree to our{' '}
          <a href="/terms" className="hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="hover:underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
}
