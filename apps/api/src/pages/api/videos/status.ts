import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prisma from '@/lib/prisma';
import { aiEngine } from '@/services/ai-engine/AIEngine';

/**
 * Get job status
 * GET /api/videos/status?jobId=xxx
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
    let progress = 50;
    let status = job.status;
    let output = job.output;
    let error = job.error;

    if (job.status === 'processing' && job.externalJobId) {
      try {
        const extStatus = await aiEngine.getJobStatus(job.externalJobId);
        progress = extStatus.progress || 50;

        if (extStatus.completed) {
          // Update job with result
          const updatedJob = await prisma.generationJob.update({
            where: { id: job.id },
            data: {
              status: 'completed',
              output: extStatus.result,
              completedAt: new Date(),
            },
          });
          status = 'completed';
          output = updatedJob.output;
          progress = 100;
        } else if (extStatus.failed) {
          // Mark as failed
          const updatedJob = await prisma.generationJob.update({
            where: { id: job.id },
            data: {
              status: 'failed',
              error: extStatus.error || 'Processing failed',
            },
          });
          status = 'failed';
          error = updatedJob.error;
          progress = 0;
        }
      } catch (err) {
        console.error('Error checking external job status:', err);
        progress = Math.min(progress + 10, 90);
      }
    }

    return NextResponse.json({
      jobId: job.id,
      status,
      progress: status === 'completed' ? 100 : status === 'failed' ? 0 : progress,
      output,
      error,
      creditsUsed: job.creditsUsed,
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
