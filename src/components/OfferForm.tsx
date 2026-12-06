'use client';

import { useId, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowIcon, BackIcon, CheckIcon } from './icons';
import { CONDITIONS, LEASE_TYPES, PROPERTY_TYPES, RENT_TYPES, validateStep, type ErrorCode, type LeadInput, type Step } from '@/lib/lead';

const TYPE_ICONS = [
  'M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5',
  'M5 21V4h10v17M15 9h4v12M3 21h18M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1',
  'M2 21h20M4 21v-7l4-3 4 3v7M12 21V10l5-4 5 4v11',
  'M4 21V9h16v12M4 9l2-5h12l2 5M9 21v-5h6v5M7 12h2M15 12h2'
];
const COND_ICONS = [
  'M5 12.5l4.5 4.5L19 7.5',
  'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.5-.5-.5-2.5z',
  'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01'
];

type Errors = Partial<Record<keyof LeadInput, ErrorCode>>;

export default function OfferForm() {
  const t = useTranslations('form');
  const locale = useLocale() as 'nl' | 'en';
  const uid = useId();
  const names = t.raw('steps') as string[];
  const [step, setStep] = useState<Step>(1);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [data, setData] = useState<LeadInput>({
    propertyType: 'home', postcode: '', houseNumber: '', units: '', rent: '', tenants: '',
    leaseType: 'indefinite', rentType: 'free', condition: 'good', notes: '',
    name: '', email: '', phone: '', consent: false, locale, company: ''
  });

  const set = <K extends keyof LeadInput>(key: K, value: LeadInput[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const goNext = async (e?: FormEvent) => {
    e?.preventDefault();
    const found = validateStep(step, data);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (step < 4) { setStep((s) => (s + 1) as Step); return; }
    setStatus('sending');
    try {
      const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, locale }) });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setStep(1); setStatus('idle'); setErrors({});
    setData((d) => ({ ...d, postcode: '', houseNumber: '', units: '', rent: '', tenants: '', notes: '', name: '', email: '', phone: '', consent: false }));
  };

  const field = (key: keyof LeadInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, className = 'flex-[1_1_140px]') => {
    const id = `${uid}-${key}`;
    const err = errors[key];
    return (
      <div className={`fld ${className}`}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          name={key}
          value={String(data[key] ?? '')}
          onChange={(e) => set(key, e.target.value as never)}
          aria-invalid={err ? 'true' : undefined}
          aria-describedby={err ? `${id}-err` : undefined}
          {...props}
        />
        {err && <span id={`${id}-err`} className="ferr">{t(`errors.${err}`)}</span>}
      </div>
    );
  };

  const options = (label: string, key: 'propertyType' | 'condition', values: readonly string[], labels: string[], icons: string[]) => (
    <div className="flex flex-col gap-2.5">
      <p id={`${uid}-${key}-label`} className="m-0 text-[13px] text-muted">{label}</p>
      <div role="radiogroup" aria-labelledby={`${uid}-${key}-label`} className="grid grid-cols-1 gap-2.5 xs:grid-cols-2">
        {values.map((v, i) => {
          const on = data[key] === v;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              className="opt"
              onClick={() => set(key, v as never)}
              onKeyDown={(e) => {
                const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
                if (!dir) return;
                e.preventDefault();
                const nextI = (i + dir + values.length) % values.length;
                set(key, values[nextI] as never);
                (e.currentTarget.parentElement?.children[nextI] as HTMLElement | undefined)?.focus();
              }}
            >
              <span className="opt-ic">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={icons[i]} /></svg>
              </span>
              <span>{labels[i]}</span>
              <span className="opt-ck" aria-hidden><CheckIcon /></span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const select = (key: 'leaseType' | 'rentType', label: string, values: readonly string[], labels: string[]) => (
    <div className="fld">
      <label htmlFor={`${uid}-${key}`}>{label}</label>
      <select id={`${uid}-${key}`} value={data[key]} onChange={(e) => set(key, e.target.value as never)}>
        {values.map((v, i) => <option key={v} value={v}>{labels[i]}</option>)}
      </select>
    </div>
  );

  return (
    <section id="offer" aria-labelledby={`${uid}-title`} className="wrap pb-24 md:pb-36">
      <div className="cf-wrap relative flex flex-wrap items-stretch gap-[clamp(32px,5vw,80px)] overflow-clip rounded-[28px] bg-ink p-5 text-paper sm:rounded-[36px] sm:p-[clamp(28px,4.5vw,72px)]">
        <span className="cf-glow" aria-hidden />
        <div className="cf-left relative flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          <p className="eyebrow text-orange">{t('eyebrow')}</p>
          <h2 id={`${uid}-title`} className="display text-[clamp(36px,4.4vw,68px)]">{t('title')}</h2>
          <p className="m-0 max-w-[420px] text-paper/65">{t('intro')}</p>
          <ol className="m-0 mt-3 hidden list-none flex-col gap-3.5 p-0 sm:flex" aria-hidden>
            {names.map((n, i) => (
              <li key={n} className={`cf-s ${step === i + 1 && status !== 'sent' ? 'on' : step > i + 1 || status === 'sent' ? 'done' : ''}`}>
                <span className="sdot">{i + 1}</span>{n}
              </li>
            ))}
          </ol>
          <p className="m-0 mt-auto pt-5 text-[13px] text-paper/50">{t('assurance')}</p>
        </div>

        <div className="cf-card relative flex min-h-[520px] min-w-0 flex-[1.2_1_440px] flex-col gap-[18px] rounded-[22px] bg-paper p-5 text-ink sm:rounded-[26px] sm:p-[clamp(22px,3vw,36px)]">
          {status === 'sent' ? (
            <div className="cf-step my-auto items-center text-center" role="status">
              <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
                <circle cx="42" cy="42" r="38" fill="none" stroke="#EB6A2C" strokeWidth="3" pathLength={1} className="dr" />
                <path d="M27 43l10 10 20-21" fill="none" stroke="#1D1D1F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="dr d2" />
              </svg>
              <h3 className="display mt-2 text-[34px]">{t('thanks')}</h3>
              <p className="m-0 max-w-[320px] text-muted">{t('thanksText')}</p>
              <button type="button" className="pill l" onClick={reset}>{t('again')}<span className="ic"><ArrowIcon /></span></button>
            </div>
          ) : (
            <form noValidate onSubmit={goNext} className="flex flex-1 flex-col gap-[18px]">
              <div className="flex items-baseline justify-between text-[13px] font-medium">
                <span><span>{t('stepOf', { step })}</span> · {names[step - 1]}</span>
                <span className="text-faint" aria-hidden>{step * 25}%</span>
              </div>
              <div className="cf-bar" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} aria-label={t('stepOf', { step })}>
                <span style={{ width: `${step * 25}%` }} />
              </div>

              {step === 1 && (
                <div className="cf-step" key="s1">
                  {options(t('propertyType'), 'propertyType', PROPERTY_TYPES, t.raw('types') as string[], TYPE_ICONS)}
                  <div className="flex flex-wrap gap-2.5">
                    {field('postcode', t('postcode'), { placeholder: '1017 AB', autoComplete: 'postal-code' })}
                    {field('houseNumber', t('houseNumber'), { placeholder: '24' }, 'flex-[1_1_100px]')}
                    {field('units', t('units'), { placeholder: '1', inputMode: 'numeric' }, 'flex-[1_1_80px]')}
                  </div>
                </div>
              )}
              {step === 2 && (
                <div className="cf-step" key="s2">
                  <div className="flex flex-wrap gap-2.5">
                    {field('rent', t('rent'), { placeholder: '2450', inputMode: 'decimal' }, 'flex-[1_1_180px]')}
                    {field('tenants', t('tenants'), { placeholder: '3', inputMode: 'numeric' })}
                  </div>
                  {select('leaseType', t('leaseType'), LEASE_TYPES, t.raw('leaseOptions') as string[])}
                  {select('rentType', t('rentType'), RENT_TYPES, t.raw('rentOptions') as string[])}
                </div>
              )}
              {step === 3 && (
                <div className="cf-step" key="s3">
                  {options(t('condition'), 'condition', CONDITIONS, t.raw('conditions') as string[], COND_ICONS)}
                  <div className="fld">
                    <label htmlFor={`${uid}-notes`}>{t('notes')}</label>
                    <textarea id={`${uid}-notes`} value={data.notes} maxLength={1000} placeholder={t('notesPlaceholder')} onChange={(e) => set('notes', e.target.value)} />
                  </div>
                </div>
              )}
              {step === 4 && (
                <div className="cf-step" key="s4">
                  <div className="flex flex-wrap gap-2.5">
                    {field('name', t('name'), { autoComplete: 'name' }, 'flex-[1_1_100%]')}
                    {field('email', t('email'), { type: 'email', autoComplete: 'email', placeholder: 'you@email.nl' }, 'flex-[1_1_200px]')}
                    {field('phone', t('phone'), { type: 'tel', autoComplete: 'tel', placeholder: '06 12345678' }, 'flex-[1_1_160px]')}
                  </div>
                  {/* Honeypot for bots: hidden from people and assistive tech */}
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" value={data.company} onChange={(e) => set('company', e.target.value)} />
                  <label className="chk">
                    <input id={`${uid}-consent`} type="checkbox" checked={data.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={errors.consent ? 'true' : undefined} aria-describedby={errors.consent ? `${uid}-consent-err` : undefined} />
                    <span className="box" aria-hidden><CheckIcon /></span>
                    <span>{t('consent')}</span>
                  </label>
                  {errors.consent && <span id={`${uid}-consent-err`} className="ferr">{t('errors.consent')}</span>}
                </div>
              )}

              {status === 'error' && <p role="alert" className="ferr m-0">{t('errors.server')}</p>}

              <div className="mt-auto flex items-center justify-between gap-2.5 pt-2">
                {step > 1 ? (
                  <button type="button" className="pill l back shrink-0 max-[479px]:p-[5px]" onClick={() => { setErrors({}); setStep((s) => (s - 1) as Step); }}>
                    <span className="ic"><BackIcon /></span><span className="max-[479px]:sr-only">{t('back')}</span>
                  </button>
                ) : <span />}
                <button type="submit" className="pill o min-w-0 whitespace-normal text-left leading-tight" disabled={status === 'sending'}>
                  {status === 'sending' ? t('sending') : step < 4 ? t('next', { name: names[step].toLowerCase() }) : t('submit')}
                  <span className="ic"><ArrowIcon /></span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
