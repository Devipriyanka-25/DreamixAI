import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import prisma from '@/lib/prisma';

/**
 * Download edited image
 * GET /api/images/edit/download?jobId=xxx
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

    if (job.status !== 'completed') {
      return NextResponse.json(
        {
          error: 'Image not ready',
          status: job.status,
          message:
            job.status === 'failed'
              ? job.error || 'Processing failed'
              : 'Still processing...',
        },
        { status: 400 }
      );
    }

    const output = job.output as any;
    if (!output?.imageUrl) {
      return NextResponse.json(
        { error: 'No image available' },
        { status: 404 }
      );
    }

    // Fetch image from external URL
    const imageResponse = await fetch(output.imageUrl);
    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch image' },
        { status: 500 }
      );
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const contentType = imageResponse.headers.get('content-type') || 'image/png';

    // Create filename with tool and timestamp
    const timestamp = Math.floor(job.completedAt?.getTime() || Date.now());
    const filename = `edited-${job.tool}-${timestamp}.${
      contentType.includes('jpeg') ? 'jpg' : 'png'
    }`;

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
