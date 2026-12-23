import type { Metadata } from 'next';

const IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'PromptPal’s three sheets showing template fields, compiled output, and a Claude API request',
};

/** Canonical, Open Graph and Twitter fields for one route; the canonical is always the clean path. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: 'PromptPal', url: path, title, description, images: [IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [IMAGE] },
  };
}
