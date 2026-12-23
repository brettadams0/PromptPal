import { expect, test } from '@playwright/test';
import { compile } from '../src/lib/compile';
import { DEFAULT_MODEL, exportPrompt } from '../src/lib/export';
import { DEMO } from '../src/lib/specimen';

const FIXTURES = [
  DEMO.values,
  { audience: 'developers', document: 'First line\nSecond line', focus: '' },
  { audience: 'reviewers', document: 'Quotes " and backslash \\', focus: 'the API' },
  { audience: 'on call', document: '<script>text</script> 🚦', focus: '   ' },
  { audience: '', document: '', focus: '' },
];

test('both sheets match the compiler as fields change', async ({ page }) => {
  await page.goto('/');
  const output = page.locator('[data-sheet-output]');
  const api = page.locator('.sheet-api-desktop [data-sheet-api]');
  await expect(page.getByText(/still contains .*insert timeline/)).toBeVisible();
  for (const values of FIXTURES) {
    await page.getByLabel('Audience').fill(values.audience);
    await page.getByLabel('Document').fill(values.document);
    await page.getByLabel('Focus (optional)').fill(values.focus);
    const { prompt, system } = compile({ ...DEMO, values });
    await expect.poll(() => output.textContent()).toBe(prompt.text);
    await expect
      .poll(() => api.textContent())
      .toBe(exportPrompt('json', { system: system.text, prompt: prompt.text, model: DEFAULT_MODEL }));
    if (values.focus === '') await expect(output).not.toContainText('Prioritize');
  }
});

test('keyboard input updates the specimen and the mobile API sheet opens by touch', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('link', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Audience')).toBeFocused();
  await page.keyboard.press('Control+a');
  await page.keyboard.type('the incident lead');
  await expect(page.locator('[data-sheet-output] u').first()).toHaveText('the incident lead');
  await page.locator('.sheet-api-mobile summary').tap();
  await expect(page.locator('.sheet-api-mobile [data-sheet-api] u').first()).toHaveText('the incident lead');
  await context.close();
});

test('the default specimen and builder link are available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect.poll(() => page.locator('[data-sheet-output]').textContent()).toBe(compile(DEMO).prompt.text);
  await expect(page.getByRole('link', { name: 'Open the builder' })).toHaveAttribute('href', '/builder');
  await context.close();
});
