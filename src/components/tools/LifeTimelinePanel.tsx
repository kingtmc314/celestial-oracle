'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image as ImageIcon, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { FullPredictionReport, Locale } from '@/lib/types';
import {
  buildLifeTimeline,
  calibrateTimeline,
  TimelineTier,
  TimelineYear,
  UserEventCategory,
  UserLifeEvent,
} from '@/lib/engines/lifeTimeline';

const W = 900;
const H = 270;
const PAD_L = 38;
const PAD_R = 16;
const PAD_T = 34;
const PAD_B = 46;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

const TIER_COLOR: Record<TimelineTier, string> = { peak: '#34d399', favorable: '#f0d593', steady: '#94a3b8', caution: '#fb7185' };
const BAND_COLOR: Record<string, string> = {
  peak: 'rgba(52,211,153,0.32)',
  favorable: 'rgba(240,213,147,0.28)',
  balanced: 'rgba(148,163,184,0.2)',
  tempering: 'rgba(251,113,133,0.28)',
};
const CAT: Record<UserEventCategory, { emoji: string; zh: string; en: string }> = {
  career: { emoji: '💼', zh: '事業', en: 'Career' },
  love: { emoji: '❤️', zh: '感情', en: 'Love' },
  wealth: { emoji: '💰', zh: '財務', en: 'Wealth' },
  health: { emoji: '🩺', zh: '健康', en: 'Health' },
  family: { emoji: '🏠', zh: '家庭', en: 'Family' },
  move: { emoji: '✈️', zh: '搬遷', en: 'Move' },
};

interface Props {
  report: FullPredictionReport;
  locale: Locale;
  events: UserLifeEvent[];
  onEventsChange: React.Dispatch<React.SetStateAction<UserLifeEvent[]>>;
  selYear: number;
  onSelYearChange: React.Dispatch<React.SetStateAction<number>>;
  onExportTimelinePoster: () => void;
}

