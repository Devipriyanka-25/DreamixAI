/**
 * Storybook Integration Configuration
 * 
 * This file configures the integration between AI Video Editing SaaS
 * and the kidzstorymagic platform.
 */

export const storybookIntegrationConfig = {
  // kidzstorymagic platform URL
  kidzstorymagicUrl: process.env.KIDZSTORYMAGIC_URL || 'https://kidzstorymagic.com',

  // API endpoints for storybook operations
  endpoints: {
    create: '/api/storybook/create',
    projects: '/api/storybook/projects',
    sync: '/api/storybook/sync',
    import: '/api/storybook/import',
  },

  // Storybook creation wizard configuration
  wizard: {
    steps: [
      { step: 1, name: 'Child Details', fields: ['name', 'age', 'interests'] },
      { step: 2, name: 'Choose Theme', fields: ['theme'] },
      { step: 3, name: 'Story Details', fields: ['pages', 'storyLength'] },
      { step: 4, name: 'Photo Upload', fields: ['photo'] },
      { step: 5, name: 'Watermark', fields: ['watermark', 'watermarkPosition'] },
      { step: 6, name: 'Review & Export', fields: ['format', 'exportOptions'] },
    ],
    totalSteps: 6,
  },

  // Supported themes
  themes: [
    { id: 'adventure', label: '🏙️ Adventure', color: '#FF6B6B' },
    { id: 'fantasy', label: '✨ Fantasy', color: '#4ECDC4' },
    { id: 'animals', label: '🐻 Animals', color: '#FFE66D' },
    { id: 'space', label: '🚀 Space', color: '#95E1D3' },
    { id: 'fairy-tale', label: '👑 Fairy Tale', color: '#E8A9F4' },
    { id: 'school', label: '🎓 School', color: '#6C9EFF' },
  ],

  // Supported age groups
  ageGroups: [
    { age: 2, complexity: 'very-simple', pageCount: 4 },
    { age: 3, complexity: 'simple', pageCount: 6 },
    { age: 4, complexity: 'simple', pageCount: 8 },
    { age: 5, complexity: 'moderate', pageCount: 10 },
    { age: 6, complexity: 'moderate', pageCount: 12 },
    { age: 7, complexity: 'advanced', pageCount: 14 },
    { age: 8, complexity: 'advanced', pageCount: 16 },
    { age: 9, complexity: 'complex', pageCount: 18 },
    { age: 10, complexity: 'complex', pageCount: 20 },
  ],

  // Export formats
  exportFormats: [
    { format: 'pdf', label: 'PDF (Print)', icon: '📄' },
    { format: 'epub', label: 'EPUB (E-reader)', icon: '📱' },
    { format: 'html', label: 'HTML (Digital)', icon: '🌐' },
  ],

  // Photo processing
  photoProcessing: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    supportedFormats: ['jpeg', 'png', 'webp'],
    autoFaceBlur: true,
    blurIntensity: 0.8, // 0-1
  },

  // Watermark configuration
  watermark: {
    enabled: true,
    defaultText: 'Created with kidzstorymagic',
    positions: ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center'],
    opacity: 0.3,
    fontSize: 12,
  },

  // Credit costs
  credits: {
    createProject: 5, // Base credit cost to create a storybook
    perPage: 1, // Additional credits per page
    photoProcessing: 2, // For face blur + optimization
    pdfExport: 1, // For PDF generation
  },
};

// Helper function to get kidzstorymagic auth token
export function generateStorybookAuthToken(userData: {
  userEmail: string;
  userName: string;
  userId: string;
  projectTitle?: string;
  theme?: string;
  childAge?: number;
}): string {
  const payload = {
    ...userData,
    timestamp: Date.now(),
    source: 'ai-video-editing',
  };

  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

// Helper function to parse storybook response
export function parseStorybookResponse(response: {
  projectId: string;
  launchUrl: string;
}) {
  return {
    storybookProjectId: response.projectId,
    redirectUrl: response.launchUrl,
  };
}

// Export types for TypeScript support
export interface StorybookProject {
  id: string;
  userId: string;
  title: string;
  childName: string;
  childAge: number;
  theme: string;
  pages: number;
  photoUrl?: string;
  watermarkText?: string;
  status: 'draft' | 'completed' | 'published';
  createdAt: Date;
  updatedAt: Date;
  pdfUrl?: string;
  previewUrl?: string;
}

export interface StorybookWizardState {
  step: number;
  childDetails: {
    name: string;
    age: number;
    interests: string[];
  };
  theme: string;
  storyDetails: {
    pages: number;
    storyLength: 'short' | 'medium' | 'long';
  };
  photo: File | null;
  watermark: {
    enabled: boolean;
    text: string;
    position: string;
  };
  exportOptions: {
    format: string;
    includeWatermark: boolean;
  };
}
