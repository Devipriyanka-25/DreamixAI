/**
 * Logout endpoint
 * Clears the auth session cookie
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    console.log('[Auth] Processing logout');
    
    // Clear all auth cookies
    const response = NextResponse.json(
      {
        message: 'Logout successful',
      },
      { status: 200 }
    );

    response.cookies.delete('auth_session');
    response.cookies.delete('auth_token');
    console.log('[Auth] Session cleared');

    return response;
  } catch (error: any) {
    console.error('[Auth] Logout error:', error);
    return NextResponse.json(
      { error: { message: 'Logout failed' } },
      { status: 500 }
    );
  }
}
