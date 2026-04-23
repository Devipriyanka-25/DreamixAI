'use client';

/**
 * Root layout component
 * Sets up global styles, providers, and app wrapper
 */

import '@/styles/globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <title>AIVidStudio - AI Video Generation Platform</title>
        <meta name="description" content="Generate professional videos with AI" />
      </head>
      <body className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50">
        {children}
      </body>
    </html>
  );
}
