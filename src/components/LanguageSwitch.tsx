'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LOCALES, localeLabel, type Locale } from '@/lib/locale';

export default function LanguageSwitch({ dark = false, onSwitch }: { dark?: boolean; onSwitch?: () => void }) {
  const t = useTranslations('nav');
  const current = useLocale() as Locale;
  const pathname = usePathname();

  return (
    <div role="group" aria-label={t('language')} className={`flex rounded-full p-[3px] text-[13px] font-semibold ${dark ? 'bg-white/10' : 'bg-[#eceae4]'}`}>
      {LOCALES.map((l) => {
        const active = l === current;
        return (
          <Link
            key={l}
            href={pathname}
            locale={l}
            hrefLang={l}
            lang={l}
            aria-label={localeLabel(l)}
            aria-current={active ? 'true' : undefined}
            onClick={onSwitch}
            className={`rounded-full px-[10px] py-2 min-[360px]:px-[13px] no-underline transition-colors duration-300 ${
              active ? (dark ? 'bg-paper text-ink' : 'bg-white text-ink') : dark ? 'text-paper hover:text-orange' : 'text-ink hover:text-orange-deep'
            }`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
