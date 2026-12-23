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
    : {
        ...common,
        '@type': 'WebPage',
        '@id': `${canonical}#page`,
        name: page.name,
        isPartOf: { '@id': `${SITE.url}/#website` },
      };
}

const WEBSITE = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  url: `${SITE.url}/`,
  name: SITE.name,
  author: PERSON,
});

/** Serialises a node for an inline script; `<` is escaped so no value can close the tag. */
export function serializeJsonLd(node: unknown): string {
  return JSON.stringify(node).replace(/</g, '\\u003c');
}

/** Static, user-input-free structured data; `<` is escaped so the payload can't close the script tag. */
export function JsonLd({ page, app = false, site = false }: { page: Page; app?: boolean; site?: boolean }) {
  const nodes = site ? [WEBSITE(), schema(page, app)] : [schema(page, app)];
  return (
    <>
      {nodes.map((node) => (
        <script
          key={String(node['@type'])}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(node).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
