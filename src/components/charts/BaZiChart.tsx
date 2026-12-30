'use client';

import React from 'react';
import { BaZiResult, Locale } from '@/lib/types';

interface Props {
  data: BaZiResult;
  locale: Locale;
}

const EL_STYLE: Record<string, { text: string; bg: string; bar: string; zh: string }> = {
  Wood: { text: 'text-emerald-300', bg: 'bg-emerald-500/15 border-emerald-400/30', bar: 'bg-emerald-400', zh: '木' },
  Fire: { text: 'text-rose-300', bg: 'bg-rose-500/15 border-rose-400/30', bar: 'bg-rose-400', zh: '火' },
  Earth: { text: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-400/30', bar: 'bg-amber-400', zh: '土' },
  Metal: { text: 'text-slate-200', bg: 'bg-slate-400/15 border-slate-300/30', bar: 'bg-slate-200', zh: '金' },
  Water: { text: 'text-sky-300', bg: 'bg-sky-500/15 border-sky-400/30', bar: 'bg-sky-400', zh: '水' },
};

export function BaZiChart({ data, locale }: Props) {
  const pillars = [data.pillars.year, data.pillars.month, data.pillars.day, data.pillars.hour];

  return (
    <div className="space-y-5">
      {/* Header Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span>
          {locale === 'zh-TW' ? '農曆真太陽時：' : 'True Solar Lunar: '}
          <strong className="text-[#f0d593]">{data.lunarDateStr}</strong>
        </span>
        <span>
          {locale === 'zh-TW' ? '生肖：' : 'Zodiac: '}
          <strong className="text-[#f0d593]">{data.zodiac[locale]}</strong> ·{' '}
          {locale === 'zh-TW' ? '節氣：' : 'Solar Term: '}
          <strong className="text-emerald-300">{data.solarTerm.current[locale]}</strong>
        </span>
      </div>

      {/* Four Pillars Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {pillars.map((p, idx) => {
          const stStyle = EL_STYLE[p.stemElement];
          const brStyle = EL_STYLE[p.branchElement];
          const isDay = idx === 2;
          return (
            <div
              key={idx}
              className={`rounded-xl border p-3.5 text-center transition ${
                isDay
                  ? 'border-[#d4af63]/60 bg-[#d4af63]/10 shadow-[0_0_24px_rgba(212,175,99,0.14)]'
                  : 'border-slate-700/70 bg-slate-900/60'
              }`}
            >
              <div className="text-[11px] font-medium text-slate-400">{p.label[locale]}</div>
              <div className="mt-1 text-xs font-semibold text-[#f0d593]">{p.tenGod[locale]}</div>

              <div className="my-3 flex flex-col items-center gap-2">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg border font-serif-celestial text-2xl font-bold ${stStyle.bg} ${stStyle.text}`}
                >
                  {p.stem}
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg border font-serif-celestial text-2xl font-bold ${brStyle.bg} ${brStyle.text}`}
                >
                  {p.branch}
                </div>
              </div>

              <div className="space-y-1 border-t border-slate-800 pt-2 text-[11px] text-slate-300">
                <div>
                  <span className="text-slate-500">{locale === 'zh-TW' ? '藏干 ' : 'Hidden '}</span>
                  {p.hiddenStems.map((hs) => hs.stem).join(' ')}
                </div>
                <div className="text-slate-400">
                  {p.naYin[locale]} · {p.lifeStage[locale]}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Five Elements Balance + Day Master */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '五行月令加權能量分佈' : 'Seasonal Five-Elements Balance'}
            </span>
            <span className="text-slate-400">
              {locale === 'zh-TW' ? '日主強度 ' : 'Strength '}
              <strong className="font-mono-astro text-white">{data.dayMaster.strengthScore}%</strong>
            </span>
          </div>
          <div className="space-y-2.5">
            {(['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const).map((el) => {
              const pct = data.fiveElements[el];
              const isFav = data.favorableElements.includes(el);
              return (
                <div key={el} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className={`font-medium ${EL_STYLE[el].text}`}>
                      {locale === 'zh-TW' ? `${EL_STYLE[el].zh} (${el})` : `${el} (${EL_STYLE[el].zh})`}
                      {isFav && (
                        <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          {locale === 'zh-TW' ? '喜用' : 'Favorable'}
                        </span>
                      )}
                    </span>
                    <span className="font-mono-astro text-slate-300">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${EL_STYLE[el].bar}`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
          <div className="text-xs font-semibold text-[#f0d593]">
            {locale === 'zh-TW' ? '日主特質・神煞・流年互動' : 'Day Master · Shen Sha · Annual Cycle'}
          </div>
          <p className="text-xs leading-relaxed text-slate-200">{data.dayMaster.archetype[locale]}</p>
          <p className="text-xs leading-relaxed text-emerald-300">{data.annualPillar.interaction[locale]}</p>
          {data.shenSha.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {data.shenSha.map((s, i) => (
                <span
                  key={i}
                  className="rounded-md border border-[#d4af63]/30 bg-[#d4af63]/10 px-2 py-0.5 text-[11px] text-[#f0d593]"
                >
                  {s[locale].split('（')[0]}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Da Yun 10-Year Timeline */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
        <div className="text-xs font-semibold text-[#f0d593]">
          {locale === 'zh-TW' ? '十年大運流轉軌跡與逐運評級 (Da Yun Cycles)' : '10-Year Da Yun Life Cycles & Ratings'}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {data.daYun.map((dy, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 text-left ${
                dy.isCurrent
                  ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_rgba(52,211,153,0.2)]'
                  : 'border-slate-800 bg-slate-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-serif-celestial text-base font-bold text-[#f4efe6]">
                  {dy.stem}
                  {dy.branch}
                </span>
                <span className="font-mono-astro text-[10px] text-slate-400">
                  {dy.startYear}–{dy.endYear}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[10px]">
                <span className="text-[#f0d593]">{dy.tenGodLabel[locale]}</span>
                <span className="font-mono-astro text-slate-400">
                  {dy.startAge}–{dy.endAge}
                  {locale === 'zh-TW' ? '歲' : 'y'}
                </span>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-300">{dy.commentary[locale]}</p>
              {dy.isCurrent && (
                <div className="mt-1 inline-block rounded bg-emerald-500/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-200">
                  {locale === 'zh-TW' ? '★ 當前大運' : '★ CURRENT'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Ge Ju, Deep Narrative, Branch Dynamics & Suitable Industries */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#d4af63]/30 bg-slate-950/70 p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-[#f8e7bc]">
            {locale === 'zh-TW' ? `命局格局：${data.geJu.name['zh-TW']}` : `Chart Structure: ${data.geJu.name.en}`}
          </div>
          <p className="leading-relaxed text-slate-200">{data.deepNarrative[locale]}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3 text-xs">
          <div>
            <div className="mb-1.5 font-semibold text-emerald-300">
              {locale === 'zh-TW'
                ? `${data.annualPillar.year} 流年刑沖合害精細掃描`
                : `${data.annualPillar.year} Annual Branch Clashes & Harmonies`}
            </div>
            <div className="space-y-1.5">
              {data.annualPillar.branchDynamics.map((bd, i) => (
                <div key={i} className="rounded bg-slate-900/80 px-2.5 py-1.5 leading-relaxed text-slate-200">
                  • {bd[locale]}
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '五行喜用最適配產業與職能' : 'Best-Fit Industries by Favorable Elements'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.suitableIndustries.map((ind, i) => (
                <span key={i} className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200">
                  {ind[locale]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
