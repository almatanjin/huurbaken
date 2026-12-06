'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PhoneIcon, PlusIcon } from './icons';
import { SITE } from '@/lib/site';

type Item = { q: string; a: string };

export default function Faq() {
  const t = useTranslations('faq');
  const items = t.raw('items') as Item[];
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <section id="faq" aria-labelledby={`${uid}-title`} className="wrap flex flex-wrap items-start gap-x-[clamp(40px,6vw,110px)] gap-y-10 py-24 md:py-36">
      <div className="faq-l w-full md:sticky md:top-28 md:w-auto md:max-w-[440px] md:flex-[1_1_320px]" data-reveal-group="up">
        <p className="eyebrow mb-4 text-faint">{t('eyebrow')}</p>
        <h2 id={`${uid}-title`} className="display text-[clamp(36px,4.2vw,64px)]">{t('title')}</h2>
        <p className="mb-7 mt-5 max-w-[360px] text-muted">{t('intro')}</p>
        <a href={SITE.phoneHref} className="pill l">
          {SITE.phoneDisplay}
          <span className="ic"><PhoneIcon /></span>
        </a>
      </div>
      <div className="relative w-full md:w-auto md:flex-[2_1_520px]">
        <span className="faq-track" aria-hidden><span className="faq-line" /></span>
        {items.map((item, i) => {
          const on = open === i;
          const qid = `${uid}-q${i}`, aid = `${uid}-a${i}`;
          return (
            <div key={item.q} className={`faq-item ${on ? 'on' : ''}`} data-faq-item>
              <h3 className="m-0 font-normal">
                <button id={qid} type="button" className="faq-q" aria-expanded={on} aria-controls={aid} onClick={() => setOpen(on ? -1 : i)}>
                  <span className="faq-n" aria-hidden>0{i + 1}</span>
                  <span className="faq-t">{item.q}</span>
                  <span className="faq-i" aria-hidden><PlusIcon /></span>
                </button>
              </h3>
              <div id={aid} role="region" aria-labelledby={qid} className="faq-a">
                <div><p>{item.a}</p></div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
