/**
 * User profile routes
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { updateProfileSchema } from '../../../validators/auth.schema';
import { handleApiError, AuthenticationError } from '../../../utils/errors';
import { AuthService } from '../../../services/auth.service';
import prisma from '../../../lib/prisma';
import { authOptions } from './auth/[...nextauth]';

const authService = new AuthService(prisma);

/**
 * GET /api/users/profile
 * Get current user profile
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new AuthenticationError('Not authenticated');
    }

    const user = await authService.getUserById(session.user.id);

    return NextResponse.json(
      {
        data: user,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PATCH /api/users/profile
 * Update user profile
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new AuthenticationError('Not authenticated');
    }

    const body = await req.json();
    const validatedData = updateProfileSchema.parse(body);

    const user = await authService.updateProfile(session.user.id, validatedData);

    return NextResponse.json(
      {
        data: user,
        message: 'Profile updated successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
