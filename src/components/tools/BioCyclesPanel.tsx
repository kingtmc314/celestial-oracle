'use client';

import React, { useMemo, useRef, useState } from 'react';
import { FullPredictionReport, Locale } from '@/lib/types';
import { BioPoint, buildBioSeries, summarizeBio } from '@/lib/engines/bioCycles';

const W = 900;
const H = 280;
const PAD_L = 40;
const PAD_R = 14;
const PAD_T = 16;
const PAD_B = 30;
const PW = W - PAD_L - PAD_R;
const PH = H - PAD_T - PAD_B;

type SeriesKey = 'composite' | 'physical' | 'emotional' | 'intellectual' | 'moon' | 'pressure';

const SERIES: { key: SeriesKey; zh: string; en: string; color: string; bipolar: boolean }[] = [
  { key: 'composite', zh: '綜合能量', en: 'Composite', color: '#f0d593', bipolar: false },
  { key: 'physical', zh: '體力 (23日)', en: 'Physical (23d)', color: '#fb7185', bipolar: true },
  { key: 'emotional', zh: '情緒 (28日)', en: 'Emotional (28d)', color: '#38bdf8', bipolar: true },
  { key: 'intellectual', zh: '專注 (33日)', en: 'Intellect (33d)', color: '#34d399', bipolar: true },
  { key: 'moon', zh: '月亮明亮度', en: 'Moon light', color: '#cbd5e1', bipolar: false },
  { key: 'pressure', zh: '行運壓力', en: 'Transit pressure', color: '#f59e0b', bipolar: false },
];

function norm(p: BioPoint, key: SeriesKey, bipolar: boolean): number {
  const v = p[key];
  return bipolar ? (v + 100) / 2 : v;
}

