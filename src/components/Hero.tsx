import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ArrowIcon } from './icons';
import heroPhoto from '../../public/images/hero-building.jpg';

export default async function Hero() {
  const t = await getTranslations('hero');
  return (
    <section id="top" className="wrap pb-16 pt-10 md:pb-24 md:pt-16 lg:pt-20" aria-labelledby="hero-title">
      <div className="mb-10 flex flex-col items-center gap-5 text-center md:mb-14 md:gap-6">
        <h1 id="hero-title" className="display min-w-0 text-[clamp(32px,4.6vw,80px)] leading-[1.02] tracking-[-0.035em] lg:[&_.hero-line]:whitespace-nowrap">
          <span className="hero-line"><span>{t('line1')}</span></span>
          <span className="hero-line"><span>{t('line2')}</span></span>
        </h1>
        <p className="m-0 max-w-[560px] text-[15px] leading-[1.6] text-muted md:text-base">{t('intro')}</p>
      </div>

      {/* The photo is clipped to a resting inset; ScrollFx opens the clip to the page padding and back (via --t).
          Only the clip animates, so the photo, card and layout never move. */}
      <div className="hero-stage">
        <div className="hero-frame relative h-[60vh] md:h-[90vh] md:min-h-[480px]">
          <div className="hero-photo absolute inset-0 overflow-hidden">
            <Image
              src={heroPhoto}
              alt={t('photoAlt')}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1600px) 1600px, 100vw"
              className="object-cover object-[30%_40%]"
            />
          </div>

          {/* Notches cut into the frame, each with rounded inner corners */}
          <span className="slot slot-top" aria-hidden />
          <span className="slot slot-left top-[72%]" aria-hidden />
          <span className="slot slot-right top-[72%]" aria-hidden />

          {/* Case card */}
          <div className="hero-card absolute bottom-4 left-4 right-4 flex flex-col gap-2 rounded-2xl p-4 text-white sm:bottom-auto sm:left-[calc(var(--rest)+11%)] sm:right-auto sm:top-[52%] sm:w-[clamp(240px,20vw,300px)]">
            <strong className="text-[15px] font-medium leading-tight sm:text-base">{t('cardTitle')}</strong>
            <p className="m-0 text-[12.5px] leading-[1.45] text-white/85">{t('cardText')}</p>
            <a href="#cases" className="pill o sm mt-1 w-full justify-between">
              {t('cardCta')}
              <span className="ic"><ArrowIcon /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
