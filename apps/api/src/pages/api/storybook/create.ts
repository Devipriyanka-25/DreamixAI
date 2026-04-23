import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';

/**
 * POST /api/storybook/create
 * Initialize storybook project and redirect to kidzstorymagic
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, theme, childAge } = body;

    // Validate input
    if (!title || !theme || !childAge) {
      return NextResponse.json(
        { error: 'Missing required fields: title, theme, childAge' },
        { status: 400 }
      );
    }

    // TODO: Save storybook project to database
    // TODO: Link to user account
    // TODO: Create tracking record

    // Generate storybook creation token (for auth handoff)
    const storybookToken = Buffer.from(
      JSON.stringify({
        userEmail: session.user.email,
        userName: session.user.name || 'User',
        projectTitle: title,
        theme,
        childAge,
        timestamp: Date.now(),
        source: 'ai-video-editing',
      })
    ).toString('base64');

    // kidzstorymagic URL (update to your actual domain)
    const kidzstorymagicUrl = process.env.KIDZSTORYMAGIC_URL || 'https://kidzstorymagic.com';
    const launchUrl = `${kidzstorymagicUrl}/import?token=${storybookToken}`;

    return NextResponse.json(
      {
        success: true,
        projectId: `storybook-${Date.now()}`,
        launchUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Storybook creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create storybook project' },
      { status: 500 }
    );
  }
}
