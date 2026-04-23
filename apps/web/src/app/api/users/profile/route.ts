/**
 * Get user profile endpoint
 * Returns logged-in user info from session cookie
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Try to get auth session from cookies
    const authSession = request.cookies.get('auth_session')?.value;
    console.log('[Profile] Request received');
    
    if (authSession) {
      console.log('[Profile] ✓ Found auth session cookie');
      try {
        const user = JSON.parse(authSession);
        return NextResponse.json(
          {
            data: user,
            message: 'Profile retrieved successfully',
          },
          { status: 200 }
        );
      } catch (parseError) {
        console.error('[Profile] Error parsing session:', parseError);
      }
    }

    console.log('[Profile] ❌ No auth session found - returning 401');
    return NextResponse.json(
      { error: { message: 'Not authenticated' } },
      { status: 401 }
    );
  } catch (error: any) {
    console.error('[Profile] Error:', error);
    return NextResponse.json(
      { error: { message: 'Failed to get profile' } },
      { status: 500 }
    );
  }
}
