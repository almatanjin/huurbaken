import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { PHOTOS } from '@/lib/site';

type Case = { name: string; tags: string; city: string; units: string; offer: string; weeks: string; image: string };
const BG = ['#DCE7F7', '#F8E1D6', '#DDE9DF'];

export default async function Cases() {
  const t = await getTranslations('cases');
  const items = t.raw('items') as Case[];
  return (
    <section id="cases" className="wrap pb-24 md:pb-32" aria-labelledby="cases-title">
      <h2 id="cases-title" className="display mx-auto mb-3 max-w-[14ch] text-center text-[clamp(34px,4vw,56px)]" data-reveal="up">{t('title')}</h2>
      <p className="mb-12 text-center"><span className="rounded-full border border-dashed border-[#b5b1a6] px-3 py-1 text-xs font-semibold text-muted">{t('note')}</span></p>
      <div className="flex flex-col gap-7">
        {items.map((c, i) => {
          const photo = PHOTOS.cases[i];
          return (
            <article
              key={c.name}
              className="case-card sticky flex min-h-[440px] flex-wrap items-end gap-6 overflow-hidden rounded-[24px] p-6 sm:min-h-[520px] sm:rounded-[32px] sm:p-[clamp(24px,3vw,44px)]"
              style={{ top: `${88 + i * 24}px`, background: BG[i % BG.length] }}
            >
              <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-8 self-stretch">
                <div>
                  <h3 className="display text-[clamp(40px,6vw,92px)]">{c.name}</h3>
                  <p className="mt-3 text-[13px] text-muted">{c.tags}</p>
                </div>
                {photo && (
                  <div className="case-photo relative mt-auto aspect-[4/3] w-full max-w-[420px] overflow-hidden rounded-2xl">
                    <Image src={photo} alt={c.image} fill sizes="(min-width: 768px) 420px, 90vw" className="object-cover" />
                  </div>
                )}
              </div>
              <div className="case-info flex w-full flex-col gap-3.5 rounded-[22px] bg-white p-5 sm:w-auto sm:flex-[0_1_380px]">
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold uppercase">
                  <span className="rounded-full bg-[#f1f0ec] px-2.5 py-1">{t('caseLabel')}</span>
                  <span className="rounded-full bg-[#f1f0ec] px-2.5 py-1">{t('tenantsStayed')}</span>
                </div>
                <div><strong className="font-semibold">{c.city}</strong><div className="text-[13px] text-muted">{c.units}</div></div>
                <dl className="m-0 grid grid-cols-[1.4fr_1fr] gap-2.5">
                  <div className="rounded-[14px] bg-orange px-3.5 py-3 text-white"><dt className="text-[11px]">{t('offerMade')}</dt><dd className="m-0 font-semibold">{c.offer}</dd></div>
                  <div className="rounded-[14px] bg-[#f1f0ec] px-3.5 py-3"><dt className="text-[11px] text-muted">{t('transfer')}</dt><dd className="m-0 font-semibold">{c.weeks}</dd></div>
                  <div className="col-span-2 rounded-[14px] bg-[#f1f0ec] px-3.5 py-3"><dt className="text-[11px] text-muted">{t('status')}</dt><dd className="m-0 font-semibold">{t('completed')}</dd></div>
                </dl>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
