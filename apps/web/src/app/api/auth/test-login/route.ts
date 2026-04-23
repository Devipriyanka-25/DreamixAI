/**
 * Test endpoint for login - helps verify the API is working
 * Call this to test: GET /api/auth/test-login
 */

import { NextRequest, NextResponse } from 'next/server';
import { addUser, findUserByEmail } from '../store-file';

export async function GET(request: NextRequest) {
  try {
    // Create a test user if not already exists
    const testEmail = 'test@example.com';
    const testPassword = 'TestPassword123';
    
    // Check if test user exists
    let user = findUserByEmail(testEmail);
    if (!user) {
      console.log('[Test] Creating test user...');
      user = addUser({
        name: 'Test User',
        email: testEmail,
        password: testPassword,
      });
    }

    return NextResponse.json(
      {
        message: 'Test user created/verified',
        email: testEmail,
        password: testPassword,
        note: 'Use these credentials to test login',
        instructions: 'Go to /auth/login and sign in with these credentials',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[Test] Error:', error);
    return NextResponse.json(
      { error: { message: 'Test endpoint error' } },
      { status: 500 }
    );
  }
}
