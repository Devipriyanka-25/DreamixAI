/**
 * Auth Login API Route
 */

import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '../../../validators/auth.schema';
import { handleApiError } from '../../../utils/errors';
import { AuthService } from '../../../services/auth.service';
import prisma from '../../../lib/prisma';

const authService = new AuthService(prisma);

/**
 * POST /api/auth/login
 * Login user and return user data (NextAuth handles session)
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);

    const user = await authService.login(validatedData);

    return NextResponse.json(
      {
        data: user,
        message: 'Login successful',
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
