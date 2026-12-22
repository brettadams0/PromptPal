import { expect, test, type Page } from '@playwright/test';

const MIN = 43.5;

/** Visible controls under 44 px, ignoring links inside sentences. Checkboxes are measured by their label row. */
async function undersized(page: Page) {
  return page.evaluate((min) => {
    const bad: string[] = [];
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[aria-hidden="true"]');
    };
    const selector =
      'button, a[href], summary, [role=tab], [role=combobox], textarea, input:not([type=hidden]):not([type=file])';
    for (const el of document.querySelectorAll(selector)) {
      if (!visible(el) || el.closest('.sr-only') || el.matches('.ba-skip')) continue;
      if (el.tagName === 'A' && el.parentElement && el.parentElement.textContent?.trim() !== el.textContent?.trim())
        continue;
      let target: Element = el;
      if (el instanceof HTMLInputElement && el.type === 'checkbox') {
        target = el.labels?.[0] ?? el;
        const row = target.getBoundingClientRect();
        if (row.height < min)
          bad.push(`checkbox row ${Math.round(row.height)}px: ${target.textContent?.trim().slice(0, 30)}`);
        continue;
      }
      const r = target.getBoundingClientRect();
      if (r.height < min) {
        bad.push(
          `${Math.round(r.width)}x${Math.round(r.height)} ${el.tagName} ${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}`,
        );
      } else if (
        el.matches('button:not([role]), [role=tab]') &&
        r.width < min &&
        (el.textContent || '').trim() === ''
      ) {
        bad.push(`${Math.round(r.width)}x${Math.round(r.height)} ${el.tagName} ${el.getAttribute('aria-label')}`);
      }
    }
    return bad;
  }, MIN);
}

const SAVED = JSON.stringify([
  {
    id: '3f08c3ec-45e8-4104-a580-68aa1694ce78',
    savedAt: '2026-12-22T22:03:20.988Z',
    doc: {
      name: 'Thank-you note',
      category: 'business',
      templateId: 'professional-email',
      system: '',
      prompt:
        'Write an email to {{recipient}}.\n\nPurpose: {{purpose}}\n{{#if key_points}}\n\nPoints to cover:\n{{key_points}}\n{{/if}}\n\nTone: {{tone}}.\nKeep it under {{max_words}} words. Put the ask or the main point in the first two sentences, and end with a single, specific next step. Include a subject line.',
      variables: [
        {
          name: 'recipient',
          label: 'Recipient',
          type: 'text',
          required: true,
          placeholder: 'e.g. a hiring manager I met once at a conference',
        },
        { name: 'purpose', label: 'Purpose', type: 'text', required: true },
        { name: 'key_points', label: 'Points to cover', type: 'textarea', placeholder: 'Optional, one per line' },
        {
          name: 'tone',
          label: 'Tone',
          type: 'select',
          options: ['Neutral', 'Friendly', 'Formal', 'Direct', 'Enthusiastic'],
          defaultValue: 'Friendly',
        },
        { name: 'max_words', label: 'Maximum words', type: 'number', min: 50, max: 500, step: 25, defaultValue: 150 },
      ],
      values: { tone: 'Friendly', max_words: 150, recipient: 'my mentor' },
    },
  },
]);

for (const width of [390, 320]) {
  test.describe(`touch targets at ${width}`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true });

    test('builder, both tabs', async ({ page }) => {
      await page.goto('/builder?template=code-review');
      await expect(page.getByRole('button', { name: 'Save prompt' })).toBeVisible();
      expect(await undersized(page)).toEqual([]);
      await page.getByRole('tab', { name: 'Template' }).click();
      expect(await undersized(page)).toEqual([]);
      await page.getByRole('tab', { name: 'Export' }).click();
      expect(await undersized(page)).toEqual([]);
    });

    test('builder with a checkbox field', async ({ page }) => {
      await page.goto('/builder?template=code-review');
      await expect(page.getByLabel('Include style feedback')).toBeVisible();
      expect(await undersized(page)).toEqual([]);
    });

    test('library saved and empty', async ({ page }) => {
      await page.goto('/library');
      await expect(page.getByText('Prompts saved in this browser.')).toBeVisible();
      expect(await undersized(page)).toEqual([]);
      await page.evaluate((v) => localStorage.setItem('promptpal:saved:v1', v), SAVED);
      await page.reload();
      await expect(page.getByText('Thank-you note')).toBeVisible();
      expect(await undersized(page)).toEqual([]);
    });

    test('templates and home', async ({ page }) => {
      for (const path of ['/templates', '/']) {
        await page.goto(path);
        expect(await undersized(page)).toEqual([]);
      }
    });
  });
}
