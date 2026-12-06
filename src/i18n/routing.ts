import { defineRouting } from 'next-intl/routing';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/locale';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'always',
  // Remember the visitor's choice for a year, so "/" and reloads keep their language
  localeCookie: { name: 'NEXT_LOCALE', maxAge: 60 * 60 * 24 * 365 }
});
