import { Fragment } from 'react';
import { getTranslations } from 'next-intl/server';

// Dot-matrix icons, drawn as circle centres on a 44px grid
const DOTS: [number, number, number?][][] = [
  [[6, 6], [16, 6], [26, 6], [6, 16], [16, 16], [26, 16], [36, 16], [6, 26], [16, 26], [6, 36]],
  [[22, 4], [22, 13], [22, 31], [22, 40], [4, 22], [13, 22], [31, 22], [40, 22], [22, 22, 3], [10, 10], [34, 34], [34, 10], [10, 34]],
  [[6, 8], [16, 8], [26, 8], [36, 8], [6, 18], [16, 18], [26, 18], [36, 18], [6, 28], [16, 28], [26, 28], [36, 28]],
  [[22, 6], [14, 14], [30, 14], [6, 22], [22, 22], [38, 22], [14, 30], [30, 30], [22, 38]]
];

/**
 * "Where certainty meets a fair price": an editorial list. A large two-line statement, then one row per
 * promise between hairlines. ScrollFx animates the lines in; hover states are plain CSS (globals.css, .why-*).
 */
export default async function Why() {
  const t = await getTranslations('why');
  const items = t.raw('items') as { title: string; text: string }[];
  // Spaces sit between the spans: a trailing space inside an inline-block collapses
  const words = (s: string) => s.split(' ').map((w, i) => (
    <Fragment key={i}>{i > 0 && ' '}<span className="why-w inline-block">{w}</span></Fragment>
  ));
  return (
    <section id="why" className="wrap pb-24 md:pb-36" aria-labelledby="why-title">
      <p className="why-eyebrow m-0 mb-6 flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.02em] text-muted md:mb-8">
        <span aria-hidden className="h-2 w-2 rounded-full bg-orange" />
        {t('eyebrow')}
      </p>
      <h2 id="why-title" aria-label={t('title')} className="display m-0 text-[clamp(42px,6.6vw,108px)] leading-[1] tracking-[-0.04em]">
        <span aria-hidden className="why-line block overflow-hidden pb-[0.08em]"><span className="block">{words(t('line1'))}</span></span>
        <span aria-hidden className="why-line why-line2 block overflow-hidden pb-[0.08em]"><span className="block">{words(t('line2'))}</span></span>
      </h2>

      <ol className="why-list m-0 mt-14 list-none p-0 md:mt-24">
        {items.map((it, i) => (
          <li key={it.title} className="why-row group relative">
            <span aria-hidden className="why-rule" />
            <span aria-hidden className="why-hover" />
            <div className="grid grid-cols-[48px_1fr] gap-x-4 gap-y-3 py-8 md:grid-cols-[88px_minmax(0,5fr)_minmax(0,6fr)_56px] md:items-start md:gap-x-8 md:py-12">
              <span className="why-num block overflow-hidden text-[13px] font-semibold tabular-nums text-faint md:pt-2.5">
                <span className="block">0{i + 1}</span>
              </span>
              <h3 className="why-title m-0 text-[clamp(26px,2.6vw,40px)] font-normal leading-[1.1] tracking-[-0.02em]">{it.title}</h3>
              <p className="why-text col-start-2 m-0 max-w-[46ch] text-[15px] leading-[1.6] text-muted md:col-start-3 md:pt-1.5 md:text-[17px]">{it.text}</p>
              <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden className="why-dots hidden justify-self-end md:block">
                {DOTS[i].map(([cx, cy, r = 2], k) => <circle key={k} cx={cx} cy={cy} r={r} style={{ ['--k' as string]: k }} />)}
              </svg>
            </div>
          </li>
        ))}
        <li aria-hidden className="why-row why-end relative"><span className="why-rule" /></li>
      </ol>
    </section>
  );
}
