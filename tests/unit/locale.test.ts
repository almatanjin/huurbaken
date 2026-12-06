import { describe, expect, it } from 'vitest';
import { otherLocale, localeLabel, LOCALES, DEFAULT_LOCALE } from '@/lib/locale';

describe('locale helpers', () => {
  it('supports Dutch and English with Dutch as default', () => {
    expect(LOCALES).toEqual(['nl', 'en']);
    expect(DEFAULT_LOCALE).toBe('nl');
  });
  it('switches to the other language', () => {
    expect(otherLocale('nl')).toBe('en');
    expect(otherLocale('en')).toBe('nl');
  });
  it('labels languages in their own language', () => {
    expect(localeLabel('nl')).toBe('Nederlands');
    expect(localeLabel('en')).toBe('English');
  });
});
