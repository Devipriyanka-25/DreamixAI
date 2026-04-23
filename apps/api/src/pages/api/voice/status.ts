import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';

/**
 * GET /api/voice/status?jobId=xxx
 * Poll voice generation job status
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobId = request.nextUrl.searchParams.get('jobId');
    if (!jobId) {
      return NextResponse.json({ error: 'Missing jobId parameter' }, { status: 400 });
    }

    // TODO: Fetch job from database
    // TODO: Check with AIEngine for external job status
    // TODO: Update database if status changed
    // TODO: Return current job state

    // Mock implementation for now
    const progress = Math.min(100, Math.random() * 100);
    const isComplete = progress === 100;

    return NextResponse.json({
      jobId,
      status: isComplete ? 'completed' : 'processing',
      progress: Math.round(progress),
      output: isComplete
        ? {
            audioUrl: 'https://example.com/audio.mp3',
            duration: 45,
            format: 'mp3',
          }
        : null,
      error: null,
      creditsUsed: isComplete ? 3 : 0,
    });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    );
  }
}
