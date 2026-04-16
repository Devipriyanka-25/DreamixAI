/**
 * Get user credits
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { AuthenticationError, NotFoundError } from '../../../utils/errors';
import { AuthService } from '../../../services/auth.service';
import prisma from '../../../lib/prisma';
import { handleApiError } from '../../../utils/errors';

const authService = new AuthService(prisma);

/**
 * GET /api/users/credits
 * Get user's current credits and transaction history
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new AuthenticationError('Not authenticated');
    }

    const user = await authService.getUserById(session.user.id);

    const transactions = await prisma.credit.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(
      {
        data: {
          currentCredits: user.credits,
          transactions: transactions.map((t) => ({
            id: t.id,
            amount: t.amount,
            type: t.type,
            description: t.description,
            createdAt: t.createdAt,
          })),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
