import { expect, test, type Page } from '@playwright/test';
import { TEMPLATES } from '../src/lib/templates';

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
    test.setTimeout(90_000);

    for (const { id } of TEMPLATES) {
      test(`builder ${id}: every control, both tabs`, async ({ page }) => {
        await page.goto(`/builder?template=${id}`);
        await expect(page.getByRole('button', { name: 'Save prompt' })).toBeVisible();
        expect(await undersized(page)).toEqual([]);
        await page.getByRole('tab', { name: 'Template' }).click();
        expect(await undersized(page)).toEqual([]);
        await page.getByRole('tab', { name: 'Export' }).click();
        expect(await undersized(page)).toEqual([]);
      });

      test(`builder ${id}: checkbox rows, sliders, dropdowns and label spacing`, async ({ page }) => {
        await page.goto(`/builder?template=${id}`);
        await expect(page.getByRole('button', { name: 'Save prompt' })).toBeVisible();

        // Tapping the top or bottom edge of a checkbox row toggles it.
        const boxes = page.locator('main input[type=checkbox]:visible');
        for (let n = 0; n < (await boxes.count()); n++) {
          const box = boxes.nth(n);
          await box.scrollIntoViewIfNeeded();
          const row = await box.locator('xpath=ancestor::label[1]').boundingBox();
          expect(row!.height).toBeGreaterThanOrEqual(43.5);
          for (const y of [row!.y + 3, row!.y + row!.height - 3]) {
            const before = await box.isChecked();
            await page.touchscreen.tap(row!.x + 8, y);
            expect(await box.isChecked()).toBe(!before);
          }
        }

        // A slider thumb answers touches 20 px from its centre in every direction.
        const thumbs = page.locator('[role=slider]:visible');
        for (let n = 0; n < (await thumbs.count()); n++) {
          await thumbs.nth(n).evaluate((el) => el.scrollIntoView({ block: 'center' }));
          const hit = await thumbs.nth(n).evaluate((el) => {
            const r = el.getBoundingClientRect();
            const offsets: [number, number][] = [
              [-20, -20],
              [20, -20],
              [-20, 20],
              [20, 20],
            ];
            return offsets.every(([dx, dy]) =>
              el.contains(document.elementFromPoint(r.x + r.width / 2 + dx, r.y + r.height / 2 + dy)),
            );
          });
          expect(hit).toBe(true);
        }

        // Dropdown options are 44 px high.
        const selects = page.locator('main [role=combobox]:visible');
        for (let n = 0; n < (await selects.count()); n++) {
          await selects.nth(n).click();
          const options = page.getByRole('option');
          for (let k = 0; k < (await options.count()); k++) {
            expect((await options.nth(k).boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
          }
          await page.keyboard.press('Escape');
        }

        // An ordinary label sits closer to its own field than to the control before it.
        const spacing = await page.evaluate(() => {
          const bad: string[] = [];
          const fields = [...document.querySelectorAll('main [id^=field-]')].filter(
            (el) => !el.id.endsWith('-help') && el.closest('[role=tabpanel]:not([hidden])'),
          );
          fields.forEach((field, i) => {
            const label = document.querySelector(`label[for="${field.id}"]`);
            if (!label) return;
            const l = label.getBoundingClientRect();
            const f = field.getBoundingClientRect();
            const own = f.top - l.bottom;
            const prev = i > 0 ? fields[i - 1]!.getBoundingClientRect() : null;
            const before = prev ? l.top - prev.bottom : Infinity;
            if (own > 12 || own >= before) bad.push(`${label.textContent}: own ${own}, before ${before}`);
          });
          return bad;
        });
        expect(spacing).toEqual([]);
      });
    }

    test('theme menu and the spine links menu', async ({ page }) => {
      await page.goto('/builder?template=code-review');
      await page.getByRole('button', { name: 'Change theme' }).click();
      for (const item of await page.getByRole('menuitemradio').all()) {
        expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
      }
      await page.keyboard.press('Escape');
      await page.locator('.ba-more summary').click();
      for (const link of await page.locator('.ba-more a').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
      }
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

    test('library has no horizontal scroll with a long unbroken title', async ({ page }) => {
      const long = JSON.parse(SAVED);
      long[0].doc.name = 'x'.repeat(200);
      await page.goto('/library');
      await page.evaluate((v) => localStorage.setItem('promptpal:saved:v1', v), JSON.stringify(long));
      await page.reload();
      await expect(page.getByRole('button', { name: /^Delete x+/ })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('templates and home', async ({ page }) => {
      for (const path of ['/templates', '/']) {
        await page.goto(path);
        expect(await undersized(page)).toEqual([]);
      }
    });
  });
}
