import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Footer from '@/components/Footer';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });
  return { title: `${t('title')} | Huurbaken`, alternates: { canonical: `/${locale}/privacy`, languages: { nl: '/nl/privacy', en: '/en/privacy' } } };
}

export default async function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('privacy');
  return (
    <>
      <article className="wrap max-w-3xl py-20 md:py-28">
        <h1 className="display text-[clamp(40px,6vw,80px)]">{t('title')}</h1>
        <p className="mt-3 text-sm text-muted">{t('updated')}</p>
        {(t.raw('body') as string[]).map((p) => <p key={p} className="mt-6 text-lg">{p}</p>)}
        <p className="mt-10"><Link href="/" className="pill l">{t('back')}</Link></p>
      </article>
      <Footer />
    </>
  );
}
