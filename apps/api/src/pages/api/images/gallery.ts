import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get session (authentication optional - can view public gallery)
    const session = await getServerSession(req, res, authOptions);

    // Get query parameters
    const { limit = '50', offset = '0', provider = '', status = 'completed' } = req.query;

    const limitNum = Math.min(parseInt(limit as string) || 50, 100);
    const offsetNum = parseInt(offset as string) || 0;

    // Build filter
    const filter: any = {
      status: status || 'completed',
      imageUrl: {
        not: null,
      },
    };

    // If user is authenticated, optionally filter to their own images
    if (session?.user?.id) {
      const userFilter = req.query.mine === 'true';
      if (userFilter) {
        filter.userId = session.user.id;
      }
    }

    // Provider filter
    if (provider && provider !== '' && provider !== 'all') {
      filter.provider = provider as string;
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
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        aspectRatio: true,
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

    // Get available providers
    const providers = await prisma.generation.findMany({
      where: {
        status: 'completed',
        imageUrl: {
          not: null,
        },
      },
      select: {
        provider: true,
      },
      distinct: ['provider'],
    });

    return res.status(200).json({
      images: images.map((img) => ({
        id: img.id,
        title: img.prompt.substring(0, 50), // Use first 50 chars as title
        prompt: img.prompt,
        imageUrl: img.imageUrl,
        provider: img.provider || 'unknown',
        createdAt: img.createdAt.toISOString(),
        resolution: img.aspectRatio,
        creator: img.user?.name || 'Anonymous',
      })),
      pagination: {
        limit: limitNum,
        offset: offsetNum,
        total,
        hasMore: offsetNum + limitNum < total,
      },
      providers: providers.map((p) => p.provider).filter(Boolean),
    });
  } catch (error: any) {
    console.error('[API] /api/images/gallery error:', error);

    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to fetch images',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}
