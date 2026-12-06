'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { ChatIcon, InstagramIcon } from './icons';
import { SITE } from '@/lib/site';
import { otherLocale, type Locale } from '@/lib/locale';

const LINK_TARGETS = ['/#how', '/#cases', '/#why', '/#offer', '/#faq', '/privacy'];

export default function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale() as Locale;
  const links = t.raw('links') as string[];
  const svg = useRef<SVGSVGElement>(null);
  const spot = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const el = svg.current, c = spot.current;
    if (!el || !c || window.matchMedia('(hover: none)').matches) return;
    let tx = 500, ty = 100, x = 500, y = 100, raf = 0, active = false;
    const loop = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
      if (active || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 1000; ty = ((e.clientY - r.top) / r.height) * 205;
    };
    const enter = (e: PointerEvent) => { move(e); x = tx; y = ty; active = true; c.style.setProperty('r', '110px'); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const leave = () => { active = false; c.style.setProperty('r', '0px'); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave); };
  }, []);

  const word = (fill: string) => (
    <text x="0" y="170" textLength="1000" lengthAdjust="spacingAndGlyphs" fontFamily="var(--font-display)" fontWeight="500" fontSize="228" letterSpacing="-8" fill={fill}>huurbaken</text>
  );

  return (
    <footer className="flex min-h-[100svh] flex-col bg-white" data-footer>
      <div className="w-full px-4 pt-8 sm:px-8 sm:pt-[clamp(32px,4vw,56px)]">
        <svg ref={svg} viewBox="0 0 1000 205" role="img" aria-label="huurbaken" className="wordmark block h-auto w-full" data-reveal="up">
          <defs><clipPath id="hb-spot"><circle ref={spot} className="spot" cx="500" cy="100" r="0" /></clipPath></defs>
          {word('#E9E7E1')}
          <g clipPath="url(#hb-spot)"><rect x="-20" y="-20" width="1040" height="245" fill="#1D1D1F" />{word('#F7F6F2')}</g>
        </svg>
      </div>
      <div className="mt-auto flex w-full flex-wrap items-start justify-between gap-12 px-4 pb-10 pt-12 sm:px-8 sm:pb-[clamp(32px,4vw,56px)]">
        <div className="flex flex-[1_1_320px] flex-col gap-9">
          <div>
            <h2 className="mb-2.5 text-[clamp(28px,2.6vw,38px)] font-normal tracking-[-0.02em]">{t('country')}</h2>
            <p className="m-0 whitespace-pre-line">{t('address')}</p>
          </div>
          <div>
            <h2 className="mb-2.5 text-[clamp(28px,2.6vw,38px)] font-normal tracking-[-0.02em]">{t('contact')}</h2>
            <p className="m-0">
              <a href={SITE.phoneHref} className="text-ink no-underline hover:text-orange-deep">{SITE.phoneDisplay}</a>
              {' · '}
              <a href={`mailto:${SITE.email}`} className="text-ink no-underline hover:text-orange-deep">{SITE.email}</a>
            </p>
          </div>
          <div className="flex gap-3">
            <a href={SITE.whatsapp} aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink text-ink transition-colors hover:bg-ink hover:text-white"><ChatIcon /></a>
            <a href={SITE.linkedin} aria-label="LinkedIn" className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink font-semibold text-ink no-underline transition-colors hover:bg-ink hover:text-white">in</a>
            <a href={SITE.instagram} aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink text-ink transition-colors hover:bg-ink hover:text-white"><InstagramIcon /></a>
          </div>
        </div>
        <nav aria-label="Footer" className="grid flex-[1.4_1_480px] grid-cols-2 gap-x-8 gap-y-3.5 text-[clamp(17px,1.5vw,21px)] font-medium sm:grid-cols-3">
          {links.map((l, i) => (
            <Link key={l} href={LINK_TARGETS[i]} className="text-ink no-underline hover:text-orange-deep">{l}</Link>
          ))}
          <Link href="/" locale={otherLocale(locale)} hrefLang={otherLocale(locale)} className="text-ink no-underline hover:text-orange-deep">{t('otherLanguage')}</Link>
        </nav>
        <p className="m-0 mt-2 w-full border-t border-[#eceae4] pt-5 text-[13px] text-muted">{t('rights', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
