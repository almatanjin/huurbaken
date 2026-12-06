export const LOCALES = ['nl', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'nl';

export const otherLocale = (locale: Locale): Locale => (locale === 'nl' ? 'en' : 'nl');

const LABELS: Record<Locale, string> = { nl: 'Nederlands', en: 'English' };
export const localeLabel = (locale: Locale) => LABELS[locale];
