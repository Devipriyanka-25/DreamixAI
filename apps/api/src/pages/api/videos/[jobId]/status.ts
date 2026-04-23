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
    const jobId = req.query.jobId as string;

    // 2. Validate jobId parameter
    if (!jobId || typeof jobId !== 'string') {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Job ID is required',
      });
    }

    // 3. Initialize service
    const service = new VideoGenerationService(prisma, videoQueue);

    // 4. Get job status
    const jobStatus = await service.getJobStatus(userId, jobId);

    // 5. Return response
    return res.status(200).json(jobStatus);
  } catch (error: any) {
    console.error('[API] /api/videos/[jobId]/status error:', error);

    if (error.statusCode === 404) {
      return res.status(404).json({
        error: 'JOB_NOT_FOUND',
        message: 'Video generation job not found',
      });
    }

    if (error.statusCode === 403) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'You do not have permission to access this job',
      });
    }

    // Default error
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to retrieve job status',
    });
  }
}
