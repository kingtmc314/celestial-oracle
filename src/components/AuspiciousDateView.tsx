'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarPlus,
  Clock,
  Info,
  Moon,
  Sparkles,
} from 'lucide-react';
import {
  AuspiciousDatesResult,
  BaZiResult,
  DateSelectionPurpose,
  Locale,
} from '@/lib/types';
import { calculateAuspiciousDates } from '@/lib/engines/auspiciousDates';
import { buildIcs, downloadIcs } from '@/lib/export/ics';

interface Props {
  initialDates: AuspiciousDatesResult;
  bazi: BaZiResult;
  targetYear: number;
  locale: Locale;
}

const PURPOSES: { id: DateSelectionPurpose; zh: string; en: string }[] = [
  { id: 'general', zh: '綜合萬用', en: 'All-Purpose' },
  { id: 'contract', zh: '簽約談判', en: 'Contracts' },
  { id: 'business', zh: '開市創業', en: 'Business Launch' },
  { id: 'wealth', zh: '求財投資', en: 'Wealth & Invest' },
  { id: 'moving', zh: '搬家入宅', en: 'Moving / Home' },
  { id: 'romance', zh: '表白婚戀', en: 'Romance / Wedding' },
  { id: 'travel', zh: '出差遠行', en: 'Travel' },
];

