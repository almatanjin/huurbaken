'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { PIXEL_ICONS, PIXEL_TONES, PIXEL_VIEWBOX } from './pixel-icons';

type Step = { title: string; meta: string; body: string; alt: string };

export default function Journey() {
  const t = useTranslations('journey');
  const steps = t.raw('steps') as Step[];
  const [open, setOpen] = useState(0);
  const hover = useRef<number | undefined>(undefined);

  const pick = (i: number) => { window.clearTimeout(hover.current); setOpen(i); };
  const intent = (i: number) => {
    window.clearTimeout(hover.current);
    if (!window.matchMedia('(hover: hover) and (min-width: 900px)').matches) return;
    hover.current = window.setTimeout(() => setOpen(i), 160);
  };

  return (
    <section id="how" className="wrap pb-24 md:pb-32" aria-labelledby="how-title">
      <h2 id="how-title" className="display mx-auto mb-12 max-w-[10ch] text-center text-[clamp(34px,4vw,56px)]" data-reveal="up">{t('title')}</h2>
      <div className="journey">
        {steps.map((s, i) => {
          const on = open === i;
          const icon = PIXEL_ICONS[i], tone = PIXEL_TONES[i];
          return (
            <div
              key={s.title}
              className="jitem"
              data-open={on}
              style={{ background: on ? tone.panel : undefined }}
              onMouseEnter={() => intent(i)}
              onMouseLeave={() => window.clearTimeout(hover.current)}
            >
              <h3 className="m-0 font-normal">
                <button type="button" className="jhead cursor-pointer border-0 bg-transparent text-left font-sans text-ink" aria-expanded={on} aria-controls={`step-${i}`} onClick={() => pick(i)} onFocus={() => pick(i)}>
                  <span className="text-[13px] font-semibold">0{i + 1}</span>
                  <span className="jopen-label" aria-hidden>{t('open')}</span>
                  <span className="jtitle">{s.title}</span>
                </button>
              </h3>
              <div className="jbody" id={`step-${i}`}>
                <div>
                  <div className="flex h-full flex-col items-center gap-2 px-6 pb-8 pt-2 text-center md:px-8 md:pt-8">
                    <p className="m-0 text-[13px] font-semibold">{t('step')} 0{i + 1} · {s.meta}</p>
                    <p className="m-0 font-display text-2xl">{s.title}</p>
                    <p className="m-0 max-w-[460px] text-sm text-muted">{s.body}</p>
                    <svg className="pxi mt-auto aspect-square w-[min(260px,70%)] md:w-[min(280px,78%)]" viewBox={PIXEL_VIEWBOX} role="img" aria-label={s.alt}>
                      {icon.paths.map((d, k) => <path key={k} d={d} fill={tone.icon} style={{ animationDelay: `${0.3 + k * 0.025}s` }} />)}
                      {icon.accent?.map((d, k) => <path key={`a${k}`} d={d} fill={tone.accent} style={{ animationDelay: `${0.5 + k * 0.03}s` }} />)}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
