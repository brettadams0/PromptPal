import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './jsonld';

describe('serializeJsonLd', () => {
  it('escapes "<" so data cannot close the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(out).toContain('\\u003c/script>');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
  });
});
