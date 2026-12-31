'use client';

import React from 'react';
import {
  Compass,
  Flame,
  Orbit,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  HeluoMeihuaResult,
  Locale,
  SanShiExtendedResult,
  TechniqueProvenanceCard,
  WesternPredictiveResult,
} from '@/lib/types';

/** Standardized verifiable provenance footer attached to every single school card */
export function ProvenanceFooter({
  card,
  locale,
}: {
  card?: TechniqueProvenanceCard;
  locale: Locale;
}) {
  if (!card) return null;
  const pillCls =
    card.status === 'verified'
      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
      : card.status === 'degraded'
      ? 'border-amber-500/35 bg-amber-500/10 text-amber-300'
      : 'border-slate-700 bg-slate-900 text-slate-400';

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-2 text-[10.5px] text-slate-400">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded bg-[#d4af63]/20 px-1.5 py-0.5 font-mono-astro font-bold text-[#f8e7bc]">
          {card.citeId}
        </span>
        <ShieldCheck className="h-3 w-3 text-emerald-400 shrink-0" />
        <span className="text-slate-300">{card.convention[locale]}</span>
        <span className="hidden text-slate-600 sm:inline">|</span>
        <span className="hidden text-slate-400 sm:inline">{card.engineSource[locale]}</span>
      </div>
      <span className={`rounded-full border px-2 py-0.5 font-semibold ${pillCls}`}>
        {card.statusNote[locale]}
      </span>
    </div>
  );
}

