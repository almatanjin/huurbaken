'use client';

import { useEffect, useRef, useState } from 'react';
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
            <button ref={openBtn} type="button" className="mbtn" aria-label={t('menuOpen')} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" ref={panel} role="dialog" aria-modal="true" aria-label={t('menu')} aria-hidden={!open} className={`menu ${open ? 'on' : ''}`} inert={!open}>
        <div className="wrap flex min-h-[76px] items-center justify-between">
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
              <Link key={label} href={`/${NAV_ANCHORS[i]}`} onClick={close} className="mlink" style={{ transitionDelay: open ? `${0.35 + i * 0.06}s` : '0s' }}>
                <span className="w-8 font-sans text-[13px] text-faint">0{i + 1}</span>
                {label}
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
