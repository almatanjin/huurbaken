import { getTranslations } from 'next-intl/server';

const BG = ['#DCE7F7', '#F8E1D6', '#DDE9DF', '#EFE3EE'];
// Dot-matrix icons, drawn as circle centres on a 44px grid
const DOTS: [number, number, number?][][] = [
  [[6, 6], [16, 6], [26, 6], [6, 16], [16, 16], [26, 16], [36, 16], [6, 26], [16, 26], [6, 36]],
  [[22, 4], [22, 13], [22, 31], [22, 40], [4, 22], [13, 22], [31, 22], [40, 22], [22, 22, 3], [10, 10], [34, 34], [34, 10], [10, 34]],
  [[6, 8], [16, 8], [26, 8], [36, 8], [6, 18], [16, 18], [26, 18], [36, 18], [6, 28], [16, 28], [26, 28], [36, 28]],
  [[22, 6], [14, 14], [30, 14], [6, 22], [22, 22], [38, 22], [14, 30], [30, 30], [22, 38]]
];

export default async function Why() {
  const t = await getTranslations('why');
  const items = t.raw('items') as { title: string; text: string }[];
  return (
    <section id="why" className="wrap pb-24 md:pb-32" aria-labelledby="why-title">
      <h2 id="why-title" className="display mx-auto mb-12 max-w-[14ch] text-center text-[clamp(34px,4vw,56px)]" data-reveal="up">{t('title')}</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2 lg:grid-cols-4" data-reveal-group="up">
        {items.map((it, i) => (
          <li key={it.title} className="flex min-h-[240px] flex-col justify-between rounded-3xl p-6 sm:min-h-[280px]" style={{ background: BG[i] }}>
            <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden fill="#1D1D1F" className="why-dots">
              {DOTS[i].map(([cx, cy, r = 2], k) => <circle key={k} cx={cx} cy={cy} r={r} />)}
            </svg>
            <div>
              <h3 className="mb-1.5 mt-6 text-[22px] font-normal">{it.title}</h3>
              <p className="m-0 text-sm text-muted">{it.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
