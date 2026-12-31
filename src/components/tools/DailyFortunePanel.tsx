'use client';

import React, { useMemo, useRef, useState } from 'react';
import { CalendarPlus, Grid3x3 } from 'lucide-react';
import { FullPredictionReport, Locale } from '@/lib/types';
import { buildFortuneRange, calculateDailyFortune, DailyFortune, FortuneContext, FortuneTier } from '@/lib/engines/dailyFortune';
import { buildIcs, downloadIcs } from '@/lib/export/ics';

const TIER_COLOR: Record<FortuneTier, string> = { peak: '#34d399', favorable: '#f0d593', steady: '#94a3b8', caution: '#fb7185' };
const TIER_LABEL: Record<FortuneTier, { zh: string; en: string; emoji: string }> = {
  peak: { zh: '高峰日', en: 'Peak day', emoji: '🌟' },
  favorable: { zh: '順風日', en: 'Favorable', emoji: '✨' },
  steady: { zh: '平穩日', en: 'Steady', emoji: '🌤️' },
  caution: { zh: '守成日', en: 'Caution', emoji: '⚠️' },
};

function heatColor(score: number): string {
  const stops: [number, [number, number, number]][] = [
    [30, [190, 60, 80]],
    [55, [71, 85, 105]],
    [72, [212, 175, 99]],
    [92, [52, 211, 153]],
  ];
  const s = Math.max(30, Math.min(92, score));
  for (let i = 1; i < stops.length; i++) {
    if (s <= stops[i][0]) {
      const [a, ca] = stops[i - 1];
      const [b, cb] = stops[i];
      const t = (s - a) / (b - a);
      const c = ca.map((v, k) => Math.round(v + (cb[k] - v) * t));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  return 'rgb(52,211,153)';
}

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Ring({ score, color }: { score: number; color: string }) {
  const R = 30;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0">
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
        <circle cx="38" cy="38" r={R} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="6" />
        <circle cx="38" cy="38" r={R} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono-astro text-xl font-bold text-[#f8e7bc]">{score}</div>
    </div>
  );
}

export function DailyFortunePanel({ report, locale }: { report: FullPredictionReport; locale: Locale }) {
  const zh = locale === 'zh-TW';
  const ctx: FortuneContext = useMemo(() => {
    const [, bm, bd] = report.precision.resolvedGregorianDate.split('-').map(Number);
    return { bazi: report.bazi, astrology: report.astrology, birthMonth: bm, birthDay: bd };
  }, [report]);

  const today = useMemo(() => new Date(), []);
  const [selDate, setSelDate] = useState(ymd(today));
  const [showHeat, setShowHeat] = useState(false);
  const [heatYear, setHeatYear] = useState(today.getFullYear());
  const [icsDays, setIcsDays] = useState(30);
  const [icsMode, setIcsMode] = useState<'all' | 'extremes'>('all');
  const cardRef = useRef<HTMLDivElement>(null);

  const sel: DailyFortune = useMemo(() => {
    const [y, m, d] = selDate.split('-').map(Number);
    return calculateDailyFortune(ctx, y, m, d);
  }, [ctx, selDate]);
  const week = useMemo(() => buildFortuneRange(ctx, today, 7), [ctx, today]);
  const heat = useMemo(() => {
    if (!showHeat) return [] as DailyFortune[];
    const start = new Date(heatYear, 0, 1);
    const n = (new Date(heatYear + 1, 0, 1).getTime() - start.getTime()) / 86400000;
    return buildFortuneRange(ctx, start, n);
  }, [ctx, showHeat, heatYear]);
  const heatMap = useMemo(() => new Map(heat.map((h) => [h.dateStr, h])), [heat]);

  const exportIcs = () => {
    const list = buildFortuneRange(ctx, new Date(), icsDays).filter((f) => icsMode === 'all' || f.score >= 82 || f.score < 50);
    const events = list.map((f) => ({
      uid: `daily-${f.dateStr}`,
      title: `${TIER_LABEL[f.tier].emoji} ${f.score}｜${zh ? f.focus['zh-TW'] : f.focus.en}`,
      date: f.dateStr,
      description: [
        zh ? f.tip['zh-TW'] : f.tip.en,
        `${zh ? '吉時' : 'Lucky hours'}: ${f.luckyHours.join(' / ') || '—'}`,
        `${zh ? '幸運色' : 'Color'}: ${f.luckyColor[locale]}  ${zh ? '幸運數' : 'Number'}: ${f.luckyNumber}`,
        `${zh ? '宜' : 'Do'}: ${f.doList.join(' ')}`,
        `${zh ? '忌' : 'Avoid'}: ${f.avoidList.join(' ')}`,
      ].join('\n'),
    }));
    downloadIcs(`Celestial-Oracle-Daily-${icsDays}d.ics`, buildIcs(events, zh ? '天機每日運勢' : 'Celestial Oracle Daily Fortune'));
  };

  const monthNames = zh ? ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="space-y-5">
      {/* Selected day */}
      <div ref={cardRef} className="scroll-mt-24" />
      <div key={sel.dateStr} className="glass-panel step-enter rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Ring score={sel.score} color={TIER_COLOR[sel.tier]} />
            <div>
              <div className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
                {sel.dateStr} <span className="text-sm text-slate-400">{sel.weekday[locale]}</span>
              </div>
              <div className="mt-0.5 text-xs font-semibold" style={{ color: TIER_COLOR[sel.tier] }}>
                {TIER_LABEL[sel.tier].emoji} {zh ? TIER_LABEL[sel.tier].zh : TIER_LABEL[sel.tier].en} · {zh ? '焦點：' : 'Focus: '}{sel.focus[locale]}
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">{sel.dayGanZhi}日・{zh ? `建除${sel.officer}` : sel.officer}</span>
                <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">{zh ? `個人日數 ${sel.personalDay}` : `Personal Day ${sel.personalDay}`}</span>
                <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">{zh ? `月亮第 ${sel.moonHouse} 宮` : `Moon H${sel.moonHouse}`}</span>
              </div>
            </div>
          </div>
          <input type="date" value={selDate} onChange={(e) => e.target.value && setSelDate(e.target.value)} aria-label="date" className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono-astro text-xs text-white outline-none focus:border-[#d4af63]" />
        </div>

        <p className="rounded-xl border border-[#d4af63]/30 bg-[#d4af63]/8 p-3 text-xs leading-relaxed text-slate-100">{sel.tip[locale]}</p>

        <div className="grid gap-2.5 text-[11.5px] sm:grid-cols-4">
          <div className="rounded-lg bg-slate-900/80 p-2.5"><div className="mb-1 font-semibold text-[#f0d593]">{zh ? '黃道吉時' : 'Lucky hours'}</div>{sel.luckyHours.join('、') || '—'}</div>
          <div className="rounded-lg bg-slate-900/80 p-2.5"><div className="mb-1 font-semibold text-[#f0d593]">{zh ? '幸運色／數' : 'Color / number'}</div>{sel.luckyColor[locale]} · {sel.luckyNumber}</div>
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-2.5"><div className="mb-1 font-semibold text-emerald-300">{zh ? '宜' : 'Do'}</div>{sel.doList.join('、') || '—'}</div>
          <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 p-2.5"><div className="mb-1 font-semibold text-rose-300">{zh ? '忌' : 'Avoid'}</div>{sel.avoidList.join('、') || '—'}</div>
        </div>

        <div className="space-y-1 text-[11px]">
          <div className="font-bold text-[#f0d593]">{zh ? '今日評分由哪些因素構成' : 'What drives today’s score'}</div>
          <div className="flex flex-wrap gap-1.5">
            {sel.factors.map((f, i) => (
              <span key={i} className={`rounded-full border px-2.5 py-0.5 ${f.delta >= 0 ? 'border-emerald-500/30 text-emerald-200' : 'border-rose-500/30 text-rose-200'}`}>
                {f.label[locale]} {f.delta > 0 ? '+' : ''}{f.delta}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Week strip */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-2 text-xs font-bold text-[#f0d593]">{zh ? '未來 7 天一覽（點擊切換）' : 'Next 7 days (tap to switch)'}</div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {week.map((w) => (
            <button key={w.dateStr} type="button" onClick={() => setSelDate(w.dateStr)} className={`card-lift rounded-xl border p-2 text-center ${selDate === w.dateStr ? 'border-[#d4af63] bg-[#d4af63]/15' : 'border-slate-800 bg-slate-950/70'}`}>
              <div className="text-[10px] text-slate-400">{w.weekday[locale]}</div>
              <div className="font-mono-astro text-[11px] text-slate-300">{w.dateStr.slice(5)}</div>
              <div className="mt-1 font-mono-astro text-lg font-bold" style={{ color: TIER_COLOR[w.tier] }}>{w.score}</div>
              <div className="mx-auto mt-1 h-1 w-full rounded" style={{ background: TIER_COLOR[w.tier] }} />
            </button>
          ))}
        </div>
      </div>

      {/* Year heatmap */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#f8e7bc]">{zh ? '整年流日熱力圖' : 'Full-year daily heatmap'}</div>
          <div className="flex items-center gap-2">
            {showHeat && (
              <div className="flex items-center gap-1 text-xs">
                <button type="button" onClick={() => setHeatYear((y) => y - 1)} className="rounded border border-slate-700 px-2 py-1 text-slate-300 hover:border-[#d4af63]">‹</button>
                <span className="font-mono-astro text-[#f8e7bc]">{heatYear}</span>
                <button type="button" onClick={() => setHeatYear((y) => y + 1)} className="rounded border border-slate-700 px-2 py-1 text-slate-300 hover:border-[#d4af63]">›</button>
              </div>
            )}
            <button type="button" onClick={() => setShowHeat((v) => !v)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af63]/45 bg-[#d4af63]/10 px-3 py-1.5 text-xs font-semibold text-[#f0d593] hover:bg-[#d4af63]/20">
              <Grid3x3 className="h-3.5 w-3.5" />
              {showHeat ? (zh ? '收合' : 'Hide') : zh ? '計算並展開整年' : 'Compute full year'}
            </button>
          </div>
        </div>
        {showHeat && (
          <>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {monthNames.map((mn, mi) => {
                const first = new Date(heatYear, mi, 1);
                const count = new Date(heatYear, mi + 1, 0).getDate();
                return (
                  <div key={mi} className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                    <div className="mb-1.5 text-[11px] font-bold text-[#f0d593]">{mn}</div>
                    <div className="grid grid-cols-7 gap-[3px]">
                      {Array.from({ length: first.getDay() }).map((_, i) => <div key={`b${i}`} />)}
                      {Array.from({ length: count }).map((_, di) => {
                        const key = `${heatYear}-${String(mi + 1).padStart(2, '0')}-${String(di + 1).padStart(2, '0')}`;
                        const h = heatMap.get(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => { setSelDate(key); setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); }}
                            title={h ? `${key} · ${h.score}` : key}
                            className={`aspect-square rounded-[3px] text-[8px] leading-none text-black/70 transition hover:scale-125 ${selDate === key ? 'ring-2 ring-white' : ''}`}
                            style={{ background: h ? heatColor(h.score) : '#1e293b' }}
                          >
                            {di + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-[10.5px] text-slate-400">
              <span>{zh ? '低' : 'Low'}</span>
              <div className="h-2 w-40 rounded" style={{ background: 'linear-gradient(90deg, rgb(190,60,80), rgb(71,85,105), rgb(212,175,99), rgb(52,211,153))' }} />
              <span>{zh ? '高' : 'High'}</span>
              <span className="ml-2">{zh ? '點日期看詳情' : 'Tap a day for details'}</span>
            </div>
          </>
        )}
      </div>

      {/* ICS subscription file */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="text-sm font-bold text-[#f8e7bc]">{zh ? '匯出個人運勢行事曆（.ics，離線產生）' : 'Export personal fortune calendar (.ics, generated offline)'}</div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[30, 90, 365].map((n) => (
            <button key={n} type="button" onClick={() => setIcsDays(n)} className={`rounded-full border px-3 py-1 font-semibold ${icsDays === n ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
              {zh ? `${n} 天` : `${n} days`}
            </button>
          ))}
          <span className="mx-1 text-slate-600">|</span>
          {([['all', zh ? '每天一則' : 'Every day'], ['extremes', zh ? '只標高峰（≥82）與低谷（<50）' : 'Only peaks (≥82) & lows (<50)']] as const).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setIcsMode(k)} className={`rounded-full border px-3 py-1 font-semibold ${icsMode === k ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
              {label}
            </button>
          ))}
          <button type="button" onClick={exportIcs} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2 text-xs font-bold text-[#060913]">
            <CalendarPlus className="h-3.5 w-3.5" /> {zh ? '下載行事曆檔' : 'Download .ics'}
          </button>
        </div>
        <p className="text-[11px] text-slate-500">
          {zh ? '下載後用 iPhone 日曆、Google 日曆或 Outlook 匯入即可；檔案只含日期與運勢文字，不含出生資料。' : 'Import into Apple/Google/Outlook calendars. The file contains dates and fortune text only — no birth data.'}
        </p>
      </div>
    </div>
  );
}
