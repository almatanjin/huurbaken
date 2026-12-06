import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import '@fontsource-variable/funnel-display';
import '@fontsource-variable/readex-pro';
import '../globals.css';
import { routing } from '@/i18n/routing';
import { SITE } from '@/lib/site';
import Header from '@/components/Header';
import SmoothScroll from '@/components/SmoothScroll';
import CursorGlow from '@/components/CursorGlow';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(SITE.url),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: `/${locale}`, languages: { nl: '/nl', en: '/en', 'x-default': '/nl' } },
    openGraph: { type: 'website', siteName: SITE.name, title: t('title'), description: t('description'), locale: locale === 'nl' ? 'nl_NL' : 'en_GB', url: `/${locale}` },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('description') },
    icons: { icon: '/icon.svg', apple: '/apple-icon.png' }
  };
}

export const viewport: Viewport = { themeColor: '#F7F6F2', width: 'device-width', initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations('nav');

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a href="#main" className="skip-link">{t('skip')}</a>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <SmoothScroll />
          <CursorGlow />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
