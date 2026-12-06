'use client';

import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/i18n/navigation';
import { ArrowIcon, PhoneIcon } from './icons';
import { SITE } from '@/lib/site';
import { otherLocale, type Locale } from '@/lib/locale';

const LINK_TARGETS = ['/#how', '/#cases', '/#why', '/#offer', '/#faq', '/privacy'];
const WORD = 'huurbaken';
// Outline of the new mark (the 7-wide roof stroke and the beacon dot), drawn as a line before the mark fills in
const MARK_LINE = 'M2.4 27.65 24 3.78l21.6 23.87-5.2 4.7L24 14.22 7.6 32.35zM18.8 36a5.2 5.2 0 1 0 10.4 0 5.2 5.2 0 1 0-10.4 0z';

type LenisLike = { scrollTo: (t: number, o?: object) => void };

/**
 * Footer: a call to action, menu and contact columns, then the big wordmark across the bottom.
 * Micro animations (GSAP): columns rise in, the hairline draws, the mark draws as a line and fills,
 * the letters rise one by one and hop when the pointer passes, and the back-to-top ring tracks page progress.
 */
export default function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale() as Locale;
  const links = t.raw('links') as string[];
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();

    // Back-to-top ring: always on, it just mirrors scroll position
    const ring = gsap.fromTo(q('.ft-ring'), { attr: { 'stroke-dashoffset': 1 } }, {
      attr: { 'stroke-dashoffset': 0 }, ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.4 }
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cols = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%' } });
      cols.from(q('.ft-cta > *'), { y: 36, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' })
        .from(q('.ft-col'), { y: 28, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.15)
        .from(q('.ft-col li'), { y: 14, opacity: 0, duration: 0.5, stagger: 0.035, ease: 'power2.out' }, 0.3);

      const big = gsap.timeline({ scrollTrigger: { trigger: q('.ft-big')[0], start: 'top 92%' } });
      big.from(q('.ft-rule'), { scaleX: 0, duration: 1.3, ease: 'expo.out' })
        .from(q('.ft-meta > *'), { y: 12, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, 0.1)
        .set(q('.ft-mark-line'), { opacity: 1 }, 0.15)
        .fromTo(q('.ft-mark-line'), { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1.1, ease: 'power2.inOut' }, 0.15)
        .from(q('.ft-mark-fill'), { opacity: 0, duration: 0.6, ease: 'power1.out' }, 1.05)
        .to(q('.ft-mark-line'), { opacity: 0, duration: 0.6 }, 1.35)
        .from(q('.ft-l'), { yPercent: 105, duration: 1, stagger: 0.05, ease: 'power4.out' }, 0.3);
    });

    // Letters hop when the pointer crosses them (mouse only)
    const letters = q('.ft-l') as HTMLElement[];
    const hop = (e: Event) => gsap.fromTo(e.currentTarget as HTMLElement, { y: 0 }, {
      keyframes: [{ y: '-0.08em', duration: 0.22, ease: 'power2.out' }, { y: 0, duration: 0.5, ease: 'bounce.out' }],
      overwrite: 'auto'
    });
    const fine = window.matchMedia('(hover: hover)').matches;
    if (fine) letters.forEach((l) => l.addEventListener('pointerenter', hop));

    return () => {
      if (fine) letters.forEach((l) => l.removeEventListener('pointerenter', hop));
      ring.scrollTrigger?.kill(); ring.kill();
      mm.revert();
    };
  }, []);

  const toTop = () => {
    const lenis = (globalThis as unknown as { __lenis?: LenisLike }).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={root} className="overflow-hidden bg-white">
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-20 sm:px-8 md:pt-28">
        <div className="grid gap-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10">
          <div className="ft-cta max-w-[560px]">
            <h2 className="display m-0 text-[clamp(32px,3.6vw,56px)] leading-[1.02] tracking-[-0.035em]">{t('cta')}</h2>
            <p className="m-0 mt-4 max-w-[40ch] text-[15px] leading-[1.6] text-muted md:text-[17px]">{t('ctaText')}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/#offer" className="pill">{links[3]}<span className="ic"><ArrowIcon /></span></Link>
              <a href={SITE.phoneHref} className="pill l">{SITE.phoneDisplay}<span className="ic"><PhoneIcon /></span></a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-[1fr_1.3fr]">
            <nav aria-labelledby="ft-menu" className="ft-col">
              <h3 id="ft-menu" className="ft-label">{t('menu')}</h3>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {links.map((l, i) => (
                  <li key={l}><Link href={LINK_TARGETS[i]} className="ft-link">{l}</Link></li>
                ))}
                <li><Link href="/" locale={otherLocale(locale)} hrefLang={otherLocale(locale)} className="ft-link">{t('otherLanguage')}</Link></li>
              </ul>
            </nav>
            <div className="ft-col">
              <h3 className="ft-label">{t('contact')}</h3>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                <li><a href={SITE.phoneHref} className="ft-link">{SITE.phoneDisplay}</a></li>
                <li><a href={`mailto:${SITE.email}`} className="ft-link">{SITE.email}</a></li>
              </ul>
              <h3 className="ft-label mt-8">{t('office')}</h3>
              <p className="m-0 text-[15px] text-ink">{t('address')}</p>
            </div>
          </div>
        </div>

        <div className="ft-big mt-20 md:mt-28">
          <div className="relative">
            <span aria-hidden className="ft-rule" />
            <div className="ft-meta flex items-center justify-between gap-4 py-5 text-[13px] text-muted">
              <p className="m-0">{t('rights', { year: new Date().getFullYear() })}</p>
              <button type="button" onClick={toTop} className="ft-top" aria-label={t('top')}>
                <span className="hidden sm:inline">{t('top')}</span>
                <span className="ft-top-ic">
                  <svg viewBox="0 0 48 48" aria-hidden className="absolute inset-0 h-full w-full -rotate-90">
                    <circle cx="24" cy="24" r="22" fill="none" stroke="var(--color-line)" strokeWidth="1.5" />
                    <circle className="ft-ring" cx="24" cy="24" r="22" fill="none" stroke="var(--color-orange)" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
                  </svg>
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="ft-arrow">
                    <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          {/* Big logo: mark + wordmark spread edge to edge along the bottom */}
          <div aria-label={SITE.name} role="img" className="ft-word flex items-end gap-[0.06em] pb-4 pt-2 font-display text-[min(16.5vw,264px)] font-medium leading-[0.8] tracking-[-0.04em] text-ink sm:pb-6">
            <svg viewBox="0 0 48 48" aria-hidden className="mb-[0.02em] h-[0.74em] w-[0.74em] flex-none overflow-visible">
              <g className="ft-mark-fill">
                <path d="M5 30 24 9l19 21" fill="none" stroke="currentColor" strokeWidth="7" />
                <circle cx="24" cy="36" r="5.2" fill="var(--color-orange)" />
              </g>
              <path className="ft-mark-line" d={MARK_LINE} fill="none" stroke="var(--color-orange)" strokeWidth="0.9" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset="0" opacity="0" />
            </svg>
            <span aria-hidden className="flex flex-1 justify-between">
              {WORD.split('').map((c, i) => (
                <span key={i} className="inline-block overflow-hidden pt-[0.08em]"><span className="ft-l inline-block">{c}</span></span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
