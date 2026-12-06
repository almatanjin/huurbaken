import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ArrowIcon, PhoneIcon } from './icons';
import { SITE } from '@/lib/site';
import bandPhoto from '../../public/images/home.jpg';

/**
 * Photo band: new owners with their keys (Pexels, by Thirdman; docs/photo-credits.md).
 * Their faces sit in the upper half of the photo, so the headline and buttons sit at the bottom.
 */
export default async function Band() {
  const t = await getTranslations('band');
  return (
    <section className="wrap pb-24 md:pb-32" aria-labelledby="band-title">
      {/* .band scales in (ScrollFx). The notches sit outside the rounded clip: inside it, the clip's
          anti-aliased top edge let the dark background show through as a hairline above them. */}
      <div className="band relative">
        <div className="relative flex h-[60vh] md:h-[90vh] md:min-h-[520px] flex-col items-center justify-end overflow-hidden rounded-[22px] bg-ink px-5 pb-10 sm:rounded-[28px] sm:pb-14">
          <Image
            src={bandPhoto}
            alt={t('photoAlt')}
            fill
            placeholder="blur"
            sizes="(min-width: 1600px) 1600px, 100vw"
            className="object-cover object-[55%_0%]"
          />
          {/* Dark at the bottom behind the text, clear over the faces */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(12_13_15/0.78)_0%,rgb(12_13_15/0.45)_28%,rgb(12_13_15/0)_58%)]" />

          <h2 id="band-title" className="display relative text-center text-[clamp(38px,6vw,88px)] text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.3)]">
            <span className="band-line block overflow-hidden"><span className="block">{t('line1')}</span></span>
            <span className="band-line block overflow-hidden"><span className="block">{t('line2')}</span></span>
          </h2>
          <div className="relative mt-6 flex flex-wrap justify-center gap-2.5">
            <a href={SITE.phoneHref} className="pill g">{t('call')}<span className="ic"><PhoneIcon /></span></a>
            <a href="#offer" className="pill w">{t('offer')}<span className="ic"><ArrowIcon /></span></a>
          </div>
        </div>
        <div className="notch left-[8%] -top-0.5 z-[1] hidden h-[calc(2.5rem+2px)] w-[18%] rounded-b-[26px] sm:block" aria-hidden />
        <div className="notch right-[8%] -top-0.5 z-[1] hidden h-[calc(2.5rem+2px)] w-[18%] rounded-b-[26px] sm:block" aria-hidden />
      </div>
    </section>
  );
}
