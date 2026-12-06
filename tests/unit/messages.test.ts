import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import nl from '../../messages/nl.json';

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

function shape(value: Json, path = ''): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [path];
}
function strings(value: Json): string[] {
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return typeof value === 'string' ? [value] : [];
}

describe('translations', () => {
  it('Dutch and English have exactly the same keys and list lengths', () => {
    expect(shape(nl as Json)).toEqual(shape(en as Json));
  });
  it('no translation is empty', () => {
    for (const s of [...strings(nl as Json), ...strings(en as Json)]) expect(s.trim()).not.toBe('');
  });
  it('the two languages are really translated, not copied', () => {
    expect(nl.hero.line1).not.toBe(en.hero.line1);
    expect(nl.form.submit).not.toBe(en.form.submit);
    expect(nl.faq.items[0].q).not.toBe(en.faq.items[0].q);
  });
  it('placeholders match between languages', () => {
    const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    expect(tokens(nl.form.stepOf)).toBe(tokens(en.form.stepOf));
    expect(tokens(nl.form.next)).toBe(tokens(en.form.next));
    expect(tokens(nl.footer.rights)).toBe(tokens(en.footer.rights));
  });
});
