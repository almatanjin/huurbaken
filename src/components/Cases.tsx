import { getTranslations } from 'next-intl/server';
import { PHOTOS } from '@/lib/site';
import CasesSlider, { type SlideCase } from './CasesSlider';

type Case = { name: string; tags: string; city: string; units: string; offer: string; weeks: string; image: string };

export default async function Cases() {
  const t = await getTranslations('cases');
  const items = t.raw('items') as Case[];
  const slides: SlideCase[] = items.map((c, i) => ({
    name: c.name,
    pills: [...c.tags.split(' · '), c.offer, t('transferIn', { weeks: c.weeks }), t('tenantsStayed')],
    alt: c.image,
    photo: PHOTOS.cases[i]?.src ?? null,
    credit: PHOTOS.cases[i]?.credit ?? '',
    showLabel: t('show', { name: c.name })
  }));
  return (
    <section id="cases" className="pb-24 md:pb-32" aria-labelledby="cases-title">
      <div className="wrap pb-10 md:pb-14">
        <h2 id="cases-title" className="display mx-auto mb-0 max-w-[14ch] text-center text-[clamp(34px,4vw,56px)]" data-reveal="up">{t('title')}</h2>
      </div>
      <CasesSlider items={slides} photoBy={t('photoBy')} />
    </section>
  );
}
