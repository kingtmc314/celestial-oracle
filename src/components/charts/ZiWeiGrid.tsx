'use client';

import React from 'react';
import { Locale, ZiWeiPalace, ZiWeiResult } from '@/lib/types';

interface Props {
  data: ZiWeiResult;
  locale: Locale;
}

// Traditional 4x4 Zi Wei Square Chart layout by Earthly Branch
// Row 0: 巳 午 未 申
// Row 1: 辰 [CENTER] 酉
// Row 2: 卯 [CENTER] 戌
// Row 3: 寅 丑 子 亥
const GRID_BRANCHES: (string | null)[][] = [
  ['巳', '午', '未', '申'],
  ['辰', null, null, '酉'],
  ['卯', null, null, '戌'],
  ['寅', '丑', '子', '亥'],
];

const MUTAGEN_BADGE: Record<string, string> = {
  祿: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
  權: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
  科: 'bg-sky-500/25 text-sky-200 border-sky-400/50',
  忌: 'bg-rose-500/25 text-rose-200 border-rose-400/50',
};

export function ZiWeiGrid({ data, locale }: Props) {
  const byBranch = new Map<string, ZiWeiPalace>();
  for (const p of data.palaces) {
    byBranch.set(p.earthlyBranch, p);
  }

  const renderPalaceCell = (branch: string) => {
    const p = byBranch.get(branch);
    if (!p) return null;
    return (
      <div
        key={branch}
        className={`flex min-h-[120px] flex-col justify-between rounded-lg border p-2.5 text-xs ${
          p.isSoulPalace
            ? 'border-[#d4af63] bg-[#d4af63]/14 shadow-[0_0_20px_rgba(212,175,99,0.16)]'
            : p.isBodyPalace
            ? 'border-emerald-400/60 bg-emerald-500/10'
            : 'border-slate-700/70 bg-slate-950/75'
        }`}
      >
        {/* Top: Major Stars */}
        <div className="space-y-1">
          {p.majorStars.length > 0 ? (
            p.majorStars.map((st, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-1">
                <span className="font-semibold text-[#f8e7bc]">
                  {locale === 'zh-TW' ? st.nameZh : st.nameEn}
                </span>
                {st.brightness && (
                  <span className="text-[10px] text-slate-400">{st.brightness}</span>
                )}
                {st.mutagen && (
                  <span
                    className={`rounded border px-1 text-[9.5px] font-bold ${
                      MUTAGEN_BADGE[st.mutagen] || 'bg-slate-700 text-white'
                    }`}
                  >
                    {st.mutagen}
                  </span>
                )}
              </div>
            ))
          ) : (
            <div className="text-[10px] italic text-slate-500">
              {locale === 'zh-TW' ? '空宮（借對宮）' : 'Empty (Opposite)'}
            </div>
          )}

          {/* Minor stars (compact) */}
          {p.minorStars.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5 text-[10px] text-sky-300/80">
              {p.minorStars.slice(0, 4).map((m, i) => (
                <span key={i}>{locale === 'zh-TW' ? m.nameZh : m.nameEn}</span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom: Palace Name, Branch & Decadal */}
        <div className="mt-2 flex items-end justify-between border-t border-slate-800/80 pt-1.5">
          <div>
            <span
              className={`font-semibold ${
                p.isSoulPalace ? 'text-[#f0d593]' : 'text-slate-200'
              }`}
            >
              {locale === 'zh-TW'
                ? p.nameZh.endsWith('宮')
                  ? p.nameZh
                  : `${p.nameZh}宮`
                : p.nameEn}
            </span>
            {p.isBodyPalace && (
              <span className="ml-1 rounded bg-emerald-500/25 px-1 text-[9px] text-emerald-200">
                {locale === 'zh-TW' ? '身' : 'Body'}
              </span>
            )}
          </div>
          <div className="text-right font-mono-astro text-[10px] text-slate-400">
            <div>
              {p.heavenlyStem}
              {p.earthlyBranch}
            </div>
            <div>
              {p.decadalRange[0]}–{p.decadalRange[1]}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {/* Row 0 */}
        {GRID_BRANCHES[0].map((b) => renderPalaceCell(b!))}

        {/* Row 1 Left */}
        {renderPalaceCell('辰')}

        {/* Center Courtyard: top full-width banner on mobile, classic 2x2 center courtyard on md+ */}
        <div className="order-first col-span-2 flex flex-col justify-between rounded-xl border border-[#d4af63]/40 bg-gradient-to-br from-[#121a36] to-[#080d1d] p-3.5 sm:p-4 md:order-none md:row-span-2">
          <div className="text-center">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#d4af63]">
              {locale === 'zh-TW' ? '紫微斗數中宮命盤' : 'Zi Wei Dou Shu Astrolabe'}
            </div>
            <div className="mt-1 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {data.fiveElementsClass[locale]}
            </div>
            <div className="mt-1 text-xs text-slate-300">
              {locale === 'zh-TW' ? '命主：' : 'Soul Star: '}
              <strong className="text-white">{data.soulStar[locale]}</strong> ·{' '}
              {locale === 'zh-TW' ? '身主：' : 'Body Star: '}
              <strong className="text-white">{data.bodyStar[locale]}</strong>
            </div>
            <div className="mt-0.5 text-xs text-emerald-300">{data.bodyPalaceName[locale]}</div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
            <div className="text-[11px] font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '生年四化飛星 (Four Transformations)' : 'Natal Four Transformations'}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {data.fourTransformations.map((ft, idx) => (
                <div key={idx} className="rounded bg-slate-900/80 px-2 py-1 text-slate-200">
                  <span className="font-bold text-[#f0d593]">{ft.label[locale].split('（')[0].split(' (')[0]}</span>:{' '}
                  {ft.star[locale]} ({ft.palace[locale]})
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 1 Right */}
        {renderPalaceCell('酉')}

        {/* Row 2 Left & Right */}
        {renderPalaceCell('卯')}
        {renderPalaceCell('戌')}

        {/* Row 3 */}
        {GRID_BRANCHES[3].map((b) => renderPalaceCell(b!))}
      </div>

      {/* Decadal & Yearly Flying Star Four Transformations (飛星四化派) */}
      {data.horoscope && (
        <div className="rounded-xl border border-[#d4af63]/40 bg-[#d4af63]/10 p-4 text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-[#f8e7bc]">
              ✦{' '}
              {locale === 'zh-TW'
                ? `${data.horoscope.targetYear} 紫微飛星四化運限（虛歲 ${data.horoscope.nominalAge} 歲）`
                : `${data.horoscope.targetYear} Zi Wei Flying Star Horoscope (Age ${data.horoscope.nominalAge})`}
            </strong>
            <span className="font-mono-astro text-[11px] text-emerald-300">
              {locale === 'zh-TW' ? '大限 ' : 'Decadal '}
              {data.horoscope.decadalGanZhi} · {locale === 'zh-TW' ? '流年 ' : 'Yearly '}
              {data.horoscope.yearlyGanZhi}
            </span>
          </div>
          <p className="leading-relaxed text-slate-100">{data.horoscope.flyingStarSummary[locale]}</p>
        </div>
      )}

      {/* Deep 6-Palace Readings + Four Transformations Explained */}
      <div className="space-y-3 pt-2">
        <div className="text-xs font-bold text-[#f0d593]">
          {locale === 'zh-TW'
            ? '六大核心宮位主星深度詳解（命・官・財・夫・遷・福）'
            : 'Deep Analysis of 6 Core Zi Wei Palaces'}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.keyPalaceReadings.map((kp) => (
            <div key={kp.palaceKey} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#f8e7bc]">{kp.palaceName[locale]}</span>
                <span className="rounded bg-[#d4af63]/15 px-2 py-0.5 text-[11px] font-medium text-[#f0d593]">
                  {kp.starsDisplay[locale]}
                </span>
              </div>
              <p className="leading-relaxed text-slate-300">{kp.interpretation[locale]}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {data.fourTransformations.map((ft, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 text-xs">
              <div className="font-semibold text-emerald-300">
                {ft.label[locale]} — {ft.star[locale]}（{ft.palace[locale]}）
              </div>
              <p className="mt-1 leading-relaxed text-slate-300">{ft.deepMeaning[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
