import { expect, test } from '@playwright/test';
import { compile } from '../src/lib/compile';
import { DEFAULT_MODEL, exportPrompt } from '../src/lib/export';
import { DEMO } from '../src/lib/specimen';

const FIXTURES = [
  DEMO.values,
  { recipient: 'Sam', purpose: 'say thanks', tone: 'warm', details: 'First line\nSecond line' },
  { recipient: 'reviewers', purpose: 'Quotes " and backslash \\', tone: 'formal', details: '' },
  { recipient: 'on call', purpose: '<script>text</script> 🚦', tone: 'direct', details: '   ' },
  { recipient: '', purpose: '', tone: '', details: '' },
];

test('both sheets match the compiler as fields change', async ({ page }) => {
  await page.goto('/');
  const output = page.locator('[data-sheet-output]');
  const api = page.locator('.sheet-api-desktop [data-sheet-api]');
  await expect(page.locator('.sheet-checks')).toBeEmpty();
  await expect(output).not.toContainText('[insert');
  for (const values of FIXTURES) {
    await page.getByLabel('Recipient').fill(values.recipient);
    await page.getByLabel('Purpose').fill(values.purpose);
    await page.getByLabel('Tone').fill(values.tone);
    await page.getByLabel('Details (optional)').fill(values.details);
    const { prompt, system } = compile({ ...DEMO, values });
    await expect.poll(() => output.textContent()).toBe(prompt.text);
    await expect
      .poll(() => api.textContent())
      .toBe(exportPrompt('json', { system: system.text, prompt: prompt.text, model: DEFAULT_MODEL }));
    if (values.details.trim() === '') await expect(output).not.toContainText('Include:');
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
  await expect(page.getByLabel('Recipient')).toBeFocused();
  await page.keyboard.press('Control+a');
  await page.keyboard.type('Sam from Northgate');
  await expect(page.locator('[data-sheet-output] u').first()).toHaveText('Sam from Northgate');
  await page.locator('.sheet-api-mobile summary').tap();
  await expect(page.locator('.sheet-api-mobile [data-sheet-api] u').first()).toHaveText('Sam from Northgate');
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
