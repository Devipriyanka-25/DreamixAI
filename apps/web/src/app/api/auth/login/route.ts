/**
 * Development Login API Route
 * Authenticates user against the file-based store
 */

import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, getUserWithoutPassword } from '../store-file';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    console.log(`[Login] ========== LOGIN ATTEMPT ==========`);
    console.log(`[Login] Received email: "${email}"`);
    console.log(`[Login] Received password: "${password}"`);

    // Validation
    if (!email || !password) {
      console.log('[Login] ❌ Missing email or password');
      return NextResponse.json(
        { error: { message: 'Missing email or password' } },
        { status: 400 }
      );
    }

    // Find user
    console.log(`[Login] Looking up user in store...`);
    const user = findUserByEmail(email);
    
    if (!user) {
      console.log(`[Login] ❌ User not found: ${email}`);
      return NextResponse.json(
        { error: { message: 'Invalid email or password' } },
        { status: 401 }
      );
    }

    console.log(`[Login] ✓ User found: ${user.email}`);
    console.log(`[Login] Store password: "${user.password}"`);
    console.log(`[Login] Sent password: "${password}"`);
    console.log(`[Login] Sent password (trimmed): "${password.trim()}"`);

    // Verify password (plain comparison in dev, should use bcrypt in production)
    const trimmedPassword = password.trim();
    const passwordMatch = user.password === trimmedPassword;
    
    console.log(`[Login] Password match result: ${passwordMatch}`);
    console.log(`[Login] Store pwd length: ${user.password.length}, Sent pwd length: ${trimmedPassword.length}`);
    
    if (!passwordMatch) {
      console.log(`[Login] ❌ Password mismatch`);
      return NextResponse.json(
        { error: { message: 'Invalid email or password' } },
        { status: 401 }
      );
    }

    console.log(`[Login] ✓ Password verified!`);

    // Return user without password
    const userWithoutPassword = getUserWithoutPassword(email);

    // In production, create a session/JWT token here
    const response = NextResponse.json(
      {
        data: userWithoutPassword,
        message: 'Login successful',
      },
      { status: 200 }
    );

    // Set a simple cookie for session (in dev mode)
    const cookieValue = JSON.stringify(userWithoutPassword);
    response.cookies.set({
      name: 'auth_session',
      value: cookieValue,
      httpOnly: false, // temporarily false for debugging
      secure: false, // false for localhost dev
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    // Also set auth_token cookie for middleware to check
    response.cookies.set({
      name: 'auth_token',
      value: 'authenticated',
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    console.log(`[Auth] Login successful: ${email}`);
    console.log(`[Auth] Cookies set: auth_session and auth_token`);
    return response;
  } catch (error: any) {
    console.error('[Auth] Login error:', error);
    return NextResponse.json(
      { error: { message: 'Login failed' } },
      { status: 500 }
    );
  }
}
