import { expect, test } from '@playwright/test';

const ORIGIN = 'https://prompt-pal-gules.vercel.app';
const ROUTES = [
  { path: '/', canonical: `${ORIGIN}/`, robots: null, type: 'WebPage', extra: ['WebSite'] },
  { path: '/builder', canonical: `${ORIGIN}/builder`, robots: null, type: 'WebApplication' },
  {
    path: '/builder?template=professional-email',
    canonical: `${ORIGIN}/builder`,
    robots: null,
    type: 'WebApplication',
  },
  { path: '/templates', canonical: `${ORIGIN}/templates`, robots: null, type: 'WebPage' },
  { path: '/library', canonical: `${ORIGIN}/library`, robots: 'noindex, nofollow', type: null },
];

for (const { path, canonical, robots, type, extra = [] } of ROUTES) {
  test(`head tags for ${path}`, async ({ page }) => {
    await page.goto(path);
    const canon = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(canon?.replace(/\/$/, '')).toBe(canonical.replace(/\/$/, ''));
    const robotsTag = page.locator('meta[name=robots]');
    if (robots) await expect(robotsTag).toHaveAttribute('content', robots);
    else await expect(robotsTag).toHaveCount(0);
    for (const prop of ['og:title', 'og:description', 'og:image']) {
      await expect(page.locator(`meta[property="${prop}"]`)).toHaveCount(1);
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /^https:\/\/.*\/opengraph-image/,
    );
    const nodes = await page.locator('script[type="application/ld+json"]').allTextContents();
    const parsed = nodes.map((n) => JSON.parse(n));
    if (type === 'WebPage') expect(parsed.at(-1).isPartOf).toEqual({ '@id': `${ORIGIN}/#website` });
    expect(parsed.map((n) => n['@type'])).toEqual(type ? [...extra, type] : []);
  });
}

test('sensitive routes make no cross-origin requests', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).hostname !== '127.0.0.1') external.push(r.url());
  });
  await page.goto('/builder?template=professional-email#seed');
  await page.getByLabel('Prompt name').fill('Network check');
  await page.keyboard.press('Control+s');
  await page.getByRole('button', { name: 'Share link' }).click();
  await page.goto('/library');
  await page.goto('/templates');
  expect(external).toEqual([]);
});
