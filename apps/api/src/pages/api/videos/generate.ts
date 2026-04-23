import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { videoQueue } from '@/lib/queue';
import { VideoGenerationService } from '@/services/videoGeneration.service';
import { generateVideoSchema } from '@/validators/videoGeneration.schema';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 1. Get session (authentication)
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Please sign in to generate videos' });
    }

    const userId = session.user.id;

    // 2. Validate request body
    const validation = generateVideoSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Invalid video generation parameters',
        issues: validation.error.issues,
      });
    }

    const params = validation.data;

    // 3. Initialize service
    const service = new VideoGenerationService(prisma, videoQueue);

    // 4. Check rate limit
    const withinRateLimit = await service.checkRateLimit(userId);
    if (!withinRateLimit) {
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'You can submit at most 5 video requests per minute',
        retryAfter: 60,
      });
    }

    // 5. Submit generation request
    const result = await service.submitGenerationRequest(userId, params);

    // 6. Return success response
    return res.status(200).json({
      jobId: result.jobId,
      status: result.status,
      estimatedTime: result.estimatedTime,
      creditsRequired: result.creditsRequired,
      message: 'Video generation request submitted successfully',
    });
  } catch (error: any) {
    console.error('[API] /api/videos/generate error:', error);

    // Handle specific error types
    if (error.statusCode === 402) {
      return res.status(402).json({
        error: 'INSUFFICIENT_CREDITS',
        message: `You need ${error.details?.required} credits, but only have ${error.details?.available}`,
        required: error.details?.required,
        available: error.details?.available,
      });
    }

    if (error.statusCode === 429) {
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: error.message,
      });
    }

    if (error.message === 'User not found') {
      return res.status(404).json({
        error: 'USER_NOT_FOUND',
        message: 'User profile not found',
      });
    }

    if (error.message.includes('queue')) {
      return res.status(503).json({
        error: 'SERVICE_UNAVAILABLE',
        message: 'Video generation service is temporarily unavailable',
      });
    }

    // Default error
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to submit video generation request',
    });
  }
}
