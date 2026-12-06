'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { JourneyScene } from './journey-scene';

type Step = { title: string; meta: string; body: string };

/** Same values as MILESTONES in journey-scene.ts (kept here so the rail renders before three.js loads). */
const MARKS = [0.06, 0.36, 0.64, 0.92];
/** The drawing finishes a little before the end of the scroll, so the last step holds for a moment. */
const ROUTE_END = 0.9;

/**
 * The journey of selling: a pinned section. Scrolling circles a line-drawn property (three.js) and
 * adds one architectural layer per step; a vector progress rail and the step text follow the same progress.
 * When the step changes, the old text lifts away and the new text rises in (reversed when scrolling back).
 */
export default function Journey() {
  const t = useTranslations('journey');
  const steps = t.raw('steps') as Step[];
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rail = useRef<SVGLineElement>(null);
  const scene = useRef<JourneyScene | null>(null);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const texts = useRef<HTMLDivElement>(null);
  const shown = useRef(-1);

  // Step text: the outgoing step lifts out, the incoming one rises in line by line, its title from behind a mask.
  useEffect(() => {
    const box = texts.current;
    if (!box) return;
    const arts = Array.from(box.children) as HTMLElement[];
    const prev = shown.current;
    shown.current = step;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prev < 0 || reduced) {
      arts.forEach((a, i) => gsap.set(a, { autoAlpha: i === step ? 1 : 0 }));
      return;
    }
    const dir = step > prev ? 1 : -1;
    const parts = (a: HTMLElement) => ({
      meta: a.querySelector('.jmeta'), title: a.querySelector('.jtitle > span'), body: a.querySelector('.jbody'), bar: a.querySelector('.jbar')
    });
    const out = arts[prev], inn = arts[step];
    const o = parts(out), n = parts(inn);
    arts.forEach((a) => { if (a !== out && a !== inn) { gsap.killTweensOf(a); gsap.set(a, { autoAlpha: 0 }); } });
    gsap.killTweensOf([out, inn, o.meta, o.title, o.body, o.bar, n.meta, n.title, n.body, n.bar]);

    const tl = gsap.timeline();
    tl.to([o.meta, o.body], { y: -24 * dir, opacity: 0, duration: 0.35, ease: 'power2.in', stagger: 0.03 }, 0)
      .to(o.title, { yPercent: -110 * dir, duration: 0.4, ease: 'power3.in' }, 0)
      .to(o.bar, { scaleX: 0, transformOrigin: dir > 0 ? '100% 50%' : '0% 50%', duration: 0.35, ease: 'power2.in' }, 0)
      .set(out, { autoAlpha: 0 })
      .set(inn, { autoAlpha: 1 }, 0.2)
      .fromTo(n.meta, { y: 26 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.25)
      .fromTo(n.title, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.3)
      .fromTo(n.body, { y: 30 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.42)
      .fromTo(n.bar, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.9, ease: 'expo.out' }, 0.45);
    return () => { tl.kill(); };
  }, [step]);

  useEffect(() => {
    const el = root.current, cv = canvas.current;
    if (!el || !cv) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false, last = -1, lastReached = -1, routeP = 0;

    const apply = (p: number) => {
      routeP = Math.min(p / ROUTE_END, 1);
      scene.current?.setProgress(routeP);
      if (rail.current) rail.current.style.strokeDashoffset = String(1 - routeP);
      const passed = MARKS.filter((m) => routeP >= m - 0.005).length;
      const idx = Math.max(0, passed - 1);
      if (idx !== last) { last = idx; setStep(idx); }
      if (passed !== lastReached) { lastReached = passed; setReached(passed); }
    };

    // Load three.js only when the section comes near, and only if WebGL works.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || scene.current) return;
      io.disconnect();
      import('./journey-scene').then(({ createJourneyScene }) => {
        if (cancelled) return;
        try {
          scene.current = createJourneyScene(cv, { reduced });
          scene.current.setProgress(routeP);
        } catch { /* no WebGL: the text and rail still tell the story */ }
      });
    }, { rootMargin: '800px 0px' });
    io.observe(el);

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        p: 1, ease: 'none',
        onUpdate: () => apply(proxy.p),
        // refreshPriority -1: measured after the pinned Friction section above, whose spacer moves this one down.
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 1.2, refreshPriority: -1 }
      });
      // The drawing eases in as the section arrives.
      if (!reduced) gsap.fromTo(cv, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 15%', scrub: true, refreshPriority: -1 } });
    }, el);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 0);

    return () => {
      cancelled = true;
      window.clearTimeout(id);
      io.disconnect();
      ctx.revert();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section id="how" aria-labelledby="how-title">
      <div ref={root} className="relative" style={{ height: 'calc(100svh + 360vh)' }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label={t('sceneLabel')} />
          {/* Keeps the text clear of the drawing behind it */}
          <div aria-hidden className="journey-veil pointer-events-none absolute inset-0" />

          <div className="wrap relative flex h-full flex-col pb-[clamp(28px,7vh,72px)] pt-[clamp(96px,14vh,150px)]">
            <h2 id="how-title" className="display max-w-[12ch] text-[clamp(34px,4vw,56px)]">{t('title')}</h2>

            <div ref={texts} className="mt-auto grid max-w-[480px]">
              {steps.map((s, i) => (
                <article key={s.title} className={`jstep ${i === step ? 'on' : ''}`} aria-hidden={i !== step}>
                  <p className="jmeta m-0 text-[13px] font-semibold tracking-[0.02em] text-orange-deep">
                    {t('step')} 0{i + 1} <span className="text-faint">/ 0{steps.length}</span> · {s.meta}
                  </p>
                  <h3 className="jtitle display mt-3 text-[clamp(34px,3.8vw,56px)]"><span>{s.title}</span></h3>
                  <span aria-hidden className="jbar mt-4 block h-[2px] w-16 bg-orange" />
                  <p className="jbody m-0 mt-4 text-[15px] leading-[1.6] text-muted md:text-base">{s.body}</p>
                </article>
              ))}
            </div>

            {/* Vector progress rail: draws with the route; a node fills as each step is reached */}
            <div className="jrail absolute right-4 top-1/2 hidden -translate-y-1/2 sm:right-8 md:block" role="group" aria-label={t('progress')}>
              <svg className="absolute left-0 top-0 h-full w-[15px] overflow-visible" viewBox="0 0 15 100" preserveAspectRatio="none" aria-hidden>
                <line x1="7.5" y1="0" x2="7.5" y2="100" className="stroke-line" strokeWidth="1.5" />
                <line ref={rail} x1="7.5" y1="0" x2="7.5" y2="100" pathLength={1} strokeDasharray="1" strokeDashoffset="1" className="stroke-orange" strokeWidth="1.5" />
              </svg>
              <ol className="m-0 list-none p-0">
                {steps.map((s, i) => (
                  <li key={s.title} className={`jnode ${i < reached ? 'done' : ''} ${i === step ? 'on' : ''}`} style={{ top: `${MARKS[i] * 100}%` }}>
                    <span className="jdot" aria-hidden />
                    <span className="text-[12px] font-semibold text-faint">0{i + 1}</span>
                    <span className="jname">{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
