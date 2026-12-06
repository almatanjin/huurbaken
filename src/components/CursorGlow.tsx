'use client';

import { useEffect, useRef } from 'react';

/** A soft gradient that follows the mouse with a little lag, plus a small dot that tracks it exactly. */
export default function CursorGlow() {
  const blob = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    let mx = -999, my = -999, bx = -999, by = -999, raf = 0, shown = false;
    const show = (v: boolean) => {
      if (shown === v) return; shown = v;
      for (const el of [blob.current, dot.current]) if (el) el.style.opacity = v ? '1' : '0';
    };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (bx === -999) { bx = mx; by = my; } show(true); };
    const leave = () => show(false);
    const tick = () => {
      bx += (mx - bx) * 0.1; by += (my - by) * 0.1;
      if (blob.current) blob.current.style.transform = `translate3d(${bx}px,${by}px,0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px,${my}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <div ref={blob} className="cursor-blob" aria-hidden />
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
