import { getTranslations } from 'next-intl/server';
import { ArrowIcon, PhoneIcon } from './icons';
import { SITE } from '@/lib/site';

export default async function Band() {
  const t = await getTranslations('band');
  return (
    <section className="wrap pb-24 md:pb-32" aria-labelledby="band-title">
      <div className="band relative flex min-h-[460px] flex-col items-center overflow-hidden rounded-[22px] bg-gradient-to-b from-[#8fb4dc] to-[#cfe0ef] px-5 pt-24 sm:min-h-[560px] sm:rounded-[28px] sm:pt-28">
        <div className="notch left-[8%] top-0 hidden h-10 w-[18%] rounded-b-[26px] sm:block" aria-hidden />
        <div className="notch right-[8%] top-0 hidden h-10 w-[18%] rounded-b-[26px] sm:block" aria-hidden />
        <h2 id="band-title" className="display relative text-center text-[clamp(38px,6vw,88px)] text-white">
          <span className="band-line block overflow-hidden"><span className="block">{t('line1')}</span></span>
          <span className="band-line block overflow-hidden"><span className="block">{t('line2')}</span></span>
        </h2>
        <div className="relative mt-6 flex flex-wrap justify-center gap-2.5">
          <a href={SITE.phoneHref} className="pill g">{t('call')}<span className="ic"><PhoneIcon /></span></a>
          <a href="#offer" className="pill w">{t('offer')}<span className="ic"><ArrowIcon /></span></a>
        </div>
      </div>
    </section>
  );
}
