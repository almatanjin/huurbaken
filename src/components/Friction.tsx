import { getTranslations } from 'next-intl/server';

const INK = '#1D1D1F', O = '#EB6A2C';
const X0 = 140, X1 = 380, TOP = 112, GL = 404;
const COLS = [156, 200, 244, 288, 332];
// Which stage (0-3) lights each window, floor by floor; null stays dark.
const STAGE: (number | null)[][] = [
  [0, null, 1, null, 2], [null, 3, null, 0, null], [1, null, 2, null, 3], [null, 0, null, 1, null], [2, null, 3, null, 0]
];
const TRACK_X = [155, 225, 295, 365];

type Row = { old: string; new: string };

export default async function Friction() {
  const t = await getTranslations('friction');
  const rows = t.raw('rows') as Row[];
  const track = t.raw('track') as string[];
  const words = t('heading').split(' ');

  const draw = { className: 'draw', pathLength: 1, fill: 'none', stroke: INK } as const;
  const lines: { d: string; w: number }[] = [
    { d: `M${X0} ${GL}V${TOP}H${X1}V${GL}`, w: 1.3 },
    { d: `M${X0 - 6} ${TOP}H${X1 + 6}M${X0 - 6} ${TOP - 6}H${X1 + 6}V${TOP}M${X0 - 6} ${TOP - 6}V${TOP}`, w: 1.3 },
    { d: `M196 ${TOP - 6}V${TOP - 40}H324V${TOP - 6}M190 ${TOP - 40}H330`, w: 1.3 },
    { d: `M214 ${TOP - 34}h30v24h-30zM276 ${TOP - 34}h30v24h-30z`, w: 0.9 },
    ...[1, 2, 3, 4, 5].map((i) => ({ d: `M${X0} ${TOP + i * 48}H${X1}`, w: 0.9 }))
  ];
  const windows: { x: number; y: number; stage: number | null }[] = [];
  for (let f = 0; f < 5; f++) {
    const y = TOP + 10 + f * 48;
    COLS.forEach((x, c) => {
      windows.push({ x, y, stage: STAGE[f][c] });
      lines.push({ d: `M${x} ${y}h32v32h-32zM${x + 16} ${y}v32M${x} ${y + 20}h32`, w: 0.9 });
    });
    if (f === 1 || f === 3) lines.push({ d: `M${COLS[1] - 6} ${y + 34}h44M${COLS[3] - 6} ${y + 34}h44`, w: 0.9 });
  }
  const gy = TOP + 5 * 48;
  lines.push({ d: `M${X0 + 10} ${GL}V${gy + 10}H${X1 - 10}V${GL}`, w: 1.3 });
  lines.push({ d: [172, 204, 316, 348].map((x) => `M${x} ${gy + 10}V${GL}`).join('') + `M${X0 + 10} ${gy + 22}H${X1 - 10}`, w: 0.9 });
  lines.push({ d: `M236 ${GL}V${gy + 16}H284V${GL}M228 ${gy + 14}H292`, w: 1.3 });
  lines.push({ d: `M60 ${GL}H460`, w: 2.2 });

  return (
    <section id="friction" className="wrap flex min-h-[min(100svh,960px)] flex-wrap items-center gap-x-[clamp(32px,5vw,80px)] gap-y-10 py-16 md:py-12" aria-labelledby="friction-title">
      <div className="w-full max-w-[600px] md:flex-[1_1_420px]">
        <h2 id="friction-title" className="display text-[clamp(34px,4.2vw,64px)]">
          {words.map((w, i) => (
            <span key={i}><span className="fw inline-block">{w}</span>{i < words.length - 1 ? ' ' : ''}</span>
          ))}
        </h2>
        <ol className="frows">
          {rows.map((r, i) => (
            <li key={r.old} className="frow">
              <span className="fnum" aria-hidden>0{i + 1}</span>
              <span className="fold">{r.old}</span>
              <span className="fnew">{r.new}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex w-full justify-center md:flex-[1_1_440px]">
        <svg viewBox="0 0 520 520" overflow="visible" role="img" aria-label={t('drawingLabel')} className="block max-h-[80svh] w-full max-w-[640px]">
          <defs>
            <pattern id="fr-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#E3E1DA" strokeWidth="0.6" /></pattern>
            <pattern id="fr-brick" width="12" height="6" patternUnits="userSpaceOnUse"><path d="M0 5.5H12M6 0V3" stroke={INK} strokeOpacity=".09" strokeWidth="0.6" fill="none" /></pattern>
          </defs>
          <rect className="fbg" x="12" y="12" width="496" height="496" rx="28" fill="#F1F0EC" />
          <rect className="fbg" x="12" y="12" width="496" height="496" rx="28" fill="url(#fr-grid)" />
          <rect className="hatch" x={X0} y={TOP} width={X1 - X0} height={GL - TOP} fill="url(#fr-brick)" />
          {windows.filter((w) => w.stage !== null).map((w, i) => (
            <rect key={i} className={`win w${w.stage}`} x={w.x} y={w.y} width="32" height="32" fill={O} />
          ))}
          {lines.map((l, i) => <path key={i} {...draw} d={l.d} strokeWidth={l.w} />)}
          <g className="dim" fill="none" stroke="#8A8A85" strokeWidth="0.9">
            <path d={`M104 ${TOP}V${GL}M98 ${TOP}h12M98 ${GL}h12M${X0} 432V444M${X1} 432V444M${X0} 438H${X1}M${X0 - 4} 442l8-8M${X1 - 4} 442l8-8M100 ${TOP + 4}l8-8M100 ${GL + 4}l8-8`} />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${X1 + 8} ${TOP + i * 48}h18`} />)}
          </g>
          <g className="dim" fontFamily="var(--font-sans)" fontSize="9.5" fill="#8A8A85">
            <text x="96" y={(TOP + GL) / 2} textAnchor="middle" transform={`rotate(-90 96 ${(TOP + GL) / 2})`}>18.60 m</text>
            <text x={(X0 + X1) / 2} y="456" textAnchor="middle">24.00 m</text>
            {[0, 1, 2, 3, 4, 5].map((i) => <text key={i} x={X1 + 30} y={TOP + i * 48 + 3}>+{((5 - i) * 3.1).toFixed(2)}</text>)}
            <text x="32" y="42" letterSpacing=".08em">{t('caption')}</text>
          </g>
          <g className="tag pop2">
            <path d={`M${X1 + 6} 186l20-12`} stroke={INK} strokeWidth="1.2" />
            <rect x={X1 + 14} y="150" width="118" height="32" rx="16" fill={O} />
            <text x={X1 + 73} y="171" textAnchor="middle" fontFamily="var(--font-display)" fontSize="15" fontWeight="500" fill="#fff">{t('tag')}</text>
          </g>
          <g className="badge pop2">
            <rect x="166" y="30" width="188" height="32" rx="16" fill={INK} />
            <text x="260" y="51" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="500" fill="#F7F6F2">{t('badge')}</text>
          </g>
          <path d="M120 476H400" fill="none" stroke="#D3D0C7" strokeWidth="1.5" />
          <path className="prog" pathLength={1} d="M120 476H400" fill="none" stroke={O} strokeWidth="2" />
          {TRACK_X.map((x) => <circle key={x} className="cp" cx={x} cy="476" r="6" fill={O} stroke={INK} strokeWidth="1.3" />)}
          <g fontFamily="var(--font-sans)" fontSize="9.5" fill="#5A5A55" textAnchor="middle">
            {TRACK_X.map((x, i) => <text key={x} x={x} y="497">{track[i]}</text>)}
          </g>
          <g className="kk pop2">
            <circle cx="420" cy="476" r="13" fill={INK} />
            <circle cx="416" cy="476" r="3.6" fill="none" stroke="#fff" strokeWidth="1.8" />
            <path d="M419.5 476h6m-2 0v3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </section>
  );
}
