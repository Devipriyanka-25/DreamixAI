/**
 * Get current user session
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './[...nextauth]';
import { AuthService } from '../../../services/auth.service';
import prisma from '../../../lib/prisma';
import { handleApiError } from '../../../utils/errors';

const authService = new AuthService(prisma);

/**
 * GET /api/auth/session
 * Returns current user session
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: 'Not authenticated',
          },
        },
        { status: 401 }
      );
    }

    const user = await authService.getUserById(session.user.id);

    return NextResponse.json(
      {
        data: {
          ...user,
          session,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
