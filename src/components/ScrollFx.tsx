'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * All scroll-driven animation for the home page, in one place.
 * Content is fully visible without JavaScript; GSAP only adds motion on top.
 */
export default function ScrollFx() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const mm = gsap.matchMedia();
    const E = 'power3.out';

    const ctx = gsap.context(() => {
      // Friction: pinned, scrubbed story (desktop and tablet in landscape)
      mm.add('(min-width: 900px)', () => {
        const sec = document.getElementById('friction');
        if (!sec) return;
        const q = gsap.utils.selector(sec);
        gsap.set(q('.fw'), { opacity: 0.12 });
        // SVG attributes, not CSS: the CSS stroke-dashoffset came back as "1px" and jumped instead of easing.
        gsap.set(q('.draw'), { attr: { 'stroke-dasharray': 1, 'stroke-dashoffset': 1 } });
        gsap.set(q('.prog'), { attr: { 'stroke-dasharray': 1, 'stroke-dashoffset': 1 } });
        gsap.set(q('.hatch, .dim'), { opacity: 0 });
        gsap.set(q('.win'), { opacity: 0 });
        gsap.set(q('.cp'), { fill: '#FFFFFF', scale: 0.6, transformOrigin: '50% 50%' });
        gsap.set(q('.fnew'), { opacity: 0, y: 16 });
        gsap.set(q('.fold'), { color: '#1D1D1F' });
        gsap.set(q('.fbg'), { opacity: 0 });
        gsap.set(q('.pop2'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' });
        gsap.set(q('.tag'), { rotation: -18 });
        // Intro, once the section is pinned at the top: the headline colours in word by word and the drawing
        // draws itself over exactly the same stretch, so both start and finish together.
        const intro = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
          .to(q('.fw'), { opacity: 1, duration: 0.4, stagger: { amount: 1.1 } }, 0)
          .to(q('.fbg'), { opacity: 1, duration: 0.3 }, 0)
          .to(q('.draw'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.45, stagger: { amount: 1.05 } }, 0)
          .to(q('.hatch'), { opacity: 1, duration: 0.35 }, 1.15)
          .to(q('.dim'), { opacity: 1, duration: 0.35 }, 1.15);
        // Pinned: first the intro (its progress eased in, so the drawing starts gently), then the four rows
        // play out while the section holds still.
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=2900', scrub: 1, pin: true, anticipatePin: 1 } });
        tl.to(intro, { progress: 1, ease: 'power1.in', duration: 1.8 }, 0);
        q('.frow').forEach((row, i) => {
          const at = `s${i}`;
          tl.addLabel(at)
            .to(row.querySelector('.fold'), { color: '#8A8A85', duration: 0.3 }, at)
            .to(row.querySelector('.fnew'), { opacity: 1, y: 0, duration: 0.4 }, `${at}+=0.15`)
            .to(q('.prog'), { attr: { 'stroke-dashoffset': 1 - (i + 1) / 4 }, duration: 0.5 }, at)
            .to(q('.cp')[i], { fill: '#EB6A2C', scale: 1, duration: 0.3, ease: 'back.out(3)' }, `${at}+=0.35`)
            .to(q(`.w${i}`), { opacity: 1, duration: 0.25, stagger: 0.06 }, `${at}+=0.3`);
          if (i === 2) tl.to(q('.tag'), { opacity: 1, scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2)' }, `${at}+=0.2`);
        });
        tl.to(q('.kk'), { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' })
          .to(q('.badge'), { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '<0.1')
          .to({}, { duration: 0.4 });
      });

      // Hero: photo drifts as the frame scrolls away; the case card floats in on load
      const frame = document.querySelector('.hero-frame');
      if (frame) {
        gsap.fromTo(frame.querySelector('.hero-photo img'), { scale: 1.04, yPercent: 0 }, {
          scale: 1.12, yPercent: 4, ease: 'none', force3D: true,
          scrollTrigger: { trigger: frame, start: 'top 30%', end: 'bottom top', scrub: 1.2 }
        });
        gsap.from(frame.querySelector('.hero-card'), { y: 24, opacity: 0, duration: 1, delay: 0.4, ease: E });

        // The clip opens to the page padding as the frame's top rises to just under the header,
        // holds there briefly, then closes again as it scrolls away. --t: 1 = inset, 0 = open.
        // Only clip-path and the notch transforms change, so nothing is laid out again while scrolling.
        const stage = frame.parentElement as HTMLElement;
        const dock = () => (document.querySelector('header')?.getBoundingClientRect().height ?? 76) + 16;
        gsap.fromTo(stage, { '--t': 1 }, {
          '--t': 0, ease: 'sine.inOut',
          scrollTrigger: { trigger: frame, start: 0, end: () => `top ${dock()}px`, scrub: 1.2, invalidateOnRefresh: true }
        });
        gsap.fromTo(stage, { '--t': 0 }, {
          '--t': 1, ease: 'sine.inOut', immediateRender: false,
          scrollTrigger: { trigger: frame, start: () => `top ${dock() - window.innerHeight * 0.12}px`, end: 'bottom 35%', scrub: 1.2, invalidateOnRefresh: true }
        });
      }

      // Generic reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: E, scrollTrigger: { trigger: el, start: 'top 88%' } }));
      gsap.utils.toArray<HTMLElement>('[data-reveal-group="up"]').forEach((group) =>
        gsap.from(group.children, { y: 50, opacity: 0, duration: 0.9, stagger: 0.09, ease: E, scrollTrigger: { trigger: group, start: 'top 85%' } }));

      // Why Huurbaken: the statement rises line by line, then the second line's words fill in as you scroll.
      // Each row draws its hairline, then the number, title, text and icon dots follow.
      const why = document.getElementById('why');
      if (why) {
        const wq = gsap.utils.selector(why);
        gsap.from(wq('.why-eyebrow'), { y: 16, opacity: 0, duration: 0.8, ease: E, scrollTrigger: { trigger: why, start: 'top 85%' } });
        gsap.from(wq('.why-line > span'), { yPercent: 105, duration: 1.1, stagger: 0.12, ease: 'power4.out', scrollTrigger: { trigger: why, start: 'top 80%' } });
        gsap.fromTo(wq('.why-line2 .why-w'), { color: '#C4C1B8' }, {
          color: '#1D1D1F', stagger: 0.25, ease: 'none',
          scrollTrigger: { trigger: wq('.why-line2')[0], start: 'top 80%', end: 'top 40%', scrub: 0.8 }
        });
        wq('.why-row').forEach((row) => {
          const rq = gsap.utils.selector(row);
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } });
          tl.from(rq('.why-rule'), { scaleX: 0, duration: 1.2, ease: 'expo.out' });
          if (row.classList.contains('why-end')) return;
          tl.from(rq('.why-num > span'), { yPercent: 110, duration: 0.7, ease: 'power3.out' }, 0.1)
            .from(rq('.why-title'), { y: 28, opacity: 0, duration: 0.9, ease: E }, 0.15)
            .from(rq('.why-text'), { y: 22, opacity: 0, duration: 0.9, ease: E }, 0.25)
            .from(rq('.why-dots circle'), { scale: 0, duration: 0.45, stagger: { each: 0.03, from: 'random' }, ease: 'back.out(3)' }, 0.3);
        });
      }

      // Cases: the pinned slider runs its own ScrollTriggers (CasesSlider.tsx)

      // Photo band: lines rise, photo eases in
      const band = document.querySelector('.band');
      if (band) {
        gsap.from(band.querySelectorAll('.band-line > span'), { yPercent: 105, duration: 1, stagger: 0.1, ease: 'power4.out', scrollTrigger: { trigger: band, start: 'top 70%' } });
        gsap.fromTo(band, { scale: 0.94 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 30%', scrub: true } });
      }

      // Reviews: the whole page eases to matte black while the section holds the middle of the screen, and back.
      // A toggle with a timed tween, not a scrub: a scrub left the page half grey for most of the scroll.
      const dark = document.querySelector('[data-dark-section]');
      if (dark) {
        const LIGHT = { '--page-bg': '#F7F6F2', '--page-fg': '#1D1D1F' };
        const MATTE = { '--page-bg': '#121212', '--page-fg': '#F2F1EC' };
        gsap.set(root, LIGHT);
        const to = (v: typeof LIGHT) => gsap.to(root, { ...v, duration: 0.9, ease: 'power2.inOut', overwrite: true });
        ScrollTrigger.create({
          trigger: dark, start: 'top 55%', end: 'bottom 45%',
          onEnter: () => to(MATTE), onEnterBack: () => to(MATTE),
          onLeave: () => to(LIGHT), onLeaveBack: () => to(LIGHT)
        });
      }

      // FAQ
      if (document.getElementById('faq')) {
        gsap.from('#faq [data-faq-item]', { y: 48, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', stagger: 0.08, duration: 0.9, ease: E, scrollTrigger: { trigger: '#faq', start: 'top 70%' } });
        gsap.fromTo('#faq .faq-line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#faq', start: 'top 60%', end: 'bottom 75%', scrub: 0.6 } });
      }

      // Offer form
      if (document.getElementById('offer')) {
        const st = { trigger: '#offer', start: 'top 80%' };
        gsap.from('#offer .cf-wrap', { y: 80, scale: 0.94, opacity: 0, duration: 1.1, ease: E, scrollTrigger: st });
        gsap.from('#offer .cf-left > *', { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: E, delay: 0.2, scrollTrigger: st });
        gsap.from('#offer .cf-card', { y: 90, rotation: 2, opacity: 0, duration: 1.1, ease: E, delay: 0.25, scrollTrigger: st });
      }
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      mm.revert();
      ctx.revert();
      root.style.removeProperty('--page-bg');
      root.style.removeProperty('--page-fg');
      document.querySelector<HTMLElement>('.hero-stage')?.style.removeProperty('--t');
    };
  }, []);
  return null;
}
