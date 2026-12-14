import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { SiteNav } from '@/components/layout/SiteNav';
import { Footer } from '@/components/layout/Footer';
import { ClientChrome } from '@/components/layout/ClientChrome';
import { ViewTransition } from '@/components/motion/ViewTransition';
import { siteConfig } from '@/lib/site';
import { JsonLd } from '@/components/layout/JsonLd';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  keywords: [
    'Full-Stack Engineer',
    'AI Infrastructure',
    'Developer Tools',
    'TypeScript',
    'Node.js',
    'React',
    'Model Context Protocol',
    'AI agents',
    'Open source',
    'Fossel',
    'Bangalore',
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    creator: '@Vignesh7123',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
    { media: '(prefers-color-scheme: light)', color: '#f5f5f0' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="grain min-h-screen bg-bg text-fg antialiased">
        <JsonLd />
        {/* Flags JS so scroll-reveal content can start hidden (see globals.css). */}
        <Script id="js-flag" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>
        <Providers>
          <a
            href="#main"
            className="sr-only z-[100] rounded-full bg-accent px-4 py-2 font-mono text-sm text-accent-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <SiteNav />
          <ViewTransition default="page">
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
          </ViewTransition>
          <Footer />
          <ClientChrome />
        </Providers>
      </body>
    </html>
  );
}
