/**
 * Auth middleware for Next.js
 * Protects routes and redirects unauthenticated users
 */

import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  // Check for auth cookie (we use a simple auth cookie since we're using localStorage for storage)
  const authCookie = request.cookies.get('auth_token')?.value;
  
  const isAuthPage =
    request.nextUrl.pathname.startsWith('/auth/login') ||
    request.nextUrl.pathname.startsWith('/auth/signup');

  // If user has auth token and tries to access auth pages, redirect to dashboard
  if (authCookie && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If user is not authenticated and tries to access protected routes, redirect to login
  if (!authCookie && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${request.nextUrl.pathname}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/auth/:path*', '/admin/:path*'],
};
