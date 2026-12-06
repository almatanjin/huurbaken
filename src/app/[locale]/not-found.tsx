import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <section className="wrap grid min-h-[70svh] place-items-center py-20 text-center">
      <div>
        <h1 className="display text-[clamp(40px,6vw,80px)]">{t('title')}</h1>
        <p className="mt-4 text-muted">{t('text')}</p>
        <p className="mt-8"><Link href="/" className="pill l">{t('home')}</Link></p>
      </div>
    </section>
  );
}
