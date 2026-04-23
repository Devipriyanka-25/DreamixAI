import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';

interface StorybookProject {
  id: string;
  title: string;
  theme: string;
  childAge: number;
  pages: number;
  createdAt: string;
  status: 'draft' | 'completed' | 'published';
  previewUrl?: string;
  pdfUrl?: string;
}

/**
 * GET /api/storybook/projects
 * Fetch user's storybook projects
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // TODO: Fetch storybook projects from database
    // TODO: For now, return mock data
    // In production: Query kidzstorymagic API or shared database

    const mockProjects: StorybookProject[] = [
      {
        id: 'sb-001',
        title: 'The Adventure of Luna',
        theme: 'fantasy',
        childAge: 4,
        pages: 8,
        createdAt: new Date().toISOString(),
        status: 'completed',
        previewUrl: 'https://kidzstorymagic.com/preview/sb-001',
        pdfUrl: 'https://kidzstorymagic.com/export/sb-001.pdf',
      },
    ];

    return NextResponse.json({
      success: true,
      projects: mockProjects,
      count: mockProjects.length,
    });
  } catch (error) {
    console.error('Fetch storybook projects error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch storybook projects' },
      { status: 500 }
    );
  }
}
