import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get session (authentication required)
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Please sign in to view your image history',
      });
    }

    const userId = session.user.id;

    // Get query parameters
    const { limit = '20', offset = '0', status = '', sortBy = 'recent' } = req.query;

    const limitNum = Math.min(parseInt(limit as string) || 20, 100);
    const offsetNum = parseInt(offset as string) || 0;

    // Build filter
    const filter: any = {
      userId,
    };

    // Status filter
    if (status && status !== '' && status !== 'all') {
      filter.status = status as string;
    }

    // Fetch images
    const images = await prisma.generation.findMany({
      where: filter,
      select: {
        id: true,
        prompt: true,
        imageUrl: true,
        provider: true,
        createdAt: true,
        status: true,
        stylePreset: true,
        aspectRatio: true,
        creditsCost: true,
        errorMessage: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limitNum,
      skip: offsetNum,
    });

    // Get total count for pagination
    const total = await prisma.generation.count({
      where: filter,
    });

    // Get statistics
    const stats = await prisma.generation.aggregate({
      where: { userId },
      _count: true,
      _sum: {
        creditsCost: true,
      },
    });

    return res.status(200).json({
      images: images.map((img) => ({
        id: img.id,
        title: img.prompt.substring(0, 50),
        prompt: img.prompt,
        imageUrl: img.imageUrl,
        provider: img.provider || 'unknown',
        model: img.provider,
        quality: img.stylePreset,
        resolution: img.aspectRatio,
        status: img.status,
        creditsCost: img.creditsCost,
        errorMessage: img.errorMessage,
        createdAt: img.createdAt.toISOString(),
      })),
      pagination: {
        limit: limitNum,
        offset: offsetNum,
        total,
        hasMore: offsetNum + limitNum < total,
      },
      statistics: {
        totalGenerated: stats._count,
        totalCreditUsed: stats._sum.creditsCost || 0,
      },
    });
  } catch (error: any) {
    console.error('[API] /api/images/history error:', error);

    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch image history',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}
