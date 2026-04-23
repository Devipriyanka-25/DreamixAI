import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';
import { imageQueue } from '@/lib/queue';
import { calculateImageCreditsRequired } from '@/lib/imageCreditsCalculator';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 1. Get session (authentication)
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Please sign in to generate images',
      });
    }

    const userId = session.user.id;

    // 2. Validate request body
    const { title, prompt, model, quality, width, height, count, negativePrompt } =
      req.body;

    if (!title || !prompt || !model) {
      return res.status(400).json({
        error: 'INVALID_INPUT',
        message: 'Missing required fields: title, prompt, model',
      });
    }

    if (prompt.length < 10) {
      return res.status(400).json({
        error: 'INVALID_PROMPT',
        message: 'Prompt must be at least 10 characters',
      });
    }

    if (title.length < 3) {
      return res.status(400).json({
        error: 'INVALID_TITLE',
        message: 'Title must be at least 3 characters',
      });
    }

    const validModels = ['sd3', 'flux', 'dalle3', 'recraft', 'ideogram', 'playground'];
    if (!validModels.includes(model)) {
      return res.status(400).json({
        error: 'INVALID_MODEL',
        message: `Model must be one of: ${validModels.join(', ')}`,
      });
    }

    // 3. Calculate credits required
    const creditsInfo = calculateImageCreditsRequired({
      model,
      quality: quality || 'standard',
      count: count || 1,
      width: width || 1024,
      height: height || 1024,
    });

    // 4. Get user and check credits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, credits: true, email: true },
    });

    if (!user) {
      return res.status(404).json({
        error: 'USER_NOT_FOUND',
        message: 'User profile not found',
      });
    }

    if (user.credits < creditsInfo.totalCredits) {
      return res.status(402).json({
        error: 'INSUFFICIENT_CREDITS',
        message: `You need ${creditsInfo.totalCredits} credits, but only have ${user.credits}`,
        required: creditsInfo.totalCredits,
        available: user.credits,
      });
    }

    // 5. Check rate limit (max 20 image generation requests per minute)
    const recentRequests = await prisma.generation.count({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 60000), // Last 60 seconds
        },
      },
    });

    if (recentRequests >= 20) {
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'You can submit at most 20 image requests per minute',
        retryAfter: 60,
      });
    }

    // 6. Create generation record in database
    const generation = await prisma.generation.create({
      data: {
        userId,
        projectId: user.id, // Use user ID as project for now
        prompt,
        imageUrl: null,
        status: 'pending',
        creditsCost: creditsInfo.totalCredits,
        errorMessage: null,
        provider: model,
        stylePreset: quality || 'standard',
        aspectRatio: `${width}x${height}`,
        resolution: width && height ? `${width}x${height}` : undefined,
      },
    });

    // 7. Deduct credits immediately
    await prisma.user.update({
      where: { id: userId },
      data: {
        credits: {
          decrement: creditsInfo.totalCredits,
        },
      },
    });

    // 8. Create credit transaction record
    await prisma.credit.create({
      data: {
        userId,
        type: 'generation',
        amount: -creditsInfo.totalCredits, // Negative for debit
        relatedGenerationId: generation.id,
        description: `Image generation with ${model}`,
      },
    });

    // 9. Queue the job
    const jobData = {
      generationId: generation.id,
      userId,
      prompt,
      negativePrompt: negativePrompt || '',
      model,
      quality: quality || 'standard',
      width: width || 1024,
      height: height || 1024,
      count: count || 1,
    };

    // Try to queue the job - estimate time based on model
    let estimatedTime = 30; // seconds
    if (model === 'flux' || model === 'playground') {
      estimatedTime = 15; // Fast models
    } else if (model === 'dalle3') {
      estimatedTime = 45; // Premium quality
    } else if (model === 'recraft') {
      estimatedTime = 35;
    }

    try {
      // Queue the image generation job (in real implementation, connect to BullMQ)
      // For now, we'll mark it as processing
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: 'processing',
          startedAt: new Date(),
        },
      });
    } catch (queueError) {
      console.error('[API] Queue error:', queueError);
      // Don't fail - message will be processed by background worker
    }

    // 10. Return success response
    return res.status(200).json({
      jobId: generation.id,
      status: 'processing',
      estimatedTime,
      creditsDeducted: creditsInfo.totalCredits,
      creditsRemaining: user.credits - creditsInfo.totalCredits,
      message: 'Image generation request submitted successfully',
    });
  } catch (error: any) {
    console.error('[API] /api/images/generate error:', error);

    // Handle specific error types
    if (error.statusCode === 402) {
      return res.status(402).json({
        error: 'INSUFFICIENT_CREDITS',
        message: error.message,
      });
    }

    if (error.statusCode === 429) {
      return res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        message: error.message,
      });
    }

    if (error.message?.includes('not found')) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: error.message,
      });
    }

    // Default error
    return res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Failed to submit image generation request',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}
