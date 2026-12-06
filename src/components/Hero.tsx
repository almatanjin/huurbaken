import { getTranslations } from 'next-intl/server';
import { ArrowIcon } from './icons';
import VoxelStage from './VoxelStage';

export default async function Hero() {
  const t = await getTranslations('hero');
  return (
    <section id="top" className="wrap pb-20 pt-10 md:pb-24 md:pt-12" aria-labelledby="hero-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-9">
        <h1 id="hero-title" className="display min-w-0 flex-[1_1_640px] text-[clamp(44px,6.6vw,95px)]">
          <span className="hero-line"><span>{t('line1')}</span></span>
          <span className="hero-line"><span>{t('line2')}</span></span>
        </h1>
        <p className="m-0 max-w-[340px] flex-[0_1_340px] text-muted">{t('intro')}</p>
      </div>

      <div className="hero-frame relative h-[clamp(520px,46vw,640px)] overflow-hidden rounded-[22px] bg-gradient-to-b from-[#8fb4dc] to-[#cfe0ef] sm:rounded-[28px]">
        <VoxelStage label={t('sceneLabel')} />
        <div className="notch left-1/2 top-0 hidden h-9 w-[clamp(120px,18%,260px)] -translate-x-1/2 rounded-b-3xl sm:block" aria-hidden />
        <div className="notch bottom-0 left-0 w-full rounded-tr-[28px] pr-3 pt-3 sm:w-[min(440px,92%)] sm:pr-[18px] sm:pt-[18px]">
          <form action="#offer" className="flex flex-col gap-3 rounded-[22px] bg-white p-5" data-hero-form>
            <div className="flex items-center justify-between gap-3">
              <strong className="text-[17px] font-medium">{t('formTitle')}</strong>
              <span className="text-xs text-muted">{t('formNote')}</span>
            </div>
            <div className="flex items-end gap-2">
              <label className="fld flex-1 text-xs">
                {t('postcodeLabel')}
                <input name="postcode" placeholder={t('postcodePlaceholder')} autoComplete="postal-code" className="!h-[46px]" />
              </label>
              <a href="#offer" className="pill o">{t('start')}<span className="ic"><ArrowIcon /></span></a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
