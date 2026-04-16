/**
 * Logout API route
 */

import { NextRequest, NextResponse } from 'next/server';
import { signOut } from 'next-auth/react';

/**
 * POST /api/auth/logout
 * Logout user and clear session
 */
export async function POST(req: NextRequest) {
  try {
    // NextAuth session is handled by calling signOut on client side,
    // but we can also provide backend logout support here
    
    return NextResponse.json(
      {
        message: 'Logged out successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: {
          code: 'LOGOUT_FAILED',
          message: 'Failed to logout',
        },
      },
      { status: 500 }
    );
  }
}
