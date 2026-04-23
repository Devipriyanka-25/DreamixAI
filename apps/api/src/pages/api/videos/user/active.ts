import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { videoQueue } from '@/lib/queue';
import { VideoGenerationService } from '@/services/videoGeneration.service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 1. Get session (authentication)
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Please sign in' });
    }

    const userId = session.user.id;

    // 2. Initialize service
    const service = new VideoGenerationService(prisma, videoQueue);

    // 3. Get active jobs
    const jobs = await service.getUserActiveJobs(userId);

    // 4. Return response
    return res.status(200).json({
      jobs,
      count: jobs.length,
    });
  } catch (error: any) {
    console.error('[API] /api/videos/user/active error:', error);

    if (error.message === 'User not found') {
      return res.status(404).json({
        error: 'USER_NOT_FOUND',
        message: 'User profile not found',
      });
    }

    // Default error
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to retrieve active jobs',
    });
  }
}
