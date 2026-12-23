import { describe, expect, it } from 'vitest';
import { compile } from './compile';
import { DEFAULT_MODEL, exportPrompt } from './export';
import { DEMO } from './specimen';

describe('home page specimen', () => {
  const { prompt, system, diagnostics } = compile(DEMO);

  it('compiles with no diagnostics', () => {
    expect(diagnostics).toEqual([]);
  });

  it('has no placeholder text in the prompt or the API call', () => {
    const api = exportPrompt('json', { system: system.text, prompt: prompt.text, model: DEFAULT_MODEL });
    for (const text of [prompt.text, api]) expect(text).not.toMatch(/\[insert|\{\{/i);
  });

  it('fills every field and uses each value in the prompt', () => {
    for (const { name } of DEMO.variables) {
      expect(DEMO.values[name].trim()).not.toBe('');
      expect(prompt.text).toContain(DEMO.values[name]);
    }
  });
});