/** Eastern School #11 [E11]: San Shi United (太乙神數 + 大六壬金口訣 + 三式合一) */
export function SanShiUnitedView({
  data,
  locale,
}: {
  data: SanShiExtendedResult;
  locale: Locale;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#f0d593]" />
          <h4 className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '十一、古代最高三式合一（太乙神數 × 大六壬金口訣 × 奇門）'
              : '11. San Shi United (Taiyi Shenshu × Jinkoujue × Qi Men)'}
          </h4>
        </div>
        <span className="rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-0.5 font-mono-astro text-xs font-bold text-emerald-200">
          {locale === 'zh-TW'
            ? `三式共振 ${data.sanShiUnited.harmonyScore}%`
            : `San Shi Coherence ${data.sanShiUnited.harmonyScore}%`}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 text-xs">
        {/* Taiyi Shenshu */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <strong className="text-[#f0d593]">
              {locale === 'zh-TW' ? '太乙神數（天時大勢）' : 'Taiyi Shenshu (Macro Heaven Timing)'}
            </strong>
            <span className="font-mono-astro text-[11px] text-slate-400">
              {locale === 'zh-TW' ? `第 ${data.taiyi.bureauNumber} 局` : `Bureau #${data.taiyi.bureauNumber}`}
            </span>
          </div>
          <div className="font-semibold text-white">{data.taiyi.palaceName[locale]}</div>
          <div className="rounded-lg bg-slate-900/90 px-2.5 py-1.5 text-[11.5px] text-emerald-200">
            {data.taiyi.stance[locale]}
          </div>
          <p className="leading-relaxed text-slate-300">{data.taiyi.macroVerdict[locale]}</p>
        </div>

        {/* Jinkoujue 4-Tier Vertical Chart */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
          <strong className="block text-[#f0d593]">
            {locale === 'zh-TW' ? '大六壬金口訣（四位直斷）' : 'Jinkoujue (Four-Tier Direct Oracle)'}
          </strong>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {[
              { label: locale === 'zh-TW' ? '人元' : 'RenYuan', val: data.jinkou.renYuan },
              { label: locale === 'zh-TW' ? '貴神' : 'GuiShen', val: data.jinkou.guiShen[locale].split(' ')[0] },
              { label: locale === 'zh-TW' ? '將神' : 'JiangShen', val: data.jinkou.jiangShen },
              { label: locale === 'zh-TW' ? '地分' : 'DiFen', val: data.jinkou.diFen },
            ].map((tier, idx) => (
              <div key={idx} className="rounded-lg border border-[#d4af63]/30 bg-slate-900 p-2">
                <div className="text-[10px] text-slate-400">{tier.label}</div>
                <div className="mt-0.5 font-serif-celestial text-sm font-bold text-[#f8e7bc]">
                  {tier.val}
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-slate-400">{data.jinkou.elementFlow[locale]}</div>
          <p className="leading-relaxed text-slate-300">{data.jinkou.verdict[locale]}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[#d4af63]/35 bg-[#d4af63]/10 p-3.5 text-xs space-y-1.5">
        <div className="font-semibold text-[#f8e7bc]">{data.sanShiUnited.heavenEarthHumanVerdict[locale]}</div>
        <div className="text-slate-200">{data.sanShiUnited.strategicDirective[locale]}</div>
      </div>
    </div>
  );
}

/** Eastern School #12 [E12]: Heluo Lishu & Meihua Yishu */
export function HeluoMeihuaView({
  data,
  locale,
}: {
  data: HeluoMeihuaResult;
  locale: Locale;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#f0d593]" />
          <h4 className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '十二、河洛理數（先天／後天元堂）× 梅花易數（體用生克）'
              : '12. Heluo Lishu (Pre/Post-Heaven) × Meihua Yishu (Ti-Yong)'}
          </h4>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <strong className="text-[#f0d593]">
              {locale === 'zh-TW' ? '河洛理數命卦' : 'Heluo Lishu Life Hexagrams'}
            </strong>
            <span className="font-mono-astro text-[11px] text-slate-400">
              {locale === 'zh-TW'
                ? `天數 ${data.heluo.heavenNumber} · 地數 ${data.heluo.earthNumber}`
                : `Heaven ${data.heluo.heavenNumber} · Earth ${data.heluo.earthNumber}`}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '先天本命卦' : 'Pre-Heaven'}</div>
              <div className="mt-0.5 font-semibold text-white">{data.heluo.preHeavenHexagram[locale]}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2.5">
              <div className="text-[10px] text-slate-400">
                {locale === 'zh-TW' ? `後天演化卦（元堂第${data.heluo.yuantangLine}爻）` : `Post-Heaven (Line ${data.heluo.yuantangLine})`}
              </div>
              <div className="mt-0.5 font-semibold text-[#f8e7bc]">{data.heluo.postHeavenHexagram[locale]}</div>
            </div>
          </div>
          <p className="leading-relaxed text-slate-300">{data.heluo.lifeTone[locale]}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <strong className="text-[#f0d593]">
              {locale === 'zh-TW' ? '梅花易數體用直斷' : 'Meihua Yishu Ti-Yong Reading'}
            </strong>
            <span className="rounded bg-[#d4af63]/15 px-2 py-0.5 font-mono-astro text-[10.5px] text-[#f8e7bc]">
              {locale === 'zh-TW' ? `第 ${data.meihua.changingLine} 爻動` : `Moving L${data.meihua.changingLine}`}
            </span>
          </div>
          <div className="font-semibold text-emerald-300">{data.meihua.tiYongRelation[locale]}</div>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-300">
            <span className="rounded bg-slate-900 px-2 py-0.5">
              {locale === 'zh-TW' ? `體卦：${data.meihua.tiElement['zh-TW']}` : `Ti: ${data.meihua.tiElement.en}`}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5">
              {locale === 'zh-TW' ? `用卦：${data.meihua.yongElement['zh-TW']}` : `Yong: ${data.meihua.yongElement.en}`}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5">
              {locale === 'zh-TW' ? `互卦：${data.meihua.mutualHexagram['zh-TW']}` : `Mutual: ${data.meihua.mutualHexagram.en}`}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{data.meihua.outcomeVerdict[locale]}</p>
        </div>
      </div>
    </div>
  );
}

/** Western School #15 [E15]: Western Predictive Quartet (Solar Return + Profections + Firdaria + Solar Arc & Transits) */
export function WesternPredictiveView({
  data,
  locale,
}: {
  data: WesternPredictiveResult;
  locale: Locale;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Orbit className="h-4 w-4 text-sky-300" />
          <h4 className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? `西洋深度推運四重奏（${data.targetYear} 太陽返照・小限・法達星限・過境）`
              : `Western Predictive Quartet (${data.targetYear} Solar Return · Profections · Firdaria · Transits)`}
          </h4>
        </div>
        <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2.5 py-0.5 font-mono-astro text-[11px] text-sky-200">
          SR Err {data.solarReturn.longitudeErrorDeg.toFixed(5)}°
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3 text-xs">
        {/* Solar Return */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-1.5">
          <div className="font-bold text-sky-300">
            {locale === 'zh-TW' ? '① 精確太陽返照盤 (Solar Return)' : '1. Exact Solar Return'}
          </div>
          <div className="font-mono-astro text-[11px] text-[#f8e7bc]">
            {data.solarReturn.exactLocalDisplay}
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-300">
            <span className="rounded bg-slate-900 px-2 py-0.5">
              ASC {data.solarReturn.ascendantSign[locale]}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5">
              {locale === 'zh-TW' ? `太陽第${data.solarReturn.sunHouse}宮` : `Sun H${data.solarReturn.sunHouse}`}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5">
              ☽ {data.solarReturn.moonSign[locale]}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{data.solarReturn.annualTheme[locale]}</p>
        </div>

        {/* Annual Profections */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-1.5">
          <div className="font-bold text-sky-300">
            {locale === 'zh-TW' ? '② 古希臘小限法 (Annual Profection)' : '2. Annual Profection'}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">
              {locale === 'zh-TW'
                ? `實歲 ${data.profection.ageInTargetYear} 歲 → 第 ${data.profection.profectedHouse} 宮`
                : `Age ${data.profection.ageInTargetYear} → House ${data.profection.profectedHouse}`}
            </span>
            <span className="rounded bg-[#d4af63]/15 px-2 py-0.5 font-semibold text-[#f8e7bc]">
              {data.profection.timeLord[locale]}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{data.profection.verdict[locale]}</p>
        </div>

        {/* Persian Firdaria */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-1.5">
          <div className="font-bold text-sky-300">
            {locale === 'zh-TW' ? '③ 波斯法達星限 (Firdaria)' : '3. Persian Firdaria'}
          </div>
          <div className="text-[11px] text-slate-400">{data.firdaria.sectLabel[locale]}</div>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded bg-slate-900 px-2 py-0.5 font-semibold text-[#f8e7bc]">
              {locale === 'zh-TW' ? `大限 ${data.firdaria.majorLord['zh-TW']} (${data.firdaria.majorRange})` : `Major ${data.firdaria.majorLord.en} (${data.firdaria.majorRange})`}
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5 text-sky-200">
              {locale === 'zh-TW' ? `小限 ${data.firdaria.subLord['zh-TW']} (${data.firdaria.subRange})` : `Sub ${data.firdaria.subLord.en}`}
            </span>
          </div>
          <p className="leading-relaxed text-slate-300">{data.firdaria.meaning[locale]}</p>
        </div>
      </div>

      {/* Solar Arc & Active Outer Transits */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-[#f0d593]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {locale === 'zh-TW'
                ? `④ 太陽弧推運（+${data.solarArcAndTransits.solarArcDeg}° → ${data.solarArcAndTransits.directedSunSign['zh-TW']}）與年度外行星過境`
                : `4. Solar Arc (+${data.solarArcAndTransits.solarArcDeg}° → ${data.solarArcAndTransits.directedSunSign.en}) & Outer Transits`}
            </span>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {data.solarArcAndTransits.activeTransits.map((tr, i) => (
            <div
              key={i}
              className={`rounded-lg border p-2.5 space-y-1 ${
                tr.tone === 'harmonious'
                  ? 'border-emerald-500/30 bg-emerald-950/20'
                  : tr.tone === 'challenge'
                  ? 'border-amber-500/30 bg-amber-950/20'
                  : 'border-sky-500/30 bg-sky-950/20'
              }`}
            >
              <div className="flex items-center justify-between font-semibold text-white">
                <span>
                  {tr.transitPlanet[locale]} {tr.aspect[locale]} {tr.natalPoint[locale]}
                </span>
                {tr.orbDeg > 0 && (
                  <span className="font-mono-astro text-[10px] text-slate-400">
                    orb {tr.orbDeg}°
                  </span>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">{tr.interpretation[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
