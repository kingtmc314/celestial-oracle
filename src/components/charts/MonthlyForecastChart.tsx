'use client';

import React, { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { buildIcs, downloadIcs } from '@/lib/export/ics';
import { Locale, MonthlyForecastItem } from '@/lib/types';

interface Props {
  months: MonthlyForecastItem[];
  targetYear: number;
  locale: Locale;
}

export function MonthlyForecastChart({ months, targetYear, locale }: Props) {
  const [selectedMonth, setSelectedMonth] = useState<number>(
    [...months].sort((a, b) => b.score - a.score)[0]?.monthIndex || 1
  );

  const [hover, setHover] = useState<number | null>(null);
  const w = 720;
  const h = 210;
  const padX = 42;
  const padY = 26;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2 - 18;

  const xAt = (idx: number) => padX + (idx / Math.max(1, months.length - 1)) * plotW;
  const yAt = (score: number) => {
    const norm = (score - 45) / 55; // maps 45..100
    return padY + plotH * (1 - Math.max(0, Math.min(1, norm)));
  };

  const linePath = months
    .map((m, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(m.score).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xAt(months.length - 1).toFixed(1)} ${(padY + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(padY + plotH).toFixed(1)} Z`;

  const active = months.find((m) => m.monthIndex === selectedMonth) || months[0];

  const tierStyle: Record<MonthlyForecastItem['tier'], string> = {
    peak: 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200',
    favorable: 'border-[#d4af63]/55 bg-[#d4af63]/14 text-[#f8e7bc]',
    steady: 'border-slate-700 bg-slate-900/75 text-slate-200',
    caution: 'border-rose-500/45 bg-rose-500/10 text-rose-200',
  };

  return (
    <div className="space-y-5">
      {/* Interactive SVG Fortune Wave (fluidly scales across mobile, tablet & desktop) */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#f0d593]">
            {locale === 'zh-TW'
              ? `${targetYear} 全年 12 流月運勢能量波形圖（點擊任意月份查看詳批）`
              : `${targetYear} 12-Month Fortune Trajectory Curve (Click Any Month for Deep Reading)`}
          </span>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-emerald-300">● {locale === 'zh-TW' ? '黃金高峰 ≥86' : 'Peak ≥86'}</span>
            <span className="text-[#f0d593]">● {locale === 'zh-TW' ? '順風有利 74–85' : 'Favorable'}</span>
            <span className="text-rose-300">● {locale === 'zh-TW' ? '審慎守成 <62' : 'Caution'}</span>
          </div>
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full">
          <defs>
            <linearGradient id="monthArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d4af63" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#d4af63" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal reference lines */}
          {[90, 75, 60].map((val) => {
            const y = yAt(val);
            return (
              <g key={val}>
                <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" />
                <text x={padX - 8} y={y + 3} textAnchor="end" fill="#64748b" fontSize="9.5" className="font-mono-astro">
                  {val}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#monthArea)" className="anim-pop" />
          <path
            d={linePath}
            pathLength={1}
            fill="none"
            stroke="#e8cc88"
            strokeWidth="2.4"
            strokeLinejoin="round"
            className="draw-line"
          />

          {months.map((m, i) => {
            const cx = xAt(i);
            const cy = yAt(m.score);
            const isSel = m.monthIndex === selectedMonth;
            const dotColor =
              m.tier === 'peak' ? '#34d399' : m.tier === 'favorable' ? '#f0d593' : m.tier === 'caution' ? '#fb7185' : '#94a3b8';
            return (
              <g
                key={m.monthIndex}
                onClick={() => setSelectedMonth(m.monthIndex)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSel ? 7 : 4.5}
                  fill={dotColor}
                  stroke={isSel ? '#ffffff' : '#060913'}
                  strokeWidth={isSel ? 2 : 1.3}
                />
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  fill={isSel ? '#ffffff' : dotColor}
                  fontSize="10"
                  fontWeight={isSel ? '700' : '600'}
                  className="font-mono-astro"
                >
                  {m.score}
                </text>
                <text
                  x={cx}
                  y={h - 8}
                  textAnchor="middle"
                  fill={isSel ? '#f8e7bc' : '#94a3b8'}
                  fontSize="10.5"
                  fontWeight={isSel ? '700' : '500'}
                >
                  {m.monthLabel[locale]}
                </text>
              </g>
            );
          })}
          {hover !== null && months[hover] && (() => {
            const m = months[hover];
            const label = `${m.monthLabel[locale]} · ${m.score} · ${m.focusDomain[locale]}`;
            const bw = Math.min(260, label.length * (locale === 'zh-TW' ? 11 : 6.4) + 20);
            const bx = Math.max(6, Math.min(w - bw - 6, xAt(hover) - bw / 2));
            const by = Math.max(4, yAt(m.score) - 52);
            return (
              <g pointerEvents="none">
                <rect x={bx} y={by} width={bw} height="24" rx="7" fill="#0b1022" stroke="#d4af63" strokeOpacity="0.7" />
                <text x={bx + bw / 2} y={by + 16} textAnchor="middle" fill="#f8e7bc" fontSize="11" fontWeight="600">
                  {label}
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Selected Month Spotlight */}
      {active && (
        <div className={`rounded-xl border p-4 text-xs space-y-2 ${tierStyle[active.tier]}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-serif-celestial text-base font-bold">
              {active.solarTermWindow[locale]} · {locale === 'zh-TW' ? `流月「${active.ganZhi}」` : `${active.ganZhi}`} ·{' '}
              {active.tenGod[locale]}
            </div>
            <div className="flex items-center gap-2 font-mono-astro">
              <span className="rounded bg-black/30 px-2 py-0.5">
                {locale === 'zh-TW' ? `流月靈數 ${active.personalMonthNum}` : `Personal Month ${active.personalMonthNum}`}
              </span>
              <span className="rounded bg-black/30 px-2 py-0.5 font-bold">
                {active.score} / 100
              </span>
            </div>
          </div>
          <div className="font-semibold opacity-95">
            {locale === 'zh-TW' ? '核心焦點：' : 'Focus: '}
            {active.focusDomain[locale]}
          </div>
          <p className="leading-relaxed opacity-95">{active.highlights[locale]}</p>
          <div className="rounded-lg bg-black/25 px-3 py-2 font-medium">
            ✦ {active.actionTip[locale]}
          </div>
        </div>
      )}

      <div className="no-print flex justify-end">
        <button
          type="button"
          onClick={() => {
            const sorted = [...months].sort((a, b) => b.score - a.score);
            const peaks = sorted.slice(0, 3);
            const cautions = sorted.slice(-2);
            const pad = (n: number) => String(n).padStart(2, '0');
            const events = [
              ...peaks.map((m) => ({
                uid: `peak-${targetYear}-${m.monthIndex}`,
                title: `\u{1F31F} ${locale === 'zh-TW' ? '高峰月' : 'Peak month'}\uff1a${m.monthLabel[locale]} (${m.score})`,
                date: `${targetYear}-${pad(m.monthIndex)}-01`,
                description: `${m.focusDomain[locale]}\n${m.actionTip[locale]}`,
              })),
              ...cautions.map((m) => ({
                uid: `caution-${targetYear}-${m.monthIndex}`,
                title: `\u{1F6E1}\uFE0F ${locale === 'zh-TW' ? '守成月' : 'Caution month'}\uff1a${m.monthLabel[locale]} (${m.score})`,
                date: `${targetYear}-${pad(m.monthIndex)}-01`,
                description: `${m.focusDomain[locale]}\n${m.actionTip[locale]}`,
              })),
            ];
            downloadIcs(
              `Celestial-Oracle-${targetYear}-Peak-Months.ics`,
              buildIcs(events, `Celestial Oracle ${targetYear}`)
            );
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af63]/45 bg-[#d4af63]/10 px-3 py-1.5 text-[11px] font-semibold text-[#f0d593] transition hover:bg-[#d4af63]/20"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          {locale === 'zh-TW' ? '高峰月／守成月加入行事曆 (.ics)' : 'Add peak & caution months to calendar (.ics)'}
        </button>
      </div>

      {/* Full 12-Month Printable Grid (ensures all 12 months appear cleanly in exported PDF!) */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {months.map((m) => (
          <button
            key={m.monthIndex}
            type="button"
            onClick={() => setSelectedMonth(m.monthIndex)}
            className={`rounded-xl border p-3 text-left text-xs transition ${
              m.monthIndex === selectedMonth
                ? 'border-[#f0d593] bg-[#d4af63]/16 shadow-md'
                : 'border-slate-800 bg-slate-950/65 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#f8e7bc]">
                {m.solarTermWindow[locale]} ({m.ganZhi})
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono-astro text-[11px] font-bold ${
                  m.tier === 'peak'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : m.tier === 'favorable'
                    ? 'bg-[#d4af63]/20 text-[#f0d593]'
                    : m.tier === 'caution'
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {m.score}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-emerald-300/90">
              {m.tenGod[locale]} · {m.focusDomain[locale]}
            </div>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-300">
              {m.actionTip[locale]}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
