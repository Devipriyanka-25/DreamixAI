/**
 * Development Signup API Route
 * This is a mock endpoint for testing the signup flow without a backend
 * In production, this should call the actual backend API
 */

import { NextRequest, NextResponse } from 'next/server';
import { addUser, userExists } from '../store-file';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, confirmPassword } = body;

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: { message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    // Normalize inputs
    const trimmedPassword = password.trim();
    const trimmedConfirmPassword = confirmPassword.trim();

    if (trimmedPassword !== trimmedConfirmPassword) {
      return NextResponse.json(
        { error: { message: 'Passwords do not match' } },
        { status: 400 }
      );
    }

    if (trimmedPassword.length < 8) {
      return NextResponse.json(
        { error: { message: 'Password must be at least 8 characters' } },
        { status: 400 }
      );
    }

    // Check if user already exists
    if (userExists(email)) {
      return NextResponse.json(
        { error: { message: 'Email already registered' } },
        { status: 409 }
      );
    }

    // Create new user using shared store
    console.log(`[Auth] Processing signup for: ${email}`);
    const user = addUser({
      name,
      email,
      password: trimmedPassword,
    });

    // Don't return password
    const { password: _, ...userWithoutPassword } = user;

    console.log(`[Auth] Signup successful for: ${email}`);
    return NextResponse.json(
      {
        data: userWithoutPassword,
        message: 'Account created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Auth] Signup error:', error);
    return NextResponse.json(
      { error: { message: 'Signup failed' } },
      { status: 500 }
    );
  }
}
