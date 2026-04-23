import { Metadata } from 'next';

// Base metadata that applies to all pages
export const baseMetadata: Metadata = {
  title: 'AIVidStudio - Create Stunning Videos, Images & Stories with AI',
  description: 'Transform text into cinematic videos, beautiful images, natural voices, and personalized storybooks. Powered by 28+ AI models in one gorgeous platform.',
  keywords: 'AI video generator, AI image generator, voice generation, storybook creator, AI content creation',
  applicationName: 'AIVidStudio',
  referrer: 'origin-when-cross-origin',
  colorScheme: 'light dark',
  creator: 'AIVidStudio Team',
  publisher: 'AIVidStudio',
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

// Metadata generators for different page types
export function generatePageMetadata(
  title: string,
  description: string,
  path?: string,
  image?: string
): Metadata {
  const url = path ? `https://aividstudio.com${path}` : 'https://aividstudio.com';
  const ogImage = image || 'https://aividstudio.com/og-image.png';

  return {
    ...baseMetadata,
    title: `${title} | AIVidStudio`,
    description,
    canonical: url,
    openGraph: {
      title: `${title} | AIVidStudio`,
      description,
      type: 'website',
      url,
      siteName: 'AIVidStudio',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/png',
        },
      ],
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | AIVidStudio`,
      description,
      images: [ogImage],
      creator: '@AIVidStudio',
      site: '@AIVidStudio',
    },
  };
}

// Page-specific metadata exports
export const homepageMetadata = generatePageMetadata(
  'AI Video, Image & Voice Generator',
  'Create stunning videos, images, voices, and storybooks with AI. No skills needed. Start free today.',
  '/'
);

export const pricingMetadata = generatePageMetadata(
  'Pricing & Plans',
  'Flexible pricing for creators, studios, and enterprises. Start free with 100 credits. No credit card required.',
  '/pricing'
);

export const dashboardMetadata = generatePageMetadata(
  'Dashboard',
  'Your creative workspace. Generate videos, images, voices, and storybooks all in one place.',
  '/dashboard'
);

export const videoGenerationMetadata = generatePageMetadata(
  'AI Video Generator',
  'Create professional videos with 6 AI models. From 30 seconds to 3 minutes. All quality levels supported.',
  '/dashboard/generate-video'
);

export const imageGenerationMetadata = generatePageMetadata(
  'AI Image Generator',
  'Generate stunning images with 6 models. Then edit with 8 professional tools. 2K to 8K resolution.',
  '/dashboard/generate-image'
);

export const voiceGenerationMetadata = generatePageMetadata(
  'Voice Generation & Cloning',
  'Create natural voices with 4 AI models. Or clone your own voice. Perfect for narration and voiceovers.',
  '/dashboard/generate-voice'
);

export const storybookMetadata = generatePageMetadata(
  'Storybook Creator',
  'Create personalized storybooks with AI. 6 themes. Custom photos. PDF exports. Perfect for children.',
  '/dashboard/storybooks'
);

// Structured data for SEO
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'AIVidStudio',
  url: 'https://aividstudio.com',
  logo: 'https://aividstudio.com/logo.png',
  description: 'AI-powered creative platform for video, image, voice, and storybook generation',
  sameAs: [
    'https://twitter.com/AIVidStudio',
    'https://facebook.com/AIVidStudio',
    'https://instagram.com/aividstudio',
    'https://linkedin.com/company/aividstudio',
  ],
  foundingDate: '2024',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'Customer Support',
    url: 'https://aividstudio.com/support',
    email: 'support@aividstudio.com',
  },
};

export const softwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'AIVidStudio',
  applicationCategory: 'Multimedia',
  description: 'AI-powered tool for creating videos, images, voices, and storybooks',
  url: 'https://aividstudio.com',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    name: 'Free Trial',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    ratingCount: '5000',
  },
};

export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is AIVidStudio?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'AIVidStudio is an all-in-one AI-powered creative platform that lets you generate videos, images, voices, and storybooks from text prompts.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need any special skills?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Our platform is designed for everyone. Just describe what you want to create, and our AI handles the technical work.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is there a free trial?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. All new users get 100 free credits to try the platform. No credit card required.',
      },
    },
  ],
};