export function LifeTimelinePanel({
  report,
  locale,
  events,
  onEventsChange,
  selYear,
  onSelYearChange,
  onExportTimelinePoster,
}: Props) {
  const zh = locale === 'zh-TW';
  const timeline = useMemo(() => buildLifeTimeline(report), [report]);
  const nowYear = new Date().getFullYear();
  const startYear = timeline[0].year;
  const endYear = timeline[timeline.length - 1].year;
  const [playing, setPlaying] = useState(false);
  const [fYear, setFYear] = useState(String(Math.max(startYear, nowYear - 5)));
  const [fLabel, setFLabel] = useState('');
  const [fCat, setFCat] = useState<UserEventCategory>('career');
  const [fTone, setFTone] = useState<'up' | 'down'>('up');
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const xAt = (age: number) => PAD_L + (age / 90) * PLOT_W;
  const yAt = (score: number) => PAD_T + PLOT_H * (1 - (Math.max(35, Math.min(100, score)) - 35) / 65);
  const clampedSelYear = Math.min(endYear, Math.max(startYear, selYear));
  const sel: TimelineYear = timeline.find((t) => t.year === clampedSelYear) ?? timeline[0];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      onSelYearChange((y) => {
        if (y >= endYear) {
          setPlaying(false);
          return y;
        }
        return y + 1;
      });
    }, 320);
    return () => window.clearInterval(id);
  }, [playing, endYear, onSelYearChange]);

  const yearFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const age = Math.round(((x - PAD_L) / PLOT_W) * 90);
    onSelYearChange(startYear + Math.max(0, Math.min(90, age)));
  };

  const linePath = timeline.map((t, i) => `${i === 0 ? 'M' : 'L'} ${xAt(t.age).toFixed(1)} ${yAt(t.score).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${xAt(90)} ${PAD_T + PLOT_H} L ${xAt(0)} ${PAD_T + PLOT_H} Z`;

  const bands = useMemo(() => {
    const out: { from: number; to: number; label: string; rating: string }[] = [];
    for (const t of timeline) {
      const last = out[out.length - 1];
      if (last && last.label === t.daYunLabel) last.to = t.age;
      else out.push({ from: t.age, to: t.age, label: t.daYunLabel, rating: t.daYunRating ?? 'balanced' });
    }
    return out;
  }, [timeline]);

  const calibration = useMemo(() => calibrateTimeline(timeline, events), [timeline, events]);
  const turning = timeline.filter((t) => t.isTurning);
  const sameYearEvents = events.filter((e) => e.year === sel.year);

  const addEvent = () => {
    const y = parseInt(fYear, 10);
    if (!y || y < startYear || y > endYear || !fLabel.trim()) return;
    onEventsChange((list) => [...list, { id: `${Date.now()}-${list.length}`, year: y, label: fLabel.trim(), category: fCat, tone: fTone }]);
    setFLabel('');
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">
              {zh ? '流年大事紀・互動人生時間軸（0–90 歲）' : 'Life Timeline · Interactive (Age 0–90)'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {zh
                ? '整合八字大運與流年、紫微大限、小限、法達星限、個人流年數與外行星行運。拖曳或點擊曲線切換年份。'
                : 'Fuses BaZi Da Yun & annual pillars, Zi Wei decades, Profections, Firdaria, personal years and slow-planet transits. Drag the curve to scrub.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!playing && sel.year >= endYear) onSelYearChange(startYear);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/12 px-3.5 py-2 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? (zh ? '暫停' : 'Pause') : zh ? '播放人生' : 'Play my life'}
            </button>
            <button
              type="button"
              onClick={onExportTimelinePoster}
              className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-3.5 py-2 text-xs font-bold text-[#060913]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {zh ? '生成流年大事海報' : 'Share Timeline Poster'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2 sm:p-3">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full cursor-crosshair select-none"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={(e) => {
              dragging.current = true;
              setPlaying(false);
              yearFromPointer(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && yearFromPointer(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerLeave={() => (dragging.current = false)}
          >
            <defs>
              <linearGradient id="tlArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4af63" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#d4af63" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[90, 75, 60, 45].map((v) => (
              <g key={v}>
                <line x1={PAD_L} x2={W - PAD_R} y1={yAt(v)} y2={yAt(v)} stroke="rgba(148,163,184,0.15)" strokeDasharray="3 4" />
                <text x={PAD_L - 6} y={yAt(v) + 3} textAnchor="end" fontSize="10" fill="#64748b" className="font-mono-astro">{v}</text>
              </g>
            ))}
            {/* Da Yun bands */}
            {bands.map((b, i) => (
              <g key={i}>
                <rect x={xAt(b.from)} y={PAD_T + PLOT_H + 8} width={Math.max(2, xAt(b.to + 1) - xAt(b.from))} height="20" rx="3" fill={BAND_COLOR[b.rating]} stroke="rgba(212,175,99,0.25)" />
                {b.to - b.from >= 4 && (
                  <text x={(xAt(b.from) + xAt(b.to + 1)) / 2} y={PAD_T + PLOT_H + 22} textAnchor="middle" fontSize="10.5" fill="#e2e8f0">{b.label}</text>
                )}
              </g>
            ))}
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((a) => (
              <text key={a} x={xAt(a)} y={H - 4} textAnchor="middle" fontSize="10" fill="#64748b" className="font-mono-astro">{a}</text>
            ))}
            <path d={areaPath} fill="url(#tlArea)" className="anim-pop" />
            <path d={linePath} pathLength={1} fill="none" stroke="#e8cc88" strokeWidth="2.2" strokeLinejoin="round" className="draw-line" />
            {/* Turning-year diamonds */}
            {turning.map((t) => (
              <path key={t.year} d={`M ${xAt(t.age)} ${yAt(t.score) - 6} l 5 6 l -5 6 l -5 -6 Z`} fill={TIER_COLOR[t.tier]} stroke="#060913" strokeWidth="1" />
            ))}
            {/* User events */}
            {events.map((e) => {
              const age = e.year - startYear;
              return (
                <g key={e.id}>
                  <line x1={xAt(age)} x2={xAt(age)} y1={PAD_T - 8} y2={PAD_T + PLOT_H} stroke={e.tone === 'up' ? 'rgba(52,211,153,0.55)' : 'rgba(251,113,133,0.55)'} strokeDasharray="2 3" />
                  <text x={xAt(age)} y={PAD_T - 12} textAnchor="middle" fontSize="14">{CAT[e.category].emoji}</text>
                </g>
              );
            })}
            {/* Now marker */}
            {nowYear >= startYear && nowYear <= endYear && (
              <g>
                <line x1={xAt(nowYear - startYear)} x2={xAt(nowYear - startYear)} y1={PAD_T} y2={PAD_T + PLOT_H} stroke="rgba(56,189,248,0.6)" strokeDasharray="4 3" />
                <text x={xAt(nowYear - startYear)} y={PAD_T - 20} textAnchor="middle" fontSize="10" fill="#38bdf8">{zh ? '現在' : 'Now'}</text>
              </g>
            )}
            {/* Cursor */}
            <line x1={xAt(sel.age)} x2={xAt(sel.age)} y1={PAD_T - 6} y2={PAD_T + PLOT_H + 30} stroke="#ffffff" strokeOpacity="0.75" />
            <circle cx={xAt(sel.age)} cy={yAt(sel.score)} r="7" fill={TIER_COLOR[sel.tier]} stroke="#fff" strokeWidth="2" />
          </svg>
          <input
            type="range"
            min={startYear}
            max={endYear}
            value={sel.year}
            onChange={(e) => {
              setPlaying(false);
              onSelYearChange(parseInt(e.target.value, 10));
            }}
            aria-label="year"
            className="mt-1 w-full accent-[#d4af63]"
          />
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
            <span>◆ {zh ? '轉折年' : 'Turning year'}</span>
            <span className="text-emerald-300">● {zh ? '高峰 ≥82' : 'Peak ≥82'}</span>
            <span className="text-[#f0d593]">● {zh ? '順風 70–81' : 'Favorable'}</span>
            <span className="text-rose-300">● {zh ? '守成 <58' : 'Caution <58'}</span>
            <span>▭ {zh ? '底部色帶 = 十年大運' : 'bottom bands = Da Yun decades'}</span>
          </div>
        </div>
      </div>

      {/* Selected-year detail */}
      <div key={sel.year} className="glass-panel step-enter rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-astro text-3xl font-bold text-[#f8e7bc]">
              {sel.year} <span className="text-base text-slate-400">· {zh ? `${sel.age} 歲` : `age ${sel.age}`}</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
              <span className="rounded bg-slate-900 px-2 py-0.5 text-[#f0d593]">{zh ? '流年' : 'Annual'} {sel.ganZhi}（{sel.tenGod[locale]}）</span>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-200">{zh ? '大運' : 'Da Yun'} {sel.daYunLabel}</span>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-200">{zh ? '紫微' : 'Zi Wei'} {sel.ziweiDecade}</span>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-sky-200">{zh ? `小限第 ${sel.profectionHouse} 宮` : `Profection H${sel.profectionHouse}`}</span>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-sky-200">{zh ? '法達' : 'Firdaria'} {sel.firdariaLord[locale]}</span>
              <span className="rounded bg-slate-900 px-2 py-0.5 text-emerald-200">{zh ? '流年數' : 'Personal Yr'} {sel.personalYear}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="font-mono-astro text-4xl font-bold" style={{ color: TIER_COLOR[sel.tier] }}>{sel.score}</div>
            <div className="text-[10.5px] text-slate-400">{zh ? '年度能量指數' : 'Year index'}</div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 text-xs">
            <div className="font-bold text-[#f0d593]">{zh ? '評分由哪些因素構成' : 'Score breakdown'}</div>
            {sel.parts.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-44 shrink-0 truncate text-slate-300 sm:w-56">{p.label[locale]}</div>
                <div className="relative h-2 flex-1 rounded bg-slate-800">
                  <div
                    className={`absolute top-0 h-2 rounded ${p.delta >= 0 ? 'left-1/2 bg-emerald-400/80' : 'right-1/2 bg-rose-400/80'}`}
                    style={{ width: `${Math.min(50, Math.abs(p.delta) * 5)}%` }}
                  />
                </div>
                <div className={`w-8 text-right font-mono-astro ${p.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{p.delta > 0 ? '+' : ''}{p.delta}</div>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="font-bold text-[#f0d593]">{zh ? '本年事件' : 'Events this year'}</div>
            {sel.events.length === 0 && sameYearEvents.length === 0 && (
              <div className="text-slate-500">{zh ? '無重大換期或行運事件（平穩年）' : 'No major shift or transit event (quiet year)'}</div>
            )}
            {sel.events.map((e, i) => (
              <div key={i} className={`rounded-lg border px-2.5 py-1.5 ${e.weight >= 0 ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-100' : 'border-rose-500/30 bg-rose-950/20 text-rose-100'}`}>
                {e.kind === 'daYun' ? '🔁 ' : e.kind === 'firdaria' ? '🔄 ' : e.kind === 'return' ? '⭕ ' : '☄️ '}
                {zh ? e.zh : e.en}
              </div>
            ))}
            {sameYearEvents.map((e) => (
              <div key={e.id} className="rounded-lg border border-sky-500/35 bg-sky-950/25 px-2.5 py-1.5 text-sky-100">
                {CAT[e.category].emoji} {zh ? '你的大事：' : 'Your event: '}{e.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Turning years */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-2 text-xs font-bold text-[#f0d593]">{zh ? `命盤轉折年（共 ${turning.length} 個，點擊跳轉）` : `Turning years (${turning.length}, tap to jump)`}</div>
        <div className="flex flex-wrap gap-1.5">
          {turning.map((t) => (
            <button
              key={t.year}
              type="button"
              onClick={() => { setPlaying(false); onSelYearChange(t.year); }}
              className={`rounded-full border px-2.5 py-1 font-mono-astro text-[11px] transition ${sel.year === t.year ? 'border-[#d4af63] bg-[#d4af63]/25 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-[#d4af63]/60'}`}
            >
              {t.year}
            </button>
          ))}
        </div>
      </div>

      {/* Calibration with the user's own life events */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <div className="text-sm font-bold text-[#f8e7bc]">{zh ? '用你的過往大事校準命盤' : 'Calibrate with your own past events'}</div>
          <p className="text-[11px] text-slate-400">
            {zh
              ? '加入你人生中真實發生的大事（只存在這個頁面的記憶體，不上傳）。系統會比對是否落在轉折年前後 ±1 年，並誠實顯示純隨機的基準值。'
              : 'Add real events (kept only in this page’s memory). We test whether they fall within ±1 year of turning years and show the pure-chance baseline.'}
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-12">
          <input type="number" value={fYear} onChange={(e) => setFYear(e.target.value)} min={startYear} max={endYear} aria-label="event year" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-astro text-xs text-white outline-none focus:border-[#d4af63] sm:col-span-2" />
          <input value={fLabel} onChange={(e) => setFLabel(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEvent()} placeholder={zh ? '例：換工作、結婚、搬家…' : 'e.g. changed jobs, married, moved…'} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63] sm:col-span-4" />
          <select value={fCat} onChange={(e) => setFCat(e.target.value as UserEventCategory)} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-white sm:col-span-2">
            {(Object.keys(CAT) as UserEventCategory[]).map((k) => (
              <option key={k} value={k}>{CAT[k].emoji} {zh ? CAT[k].zh : CAT[k].en}</option>
            ))}
          </select>
          <div className="flex gap-1 sm:col-span-2">
            {(['up', 'down'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setFTone(t)} className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${fTone === t ? (t === 'up' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-rose-400 bg-rose-500/20 text-rose-200') : 'border-slate-700 bg-slate-950 text-slate-400'}`}>
                {t === 'up' ? (zh ? '▲ 順' : '▲ Good') : zh ? '▼ 逆' : '▼ Hard'}
              </button>
            ))}
          </div>
          <button type="button" onClick={addEvent} className="inline-flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-3 py-2 text-xs font-bold text-[#060913] sm:col-span-2">
            <Plus className="h-3.5 w-3.5" /> {zh ? '加入' : 'Add'}
          </button>
        </div>

        {events.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {calibration.details.map((d) => (
              <span key={d.event.id} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${d.timingMatch ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
                {CAT[d.event.category].emoji} {d.event.year} {d.event.label}
                <span className="text-[10px] opacity-80">{d.timingMatch ? `✓ ${zh ? '吻合' : 'match'}${d.nearestTurningYear ? ` (${d.nearestTurningYear})` : ''}` : zh ? '未吻合' : 'no match'}</span>
                <button type="button" onClick={() => onEventsChange((l) => l.filter((x) => x.id !== d.event.id))} aria-label="remove" className="text-slate-500 hover:text-rose-300"><Trash2 className="h-3 w-3" /></button>
              </span>
            ))}
          </div>
        )}
        <div className="rounded-xl border border-[#d4af63]/30 bg-[#d4af63]/8 p-3 text-xs leading-relaxed text-slate-100">
          {calibration.verdict[locale]}
        </div>
      </div>
    </div>
  );
}
