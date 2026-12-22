import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { SITE } from '@/lib/site';
import './globals.css';
import './carbonless.css';

const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — typed, linted prompt templates`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: '/' },
  applicationName: SITE.name,
  authors: [{ name: SITE.author, url: SITE.authorUrl }],
  openGraph: { type: 'website', siteName: SITE.name, url: '/', title: SITE.name, description: SITE.description },
  twitter: { card: 'summary_large_image', title: SITE.name, description: SITE.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#D3E4F1' },
    { media: '(prefers-color-scheme: dark)', color: '#0E1A28' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jetbrains.variable} suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/spine/spine.css" />
        {/* The spine registers pageswap and pagereveal before hydration. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/spine/spine.js" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme.js" />
      </head>
      <body className="flex min-h-dvh flex-col font-sans" data-ba-world="promptpal">
        <ThemeProvider>
          <a className="ba-skip" href="#main">
            Skip to content
          </a>
          <nav className="ba-bar" aria-label="Brett Adams">
            <a className="ba-home" href="https://brettadams.ca/#promptpal">
              <span aria-hidden="true">←</span> Brett Adams
            </a>
            <span className="ba-here">{SITE.name}</span>
            <div className="ba-links">
              <a href={SITE.repo}>Source</a>
            </div>
            <details className="ba-more">
              <summary>Links</summary>
              <div>
                <a href={SITE.repo}>Source</a>
              </div>
            </details>
          </nav>
          <Header />
          <main id="main" className="flex-1" tabIndex={-1}>
            {children}
          </main>
          <footer className="ba-next carbonless-page" data-offer-slot="promptpal">
            <a href="https://brettadams.ca/#neuronet-arena">Next project · neuronet-arena</a>
            <a href="https://brettadams.ca/#contact">Contact Brett Adams</a>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
