import { SITE } from '@/lib/site';

const PERSON = { '@id': 'https://brettadams.ca/#person' };

type Page = { path: string; name: string; description: string };

function schema(page: Page, app: boolean) {
  const canonical = `${SITE.url}${page.path}`;
  const common = { '@context': 'https://schema.org', url: canonical, description: page.description };
  return app
    ? {
        ...common,
        '@type': 'WebApplication',
        '@id': `${canonical}#app`,
        name: page.name,
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript for interaction',
        isAccessibleForFree: true,
        image: `${SITE.url}/opengraph-image`,
        author: PERSON,
      }
    : { ...common, '@type': 'WebPage', '@id': `${canonical}#page`, name: page.name };
}

/** Static, user-input-free structured data; `<` is escaped so the payload can't close the script tag. */
export function JsonLd({ page, app = false }: { page: Page; app?: boolean }) {
  const json = JSON.stringify(schema(page, app)).replace(/</g, '\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
