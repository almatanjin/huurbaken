import { getTranslations } from 'next-intl/server';

type Review = { q: string; n: string; p: string };
const AVATAR = ['#DCE7F7', '#F8E1D6', '#DDE9DF', '#EFE3EE'];

function Card({ r, i, rating }: { r: Review; i: number; rating: string }) {
  const initials = r.n.split(' ').map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join('');
  return (
    <figure className="m-0 flex w-[280px] flex-none flex-col gap-3.5 rounded-[20px] bg-white p-5 text-ink sm:w-[320px]">
      <div role="img" aria-label={rating} className="tracking-[2px] text-orange">★★★★★</div>
      <blockquote className="m-0 text-sm">{r.q}</blockquote>
      <figcaption className="flex items-center gap-2.5 text-[13px]">
        <span className="grid h-[34px] w-[34px] place-items-center rounded-full font-semibold" style={{ background: AVATAR[i % 4] }} aria-hidden>{initials}</span>
        <span><strong className="font-semibold">{r.n}</strong><br /><span className="text-muted">{r.p}</span></span>
      </figcaption>
    </figure>
  );
}

export default async function Reviews() {
  const t = await getTranslations('reviews');
  const items = t.raw('items') as Review[];
  const row1 = [...items, ...items];
  const row2 = [...items.slice(2), ...items.slice(0, 2), ...items.slice(2), ...items.slice(0, 2)];
  return (
    <section id="reviews" className="overflow-hidden py-24 md:py-32" aria-labelledby="reviews-title" data-dark-section>
      <h2 id="reviews-title" aria-label={t('title')} className="display wrap mx-auto mb-10 text-center text-[clamp(22px,7vw,40px)] leading-[1.05] md:mb-14 md:text-[clamp(40px,4.4vw,64px)]" data-reveal="up">
        <span aria-hidden className="block whitespace-nowrap">{t('line1')}</span>
        <span aria-hidden className="block whitespace-nowrap">{t('line2')}</span>
      </h2>
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 overflow-hidden">
        <div className="mq">{row1.map((r, i) => <Card key={`a${i}`} r={r} i={i} rating={t('rating')} />)}</div>
        <div className="mq r" aria-hidden>{row2.map((r, i) => <Card key={`b${i}`} r={r} i={i + 2} rating={t('rating')} />)}</div>
      </div>
    </section>
  );
}
