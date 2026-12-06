'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitch from './LanguageSwitch';
import { ArrowIcon, LogoMark } from './icons';
import { NAV_ANCHORS, SITE } from '@/lib/site';

type LenisLike = { stop: () => void; start: () => void };
const lenis = () => (globalThis as unknown as { __lenis?: LenisLike }).__lenis;

export default function Header() {
  const t = useTranslations('nav');
  const tf = useTranslations('footer');
  const [open, setOpen] = useState(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const links = t.raw('links') as string[];
  const reveal = useRef<gsap.core.Timeline | null>(null);
  const linkKey = links.join('|');

  // Menu reveal: the top bar fades down, each label rises out of its mask, the numbers slide in,
  // then the contact column follows. Closing plays it backwards, fast, while the panel slides up.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      reveal.current = gsap
        .timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .from(q('.mtop > *'), { y: -14, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, 0.3)
        .from(q('.mlink-t'), { yPercent: 115, rotate: 4, transformOrigin: '0% 100%', duration: 1, stagger: 0.07 }, 0.36)
        .from(q('.mlink-n'), { x: -10, autoAlpha: 0, duration: 0.7, stagger: 0.07 }, 0.5)
        .from(q('.mside > *'), { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.58);
      return () => { reveal.current = null; };
    });
    return () => mm.revert();
  }, [linkKey]);

  useEffect(() => {
    const tl = reveal.current;
    if (!tl) return;
    if (open) tl.timeScale(1).play(0);
    else if (tl.progress() > 0) tl.timeScale(2.4).reverse();
  }, [open]);

  // Burger: on hover the two lines slide apart and back; a tap gives the button a small press
  const burgerHover = (on: boolean) => {
    if (!openBtn.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [a, b] = openBtn.current.querySelectorAll('span');
    gsap.to(a, { x: on ? -3 : 0, scaleX: on ? 0.7 : 1, transformOrigin: '0% 50%', duration: 0.45, ease: 'power3.out' });
    gsap.to(b, { x: on ? 3 : 0, scaleX: on ? 0.7 : 1, transformOrigin: '100% 50%', duration: 0.45, ease: 'power3.out' });
  };
  const burgerPress = () => {
    if (!openBtn.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(openBtn.current.querySelectorAll('span'), { scaleX: 0.4 }, { scaleX: 1, x: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', stagger: 0.05 });
  };

  // Menu links nudge right on hover (fine pointers only)
  const nudge = (e: React.PointerEvent<HTMLElement>, on: boolean) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.to(e.currentTarget.querySelector('.mlink-t'), { x: on ? 14 : 0, duration: 0.5, ease: 'power3.out' });
  };

  useEffect(() => {
    if (!open) return;
    lenis()?.stop();
    document.documentElement.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtn.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      lenis()?.start();
      openBtn.current?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md">
        <div className="wrap flex min-h-[76px] items-center justify-between gap-3 min-[360px]:gap-4">
          <Link href="/" aria-label={t('home')} className="flex items-center gap-2 text-ink no-underline">
            <LogoMark />
            <span className="font-display text-[19px] font-semibold tracking-[-0.02em] min-[360px]:text-[22px]">huurbaken</span>
          </Link>
          <div className="flex items-center gap-1.5 min-[360px]:gap-2.5">
            <LanguageSwitch />
            <button ref={openBtn} type="button" className="mbtn" aria-label={t('menuOpen')} aria-expanded={open} aria-controls="site-menu" onClick={() => { burgerPress(); setOpen(true); }} onPointerEnter={() => burgerHover(true)} onPointerLeave={() => burgerHover(false)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" ref={panel} role="dialog" aria-modal="true" aria-label={t('menu')} aria-hidden={!open} className={`menu ${open ? 'on' : ''}`} inert={!open}>
        <div className="mtop wrap flex min-h-[76px] items-center justify-between">
          <Link href="/" onClick={close} aria-label={t('home')} className="flex items-center gap-2 text-paper no-underline">
            <LogoMark />
            <span className="font-display text-[22px] font-semibold tracking-[-0.02em]">huurbaken</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <LanguageSwitch dark onSwitch={close} />
            <button ref={closeBtn} type="button" className="mbtn x" aria-label={t('menuClose')} onClick={close}>
              <span /><span />
            </button>
          </div>
        </div>
        <div className="wrap flex flex-1 flex-wrap items-end justify-between gap-12 pb-[6vh] pt-[4vh]">
          <nav aria-label={t('menu')} className="flex flex-col">
            {links.map((label, i) => (
              <Link key={label} href={`/${NAV_ANCHORS[i]}`} onClick={close} className="mlink group" onPointerEnter={(e) => nudge(e, true)} onPointerLeave={(e) => nudge(e, false)}>
                <span className="mlink-n w-8 shrink-0 font-sans text-[13px] text-faint transition-colors duration-300 group-hover:text-orange group-focus-visible:text-orange">0{i + 1}</span>
                <span className="mlink-mask"><span className="mlink-t">{label}</span></span>
              </Link>
            ))}
          </nav>
          <div className="mside flex max-w-xs flex-col gap-5 text-[15px] text-[#bdbdb8]">
            <div>
              <div className="eyebrow mb-1.5 text-faint">{t('contact')}</div>
              <a href={SITE.phoneHref} className="text-paper no-underline hover:text-orange">{SITE.phoneDisplay}</a>
              <br />
              <a href={`mailto:${SITE.email}`} className="text-paper no-underline hover:text-orange">{SITE.email}</a>
            </div>
            <div>
              <div className="eyebrow mb-1.5 text-faint">{t('office')}</div>
              {tf('address')}
            </div>
            <Link href="/#offer" onClick={close} className="pill o self-start">
              {t('getOffer')}
              <span className="ic"><ArrowIcon /></span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