export function BioCyclesPanel({ report, locale }: { report: FullPredictionReport; locale: Locale }) {
  const zh = locale === 'zh-TW';
  const [days, setDays] = useState(90);
  const [on, setOn] = useState<Record<SeriesKey, boolean>>({ composite: true, physical: true, emotional: true, intellectual: true, moon: false, pressure: true });
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const today = useMemo(() => new Date(), []);

  const series = useMemo(
    () => buildBioSeries(report.precision.resolvedGregorianDate, today, days, report.astrology),
    [report, days, today]
  );
  const summary = useMemo(() => summarizeBio(series), [series]);

  const xAt = (i: number) => PAD_L + (i / Math.max(1, series.length - 1)) * PW;
  const yAt = (v: number) => PAD_T + PH * (1 - v / 100);
  const pathOf = (key: SeriesKey, bipolar: boolean) =>
    series.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(norm(p, key, bipolar)).toFixed(1)}`).join(' ');

  const onMove = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const i = Math.round(((x - PAD_L) / PW) * (series.length - 1));
    setHover(Math.max(0, Math.min(series.length - 1, i)));
  };

  const hp = hover !== null ? series[hover] : null;
  const labelEvery = days <= 30 ? 5 : days <= 90 ? 15 : days <= 180 ? 30 : 60;

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">{zh ? '人生能量週期圖' : 'Energy Cycle Chart'}</h3>
            <p className="text-[11px] text-slate-400">
              {zh ? '傳統 23／28／33 天生物節律 × 月亮明亮度 × 外行星對本命日月上升的壓力。滑過曲線看每日數值。' : 'Classical 23/28/33-day biorhythms × Moon light × slow-planet pressure on natal Sun/Moon/Ascendant. Hover to read daily values.'}
            </p>
          </div>
          <div className="flex gap-1.5">
            {[30, 90, 180, 365].map((n) => (
              <button key={n} type="button" onClick={() => { setDays(n); setHover(null); }} className={`rounded-full border px-3 py-1 text-xs font-semibold ${days === n ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
                {zh ? `${n} 天` : `${n}d`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SERIES.map((s) => (
            <button key={s.key} type="button" onClick={() => setOn((o) => ({ ...o, [s.key]: !o[s.key] }))} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${on[s.key] ? 'border-slate-500 bg-slate-900 text-white' : 'border-slate-800 bg-slate-950 text-slate-500'}`}>
              <span className="h-2 w-2 rounded-full" style={{ background: on[s.key] ? s.color : '#475569' }} />
              {zh ? s.zh : s.en}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2 sm:p-3">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full select-none"
            style={{ touchAction: 'pan-y' }}
            onPointerMove={(e) => onMove(e.clientX)}
            onPointerDown={(e) => onMove(e.clientX)}
            onPointerLeave={() => setHover(null)}
          >
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1={PAD_L} x2={W - PAD_R} y1={yAt(v)} y2={yAt(v)} stroke={v === 50 ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.12)'} strokeDasharray={v === 50 ? '5 4' : '2 4'} />
                <text x={PAD_L - 6} y={yAt(v) + 3} textAnchor="end" fontSize="10" fill="#64748b" className="font-mono-astro">{v}</text>
              </g>
            ))}
            <text x={W - PAD_R} y={yAt(50) - 4} textAnchor="end" fontSize="9.5" fill="#94a3b8">{zh ? '節律零線（臨界）' : 'biorhythm zero line'}</text>
            {series.map((p, i) =>
              i % labelEvery === 0 ? (
                <text key={p.dateStr} x={xAt(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b" className="font-mono-astro">{p.dateStr.slice(5)}</text>
              ) : null
            )}
            {SERIES.filter((s) => on[s.key]).map((s) => (
              <path key={s.key} d={pathOf(s.key, s.bipolar)} pathLength={1} fill="none" stroke={s.color} strokeWidth={s.key === 'composite' ? 3 : 1.6} strokeOpacity={s.key === 'composite' ? 1 : 0.8} strokeLinejoin="round" className="draw-line" />
            ))}
            <line x1={xAt(0)} x2={xAt(0)} y1={PAD_T} y2={PAD_T + PH} stroke="#38bdf8" strokeOpacity="0.5" strokeDasharray="3 3" />
            {hp && hover !== null && (
              <g pointerEvents="none">
                <line x1={xAt(hover)} x2={xAt(hover)} y1={PAD_T} y2={PAD_T + PH} stroke="#fff" strokeOpacity="0.6" />
                {SERIES.filter((s) => on[s.key]).map((s) => (
                  <circle key={s.key} cx={xAt(hover)} cy={yAt(norm(hp, s.key, s.bipolar))} r="4" fill={s.color} stroke="#060913" />
                ))}
              </g>
            )}
          </svg>
          <div className="mt-1 min-h-[42px] rounded-lg bg-slate-900/80 px-3 py-2 font-mono-astro text-[11px] text-slate-300">
            {hp ? (
              <span className="flex flex-wrap gap-x-4 gap-y-0.5">
                <b className="text-[#f8e7bc]">{hp.dateStr}</b>
                <span>{zh ? '綜合' : 'Comp'} {hp.composite}</span>
                <span className="text-rose-300">{zh ? '體力' : 'Phys'} {hp.physical}</span>
                <span className="text-sky-300">{zh ? '情緒' : 'Emo'} {hp.emotional}</span>
                <span className="text-emerald-300">{zh ? '專注' : 'Int'} {hp.intellectual}</span>
                <span>{zh ? '月亮' : 'Moon'} {hp.moon}%</span>
                <span className="text-amber-300">{zh ? '壓力' : 'Press'} {hp.pressure}</span>
              </span>
            ) : (
              <span className="text-slate-500">{zh ? '把滑鼠移到圖上（或手指點按）查看當日數值' : 'Hover or tap the chart to read a day'}</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass-panel rounded-2xl border-emerald-500/30 p-4 text-xs space-y-1.5">
          <div className="font-bold text-emerald-300">{zh ? '🌟 綜合能量最高的 3 天' : '🌟 Top 3 energy days'}</div>
          {summary.bestDays.map((d) => (
            <div key={d.dateStr} className="flex justify-between rounded bg-slate-900/70 px-2.5 py-1.5"><span className="font-mono-astro text-slate-200">{d.dateStr}</span><span className="font-mono-astro text-emerald-300">{d.composite}</span></div>
          ))}
        </div>
        <div className="glass-panel rounded-2xl border-rose-500/30 p-4 text-xs space-y-1.5">
          <div className="font-bold text-rose-300">{zh ? '🛡️ 能量最低的 3 天（宜休息）' : '🛡️ Lowest 3 days (rest)'}</div>
          {summary.lowDays.map((d) => (
            <div key={d.dateStr} className="flex justify-between rounded bg-slate-900/70 px-2.5 py-1.5"><span className="font-mono-astro text-slate-200">{d.dateStr}</span><span className="font-mono-astro text-rose-300">{d.composite}</span></div>
          ))}
        </div>
        <div className="glass-panel rounded-2xl border-amber-500/30 p-4 text-xs space-y-1.5">
          <div className="font-bold text-amber-300">{zh ? '⚡ 多線同時過零的臨界日' : '⚡ Multi-cycle critical days'}</div>
          {summary.criticalDays.length === 0 && <div className="text-slate-500">{zh ? '此區間內沒有' : 'None in this range'}</div>}
          {summary.criticalDays.map((c) => (
            <div key={c.dateStr} className="flex justify-between rounded bg-slate-900/70 px-2.5 py-1.5"><span className="font-mono-astro text-slate-200">{c.dateStr}</span><span className="text-amber-300">{c.cycles.length} {zh ? '線過零' : 'cycles'}</span></div>
          ))}
        </div>
      </div>
      <p className="px-1 text-[11px] leading-relaxed text-slate-500">
        {zh
          ? '說明：生物節律是流傳已久的傳統啟發式模型，並非經臨床驗證的醫學預測；「行運壓力」是慢速行星與本命日月上升的硬相位強度。請當作安排工作與休息的參考，不能取代醫療建議。'
          : 'Note: biorhythm is a long-standing heuristic, not a clinically validated model; “transit pressure” is the strength of hard aspects from slow planets to natal Sun/Moon/Ascendant. Use it to pace work and rest — not as medical advice.'}
      </p>
    </div>
  );
}
