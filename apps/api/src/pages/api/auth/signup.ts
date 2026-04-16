/**
 * Auth API Routes - Signup, Login, Logout, Profile
 */

import { NextRequest, NextResponse } from 'next/server';
import { signupSchema, loginSchema, updateProfileSchema } from '../../../validators/auth.schema';
import { handleApiError } from '../../../utils/errors';
import { AuthService } from '../../../services/auth.service';
import prisma from '../../../lib/prisma';

const authService = new AuthService(prisma);

/**
 * POST /api/auth/signup
 * Create new user account
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = signupSchema.parse(body);

    const user = await authService.signup(validatedData);

    return NextResponse.json(
      {
        data: user,
        message: 'Account created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
