import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { aiEngine } from '@/services/ai-engine/AIEngine';
import { calculateImageEditingCreditsRequired } from '@/lib/imageEditingCreditsCalculator';
import type { ImageEditingTool } from '@/lib/imageEditingCreditsCalculator';

/**
 * Apply image editing tool
 * POST /api/images/edit/apply
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Parse form data
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;
    const tool = formData.get('tool') as string;
    const optionsStr = formData.get('options') as string;
    const options = optionsStr ? JSON.parse(optionsStr) : {};

    if (!imageFile || !tool) {
      return NextResponse.json(
        { error: 'Missing required fields: image and tool' },
        { status: 400 }
      );
    }

    // Validate tool
    const validTools: ImageEditingTool[] = [
      'bg-remove',
      'upscale',
      'face-enhance',
      'obj-remove',
      'bg-replace',
      'color-correct',
      'style-transfer',
      'face-swap',
    ];

    if (!validTools.includes(tool as ImageEditingTool)) {
      return NextResponse.json({ error: 'Invalid tool' }, { status: 400 });
    }

    // Validate file size
    if (imageFile.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image size must be less than 50MB' },
        { status: 400 }
      );
    }

    // Get image dimensions (basic validation)
    const buffer = await imageFile.arrayBuffer();
    
    // For demo: estimate based on actual image analysis
    // In production, you'd read EXIF data or use image processing library
    let width = 1024;
    let height = 1024;
    let megapixels = 1;

    // Calculate required credits
    const creditParams = {
      tool: tool as ImageEditingTool,
      megapixels,
      scale: options.scale as '4x' | '8x' | undefined,
      quality: options.quality as 'standard' | 'high' | undefined,
    };

    const { totalCredits: requiredCredits } = calculateImageEditingCreditsRequired(creditParams);

    // Check user credits
    if (user.credits! < requiredCredits) {
      return NextResponse.json(
        {
          error: 'Insufficient credits',
          required: requiredCredits,
          available: user.credits,
        },
        { status: 402 }
      );
    }

    // Create job in database
    const job = await prisma.generationJob.create({
      data: {
        userId: user.id,
        type: 'image-editing',
        tool,
        status: 'processing',
        input: {
          tool,
          options,
        } as Prisma.JsonValue,
        creditsUsed: requiredCredits,
      },
    });

    // Deduct credits
    await prisma.user.update({
      where: { id: user.id },
      data: {
        credits: user.credits! - requiredCredits,
      },
    });

    // Submit to queue for async processing
    try {
      // Map tool to AIEngine command
      const toolMap: Record<string, string> = {
        'bg-remove': 'img-edit-bg-remove',
        'upscale': 'img-edit-upscale',
        'face-enhance': 'img-edit-face-enhance',
        'obj-remove': 'img-edit-obj-remove',
        'bg-replace': 'img-edit-bg-replace',
        'color-correct': 'img-edit-color-correct',
        'style-transfer': 'img-edit-style-transfer',
        'face-swap': 'img-edit-face-swap',
      };

      // Submit to async queue
      const jobId = await aiEngine.executeAsync('image-editing', {
        toolId: toolMap[tool],
        imageBuffer: buffer,
        imageFileName: imageFile.name,
        options,
      });

      // Update job with queue ID
      await prisma.generationJob.update({
        where: { id: job.id },
        data: {
          externalJobId: jobId,
        },
      });

      return NextResponse.json(
        {
          success: true,
          jobId: job.id,
          externalJobId: jobId,
          creditsDeducted: requiredCredits,
          message: 'Image processing started',
        },
        { status: 202 }
      );
    } catch (error) {
      // If queue submission fails, restore credits
      await prisma.user.update({
        where: { id: user.id },
        data: {
          credits: user.credits,
        },
      });

      // Update job status
      await prisma.generationJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Processing error',
        },
      });

      return NextResponse.json(
        { error: 'Failed to start processing' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Image editing apply error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Get job status
 * GET /api/images/edit/apply?jobId=xxx
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobId = request.nextUrl.searchParams.get('jobId');
    if (!jobId) {
      return NextResponse.json({ error: 'Missing jobId' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const job = await prisma.generationJob.findUnique({
      where: { id: jobId },
    });

    if (!job || job.userId !== user.id) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Check with AIEngine if processing
    if (job.status === 'processing' && job.externalJobId) {
      try {
        const status = await aiEngine.getJobStatus(job.externalJobId);
        if (status.completed) {
          // Update job with result
          await prisma.generationJob.update({
            where: { id: job.id },
            data: {
              status: 'completed',
              output: {
                imageUrl: status.result?.imageUrl,
                format: status.result?.format,
              } as Prisma.JsonValue,
            },
          });
          job.status = 'completed';
          job.output = {
            imageUrl: status.result?.imageUrl,
            format: status.result?.format,
          } as Prisma.JsonValue;
        }
      } catch (error) {
        console.error('Error checking external job status:', error);
      }
    }

    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      progress: job.status === 'processing' ? 50 : job.status === 'completed' ? 100 : 0,
      creditsUsed: job.creditsUsed,
      output: job.output,
      error: job.error,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    });
  } catch (error) {
    console.error('Job status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
