'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type SlideCase = {
  name: string;
  pills: string[];
  alt: string;
  photo: string | null;
  credit: string;
  showLabel: string;
};

type LenisLike = { scrollTo: (y: number, o?: { duration?: number }) => void };

/**
 * "Track record" slider: a 100vh stage sticks while the section scrolls past.
 * The scroll drives a strip of thumbnails sideways; the thumbnail nearest the centre lifts
 * and its property fills the stage. GSAP scales the stage up as it arrives and down as it leaves.
 */
export default function CasesSlider({ items, photoBy }: { items: SlideCase[]; photoBy: string }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const n = items.length;

  useEffect(() => {
    const el = root.current, stg = stage.current, trk = track.current;
    if (!el || !stg || !trk) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const thumbs = Array.from(trk.children) as HTMLElement[];
    const moveX = gsap.quickTo(trk, 'x', { duration: reduce ? 0 : 0.7, ease: 'power3.out' });

    // Strip position for a scroll progress p (0..1): it starts with the first thumbnail in the
    // middle of the viewport and slides so the active one always sits in the middle.
    let step = 0, centreOffset = 0;
    const measure = () => {
      const a = thumbs[0].getBoundingClientRect(), b = thumbs[1]?.getBoundingClientRect();
      step = b ? b.left - a.left : a.width;
      centreOffset = window.innerWidth / 2 - (a.left - (gsap.getProperty(trk, 'x') as number) + a.width / 2);
    };
    const update = (p: number) => {
      const exact = p * (n - 1);
      moveX(centreOffset - exact * step);
      const idx = Math.round(exact);
      if (idx !== activeRef.current) { activeRef.current = idx; setActive(idx); }
    };

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el, start: 'top top', end: 'bottom bottom', refreshPriority: -1,
        onRefresh: (self) => { measure(); update(self.progress); },
        onUpdate: (self) => update(self.progress)
      });

      // refreshPriority -1: measured after the pinned sections above, whose spacers move this one down.
      // Scale up on the way in, scale down on the way out (desktop and tablet, as on the reference).
      if (!reduce) {
        mm.add('(min-width: 768px)', () => {
          gsap.fromTo(stg, { scale: 0.3, borderRadius: 42 }, {
            scale: 1, borderRadius: 0, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1, refreshPriority: -1 }
          });
          gsap.fromTo(stg, { scale: 1, borderRadius: 0 }, {
            scale: 0.7, borderRadius: 42, ease: 'power2.out', immediateRender: false,
            scrollTrigger: { trigger: el, start: 'bottom bottom', end: 'bottom top', scrub: 1, refreshPriority: -1 }
          });
        });
      }
    }, el);
    // The Friction section above pins itself (adding scroll length) after this runs: measure again once it has.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 0);
    return () => { window.clearTimeout(id); mm.revert(); ctx.revert(); };
  }, [n]);

  // Clicking a thumbnail scrolls to the point where it is the active one.
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const y = top + (n > 1 ? (i / (n - 1)) * range : 0);
    const lenis = (globalThis as unknown as { __lenis?: LenisLike }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <div ref={root} className="cases-scroll relative" style={{ height: `calc(100svh + ${n * 34}vh)` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={stage} className="cases-stage absolute inset-0 overflow-hidden bg-ink will-change-transform">
          {items.map((c, i) => (
            <article key={c.name} className={`cases-slide ${i === active ? 'on' : ''}`} aria-hidden={i !== active}>
              {c.photo && <Image src={c.photo} alt={c.alt} fill sizes="100vw" priority={i === 0} className="object-cover" />}
              {/* Even darkening, plus a stronger band at the top where the name and chips sit */}
              <div aria-hidden className="absolute inset-0 bg-[rgb(15_17_20/0.28)]" />
              <div aria-hidden className="absolute inset-x-0 top-0 h-[65%] bg-gradient-to-b from-[rgb(12_13_15/0.72)] via-[rgb(12_13_15/0.35)] to-transparent" />
              <div className="wrap relative pt-[clamp(110px,17vh,180px)] text-white">
                <h3 className="display text-[clamp(44px,6.2vw,104px)] [text-shadow:0_2px_24px_rgb(0_0_0/0.35)]">{c.name}</h3>
                <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
                  {c.pills.map((p) => (
                    <li key={p} className="rounded-full border border-white/25 bg-[rgb(12_13_15/0.45)] px-3.5 py-2 text-[13px] font-medium leading-none text-white shadow-[0_1px_2px_rgb(0_0_0/0.25)] backdrop-blur-md">{p}</li>
                  ))}
                </ul>
              </div>
              {c.credit && <p className="absolute bottom-3 right-4 m-0 text-[11px] text-white/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">{photoBy}: {c.credit}</p>}
            </article>
          ))}
        </div>

        <div ref={track} className="cases-track absolute left-0 flex gap-2 pl-4 will-change-transform sm:pl-8 min-[1600px]:pl-[calc((100vw-1600px)/2+2rem)]">
          {items.map((c, i) => (
            <button
              key={c.name}
              type="button"
              onClick={() => go(i)}
              aria-label={c.showLabel}
              aria-pressed={i === active}
              className={`cases-thumb ${i === active ? 'on' : ''}`}
            >
              {c.photo && <Image src={c.photo} alt="" fill sizes="270px" className="object-cover" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