export function AuspiciousDateView({ initialDates, bazi, targetYear, locale }: Props) {
  const [purpose, setPurpose] = useState<DateSelectionPurpose>(initialDates.purpose);

  const data = useMemo(() => {
    if (purpose === initialDates.purpose) return initialDates;
    return calculateAuspiciousDates(bazi, targetYear, purpose);
  }, [purpose, initialDates, bazi, targetYear]);

  return (
    <div className="space-y-5">
      {/* Header & Interactive Purpose Switcher */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af63]/40 bg-[#d4af63]/10 px-3 py-0.5 text-[11px] font-semibold text-[#f0d593]">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>
                {locale === 'zh-TW'
                  ? 'E13 · 老黃曆 × 個人八字喜用 × 避沖本命 × 西洋月相'
                  : 'E13 · Traditional Almanac × Personal BaZi × Clash Shield × Moon Phase'}
              </span>
            </div>
            <h3 className="mt-2 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW'
                ? '個人專屬・黃金擇日儀表板（挑日子不再糾結）'
                : 'Personalized Auspicious Date Selector'}
            </h3>
            <p className="mt-1 text-xs text-slate-300">{data.summary[locale]}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 font-mono-astro text-[11px] text-slate-300">
              {data.scanWindow}
            </span>
            <button
              type="button"
              onClick={() => {
                const events = data.topDates.map((d, i) => ({
                  uid: `golden-${d.dateStr}-${purpose}`,
                  title: `\u{1F4C5} ${locale === 'zh-TW' ? '黃金吉日' : 'Golden Date'} #${i + 1}\uff1a${data.purposeLabel[locale]} (${d.score})`,
                  date: d.dateStr,
                  description: [
                    `${d.lunarDateZh} ${d.dayGanZhi}\u65e5\u30fb${d.zhiXing}\u65e5`,
                    d.bestHours.length ? `${locale === 'zh-TW' ? '吉時' : 'Hours'}: ${d.bestHours.join(' / ')}` : '',
                    `${locale === 'zh-TW' ? '宜' : 'Yi'}: ${d.yi.join(' ')}`,
                    `${locale === 'zh-TW' ? '忌' : 'Ji'}: ${d.ji.join(' ')}`,
                  ]
                    .filter(Boolean)
                    .join('\n'),
                }));
                downloadIcs(
                  `Celestial-Oracle-Golden-Dates-${purpose}.ics`,
                  buildIcs(events, `Celestial Oracle \u00b7 ${data.purposeLabel[locale]}`)
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af63]/45 bg-[#d4af63]/10 px-3 py-1.5 text-[11px] font-semibold text-[#f0d593] transition hover:bg-[#d4af63]/20"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              {locale === 'zh-TW' ? '加入行事曆 (.ics)' : 'Add to calendar (.ics)'}
            </button>
          </div>
        </div>

        {/* 7 Purpose Switcher Buttons */}
        <div className="flex flex-wrap gap-2">
          {PURPOSES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPurpose(p.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                purpose === p.id
                  ? 'border-[#d4af63] bg-gradient-to-r from-[#f0d593] to-[#d4af63] text-[#060913] shadow'
                  : 'border-slate-800 bg-slate-950/75 text-slate-300 hover:border-[#d4af63]/50'
              }`}
            >
              {locale === 'zh-TW' ? p.zh : p.en}
            </button>
          ))}
        </div>

        {/* Transparent Condition Echo (條件按此理解) */}
        <div className="rounded-xl border border-sky-500/35 bg-sky-950/20 p-3.5 text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-sky-300">
            <Info className="h-3.5 w-3.5" />
            <span>
              {locale === 'zh-TW'
                ? '擇日條件按此理解（透明口徑回顯）'
                : 'Selection Conditions as Evaluated (Transparent Echo)'}
            </span>
          </div>
          {data.conditionEcho.map((line, idx) => (
            <div key={idx} className="text-[11.5px] leading-relaxed text-sky-100/90">
              • {line[locale]}
            </div>
          ))}
        </div>
      </div>

      {/* Top 5 Golden Dates */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Sparkles className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? `Top 5 黃金首選吉日（${data.purposeLabel['zh-TW']}）`
              : `Top 5 Golden Dates (${data.purposeLabel.en})`}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {data.topDates.map((d, idx) => (
            <div
              key={d.dateStr}
              className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                idx === 0
                  ? 'border-[#d4af63]/70 bg-gradient-to-br from-[#1b2240]/95 via-[#111833]/90 to-[#0a1022]/95 shadow-[0_0_24px_rgba(212,175,99,0.16)] md:col-span-2'
                  : 'border-slate-800 bg-slate-950/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg px-2 py-0.5 font-mono-astro text-xs font-bold ${
                      idx === 0
                        ? 'bg-[#d4af63] text-[#060913]'
                        : 'bg-slate-800 text-[#f0d593]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <strong className="font-mono-astro text-base text-white">
                    {d.dateStr}
                  </strong>
                  <span className="text-xs text-slate-300">({d.weekdayLabel[locale]})</span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] text-[#f0d593]">
                    {d.lunarDateZh} · {d.dayGanZhi}日
                  </span>
                </div>
                <span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-0.5 font-mono-astro text-xs font-bold text-emerald-200">
                  {d.score} / 100
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded border border-[#d4af63]/35 bg-[#d4af63]/10 px-2 py-0.5 text-[#f8e7bc]">
                  {locale === 'zh-TW' ? `建除：${d.zhiXing}日` : `Officer: ${d.zhiXing}`}
                </span>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
                  {d.xiu}
                </span>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
                  {d.chongSha}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-indigo-400/35 bg-indigo-500/10 px-2 py-0.5 text-indigo-200">
                  <Moon className="h-3 w-3" />
                  {d.lunarPhaseLabel[locale]}
                </span>
              </div>

              {/* Reasons */}
              <div className="space-y-1 text-xs text-emerald-100/95">
                {d.reasons.map((r, rIdx) => (
                  <div key={rIdx}>✓ {r[locale]}</div>
                ))}
              </div>

              {/* Best Golden Hours */}
              {d.bestHours.length > 0 && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-2.5 text-[11px]">
                  <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-300">
                    <Clock className="h-3 w-3" />
                    <span>{locale === 'zh-TW' ? '推薦黃道吉時：' : 'Best Auspicious Hours:'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {d.bestHours.map((h, hIdx) => (
                      <span
                        key={hIdx}
                        className="rounded bg-slate-950/80 px-2 py-0.5 font-mono-astro text-emerald-100"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Almanac Yi / Ji & PengZu */}
              <div className="grid gap-2 text-[11px] sm:grid-cols-2">
                <div className="rounded-lg bg-slate-900/75 p-2">
                  <span className="font-semibold text-emerald-300">
                    {locale === 'zh-TW' ? '黃曆宜：' : 'Yi: '}
                  </span>
                  <span className="text-slate-300">{d.yi.join('、') || '—'}</span>
                </div>
                <div className="rounded-lg bg-slate-900/75 p-2">
                  <span className="font-semibold text-rose-300">
                    {locale === 'zh-TW' ? '黃曆忌：' : 'Ji: '}
                  </span>
                  <span className="text-slate-300">{d.ji.join('、') || '—'}</span>
                </div>
              </div>
              <div className="text-[10.5px] text-slate-400">
                {locale === 'zh-TW' ? `彭祖百忌：${d.pengZu}` : `PengZu Note: ${d.pengZu}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Caution / Avoid Days */}
      {data.avoidDates.length > 0 && (
        <div className="glass-panel rounded-2xl border border-rose-500/35 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-300">
            <AlertTriangle className="h-4 w-4" />
            <span>
              {locale === 'zh-TW'
                ? '近期應避開之沖犯／忌日警示（大事勿用）'
                : 'Caution Dates to Avoid (Natal Clash / Almanac Conflict)'}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
            {data.avoidDates.map((av) => (
              <div
                key={av.dateStr}
                className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-3 space-y-1"
              >
                <div className="flex items-center justify-between font-mono-astro">
                  <strong className="text-rose-200">{av.dateStr}</strong>
                  <span className="rounded bg-rose-950/70 px-2 py-0.5 text-[10.5px] text-rose-300">
                    {av.dayGanZhi}日
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-rose-100/90">{av.reason[locale]}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
