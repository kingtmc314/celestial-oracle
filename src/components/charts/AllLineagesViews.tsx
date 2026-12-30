'use client';

import React from 'react';
import {
  AngelOracleResult,
  AstroDiceResult,
  BoneWeightResult,
  ChakraResult,
  DaLiuRenResult,
  EnneagramAkashicResult,
  FengShuiResult,
  KabbalahResult,
  LenormandResult,
  Locale,
  PalmistryFaceResult,
  TiebanResult,
  VedicResult,
} from '@/lib/types';

// 6. 大六壬神課
export function DaLiuRenView({ data, locale }: { data: DaLiuRenResult; locale: Locale }) {
  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
        <span>
          {locale === 'zh-TW' ? '月將：' : 'Month General: '}
          <strong className="text-[#f0d593]">{data.monthGeneral[locale]}</strong> ·{' '}
          {locale === 'zh-TW' ? '占時：' : 'Hour: '}
          <strong className="text-white">{data.hourBranch}時</strong>
        </span>
        <span className="rounded-full border border-[#d4af63]/40 bg-[#d4af63]/15 px-3 py-0.5 font-semibold text-[#f8e7bc]">
          {data.keTi[locale]}
        </span>
      </div>

      {/* Four Lessons */}
      <div>
        <div className="mb-2 font-semibold text-[#f0d593]">
          {locale === 'zh-TW' ? '四課（天盤臨地盤與十二天將）' : 'Four Lessons (Si Ke)'}
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {data.fourLessons.map((l, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
              <div className="text-[10px] text-slate-400">{l.label[locale]}</div>
              <div className="mt-1 text-[11px] font-semibold text-sky-300">{l.deity[locale].split('（')[0]}</div>
              <div className="my-2 flex flex-col items-center font-serif-celestial text-xl font-bold">
                <span className="text-[#f8e7bc]">{l.upper}</span>
                <span className="text-[10px] text-slate-500">▼</span>
                <span className="text-slate-300">{l.lower}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Three Transmissions */}
      <div>
        <div className="mb-2 font-semibold text-emerald-300">
          {locale === 'zh-TW' ? '三傳遞進（初傳發用 → 中傳演變 → 末傳歸宿）' : 'Three Transmissions (San Chuan)'}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {data.threeTransmissions.map((tr, i) => (
            <div key={i} className="rounded-xl border border-[#d4af63]/30 bg-slate-950/75 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#f0d593]">{tr.stage[locale]}</span>
                <span className="rounded bg-[#d4af63]/20 px-2 py-0.5 font-serif-celestial text-base font-bold text-[#f8e7bc]">
                  {tr.branch}
                </span>
              </div>
              <div className="text-[11px] text-emerald-300">
                {tr.sixRelation[locale]} · {tr.deity[locale].split('（')[0]}
              </div>
              <p className="leading-relaxed text-slate-300">{tr.meaning[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 7. 鐵板神數
export function TiebanView({ data, locale }: { data: TiebanResult; locale: Locale }) {
  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-3 text-slate-300">
        <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5">
          {locale === 'zh-TW' ? '皇極太玄數：' : 'Tai-Xuan Sum: '}
          <strong className="font-mono-astro text-[#f8e7bc]">{data.taiXuanTotal}</strong>
        </span>
        <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5">
          {locale === 'zh-TW' ? '真太陽時考刻：' : 'Solar Quarter-Hour: '}
          <strong className="font-mono-astro text-emerald-300">
            {locale === 'zh-TW' ? `第 ${data.quarterHourKe} 刻` : `Ke #${data.quarterHourKe}`}
          </strong>
        </span>
        <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5">
          {locale === 'zh-TW' ? '先天／後天命卦：' : 'Pre/Post Hexagrams: '}
          <strong className="text-[#f0d593]">
            {data.preHeavenHexagram[locale]} / {data.postHeavenHexagram[locale]}
          </strong>
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {data.clauses.map((c) => (
          <div
            key={c.code}
            className="rounded-xl border border-[#d4af63]/35 bg-gradient-to-b from-[#171e38] to-slate-950 p-4 space-y-2"
          >
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-semibold text-[#f0d593]">{c.category[locale]}</span>
              <span className="rounded bg-[#d4af63]/20 px-1.5 py-0.5 font-mono-astro font-bold text-[#f8e7bc]">
                #{c.code}
              </span>
            </div>
            <div className="font-serif-celestial text-sm font-bold leading-relaxed text-[#f8e7bc]">
              {c.verse[locale]}
            </div>
            <p className="leading-relaxed text-slate-300">{c.explanation[locale]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// 8. 袁天罡稱骨算命
export function BoneWeightView({ data, locale }: { data: BoneWeightResult; locale: Locale }) {
  return (
    <div className="grid gap-4 md:grid-cols-12 text-xs">
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#d4af63]/45 bg-[#d4af63]/10 p-5 text-center md:col-span-4">
        <div className="text-[11px] uppercase tracking-widest text-[#d4af63]">
          {locale === 'zh-TW' ? '袁天罡稱骨總重' : 'Yuan Tiangang Weight'}
        </div>
        <div className="mt-2 font-serif-celestial text-3xl font-bold text-[#f8e7bc]">
          {locale === 'zh-TW' ? data.weightDisplayZh : `${data.totalLiang} Liang`}
        </div>
        <div className="mt-2 flex gap-2 font-mono-astro text-[10.5px] text-slate-300">
          <span>年 {data.breakdown.year}</span>
          <span>月 {data.breakdown.month}</span>
          <span>日 {data.breakdown.day}</span>
          <span>時 {data.breakdown.hour}</span>
        </div>
        <div className="mt-2 rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-semibold text-emerald-200">
          {data.tier[locale]}
        </div>
      </div>

      <div className="space-y-3 md:col-span-8">
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
          <div className="mb-1 text-[11px] font-semibold text-[#d4af63]">
            {locale === 'zh-TW' ? '古本稱骨詩訣' : 'Classical Destiny Verse'}
          </div>
          <p className="font-serif-celestial text-sm font-bold leading-relaxed text-[#f8e7bc]">
            {data.poem[locale]}
          </p>
        </div>
        <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 leading-relaxed text-slate-200">
          {data.interpretation[locale]}
        </p>
      </div>
    </div>
  );
}

// 9. 風水八宅明鏡 ＋ 玄空流年九宮飛星
const LUOSHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export function FengShuiView({ data, locale }: { data: FengShuiResult; locale: Locale }) {
  const byPalace = new Map(data.flyingStarsGrid.map((g) => [g.palaceNum, g]));
  return (
    <div className="space-y-5 text-xs">
      {/* Ming Gua & BaZhai 4 Good / 4 Caution */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <strong className="text-emerald-300">
              {locale === 'zh-TW' ? `八宅本命：${data.mingGuaName['zh-TW']}（四吉方）` : `${data.mingGuaName.en} — 4 Auspicious Directions`}
            </strong>
          </div>
          {data.auspiciousDirections.map((d, i) => (
            <div key={i} className="rounded-lg bg-slate-950/70 px-3 py-2">
              <div className="flex justify-between font-semibold">
                <span className="text-emerald-200">{d.star[locale]}</span>
                <span className="text-[#f8e7bc]">{d.direction[locale]}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-300">{d.use[locale]}</div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-500/6 p-4 space-y-2">
          <strong className="text-rose-300">
            {locale === 'zh-TW' ? '本命四凶方與現代居家化解法' : '4 Caution Directions & Remedies'}
          </strong>
          {data.inauspiciousDirections.map((d, i) => (
            <div key={i} className="rounded-lg bg-slate-950/70 px-3 py-2">
              <div className="flex justify-between font-semibold">
                <span className="text-rose-200">{d.star[locale]}</span>
                <span className="text-slate-200">{d.direction[locale]}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">{d.remedy[locale]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Annual Xuan Kong Flying Stars 3x3 */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-[#f0d593]">
            {locale === 'zh-TW'
              ? `${data.targetYear} 年玄空九宮飛星盤（${data.centerFlyingStar} 星入中宮・上南下北）`
              : `${data.targetYear} Xuan Kong Annual Flying Stars (Center Star ${data.centerFlyingStar})`}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {LUOSHU_LAYOUT.map((pNum) => {
            const cell = byPalace.get(pNum);
            if (!cell) return null;
            const style =
              cell.starNum === 9 || cell.starNum === 8
                ? 'border-[#d4af63] bg-[#d4af63]/14'
                : cell.quality === 'auspicious'
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : cell.quality === 'caution'
                ? 'border-rose-500/40 bg-rose-500/10'
                : 'border-slate-700 bg-slate-950/70';
            return (
              <div key={pNum} className={`rounded-xl border p-2 text-[10.5px] sm:p-3 sm:text-xs ${style}`}>
                <div className="flex items-center justify-between text-[9.5px] text-slate-400 sm:text-[10px]">
                  <span>{cell.direction[locale]}</span>
                  <span className="font-mono-astro text-xs font-bold text-[#f8e7bc] sm:text-sm">★ {cell.starNum}</span>
                </div>
                <div className="mt-1 font-semibold leading-snug text-white">{cell.starName[locale]}</div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-300 sm:text-[10.5px]">{cell.advice[locale]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 10. 麻衣神相：手相與面相
export function PalmistryFaceView({ data, locale }: { data: PalmistryFaceResult; locale: Locale }) {
  return (
    <div className="space-y-3 text-xs">
      <div className="inline-block rounded-full border border-[#d4af63]/40 bg-[#d4af63]/10 px-3 py-0.5 font-semibold text-[#f0d593]">
        {data.archetype[locale]}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
          <div className="font-semibold text-[#f8e7bc]">
            ✋ {locale === 'zh-TW' ? '手相掌紋與五行手型' : 'Palmistry & Hand Element'}
          </div>
          {data.palmInsights.map((p, i) => (
            <p key={i} className="leading-relaxed text-slate-200">
              • {p[locale]}
            </p>
          ))}
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
          <div className="font-semibold text-[#f8e7bc]">
            👁️ {locale === 'zh-TW' ? '面相三停與財帛官祿宮' : 'Physiognomy (Face Reading)'}
          </div>
          {data.faceInsights.map((f, i) => (
            <p key={i} className="leading-relaxed text-slate-200">
              • {f[locale]}
            </p>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/8 p-3 text-emerald-100">
        {data.crossValidation[locale]}
      </div>
    </div>
  );
}

// 12. 印度吠陀占星 (Vedic Jyotish)
export function VedicView({ data, locale }: { data: VedicResult; locale: Locale }) {
  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-[#d4af63]/40 bg-[#d4af63]/10 p-3">
          <div className="text-[10px] text-slate-400">Lahiri Ayanamsa</div>
          <div className="mt-1 font-mono-astro text-lg font-bold text-[#f8e7bc]">{data.ayanamsaDeg}°</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '恆星上升 (Lagna)' : 'Sidereal Lagna'}</div>
          <div className="mt-1 font-semibold text-emerald-300">
            {data.siderealAscendant.sign[locale]} {data.siderealAscendant.degree}°
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '恆星太陽 (Surya)' : 'Sidereal Sun'}</div>
          <div className="mt-1 font-semibold text-[#f0d593]">
            {data.siderealSun.sign[locale]} {data.siderealSun.degree}°
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '恆星月亮 (Chandra)' : 'Sidereal Moon'}</div>
          <div className="mt-1 font-semibold text-sky-300">
            {data.siderealMoon.sign[locale]} {data.siderealMoon.degree}°
          </div>
        </div>
      </div>

      {/* 27 Nakshatra Card */}
      <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm text-[#f8e7bc]">
            ☾ {locale === 'zh-TW' ? `第 ${data.nakshatra.number} 月宿：` : `Nakshatra #${data.nakshatra.number}: `}
            {data.nakshatra.name[locale]}（Pada {data.nakshatra.pada}）
          </strong>
          <span className="text-sky-200">
            {locale === 'zh-TW' ? '主宰星：' : 'Ruler: '}
            {data.nakshatra.ruler[locale]} · {data.nakshatra.symbol[locale]}
          </span>
        </div>
        <p className="leading-relaxed text-slate-100">{data.nakshatra.traits[locale]}</p>
      </div>

      {/* 120-Year Vimshottari Mahadasha Timeline */}
      <div className="space-y-2">
        <div className="font-semibold text-[#f0d593]">
          {locale === 'zh-TW'
            ? 'Vimshottari 120 年行星大運時間軸 (Mahadasha)'
            : '120-Year Vimshottari Planetary Mahadasha Timeline'}
        </div>
        <p className="text-emerald-300">{data.currentDashaSummary[locale]}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {data.dashas.map((d, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-center ${
                d.isCurrent
                  ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_15px_rgba(52,211,153,0.22)]'
                  : 'border-slate-800 bg-slate-950/60'
              }`}
            >
              <div className="font-semibold text-[#f8e7bc]">{d.lord[locale].split(' ')[0]}</div>
              <div className="mt-0.5 font-mono-astro text-[10px] text-slate-400">
                {d.startYear}–{d.endYear}
              </div>
              <div className="font-mono-astro text-[9.5px] text-slate-500">{d.years}y</div>
              {d.isCurrent && (
                <div className="mt-1 text-[9px] font-bold text-emerald-300">
                  {locale === 'zh-TW' ? '★ 當前' : 'NOW'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 14. 雷諾曼 36 牌陣
export function LenormandView({ data, locale }: { data: LenormandResult; locale: Locale }) {
  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {data.cards.map((c, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-3 text-center ${
              idx === 2
                ? 'border-[#d4af63] bg-[#d4af63]/15 shadow-[0_0_18px_rgba(212,175,99,0.18)]'
                : c.tone === 'positive'
                ? 'border-emerald-500/35 bg-emerald-500/8'
                : c.tone === 'challenge'
                ? 'border-rose-500/35 bg-rose-500/8'
                : 'border-slate-800 bg-slate-950/70'
            }`}
          >
            <div className="font-mono-astro text-[10px] text-slate-400">
              {idx === 2 ? (locale === 'zh-TW' ? '★ 中心樞紐' : '★ PIVOT') : `#0${idx + 1}`}
            </div>
            <div className="my-2 text-2xl">{c.symbol}</div>
            <div className="font-semibold text-[#f8e7bc]">{c.name[locale]}</div>
            <div className="mt-1 text-[10.5px] text-slate-300">{c.keywords[locale]}</div>
          </div>
        ))}
      </div>
      <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
        {data.pairSynthesis.map((ps, i) => (
          <p key={i} className="leading-relaxed text-slate-200">
            {ps[locale]}
          </p>
        ))}
      </div>
    </div>
  );
}

// 16. 卡巴拉生命之樹 SVG (Kabbalah Tree of Life)
const SEPH_POS: Record<number, { x: number; y: number; label: string }> = {
  1: { x: 140, y: 28, label: '1' },
  2: { x: 215, y: 68, label: '2' },
  3: { x: 65, y: 68, label: '3' },
  4: { x: 215, y: 138, label: '4' },
  5: { x: 65, y: 138, label: '5' },
  6: { x: 140, y: 175, label: '6' },
  7: { x: 215, y: 222, label: '7' },
  8: { x: 65, y: 222, label: '8' },
  9: { x: 140, y: 262, label: '9' },
  10: { x: 140, y: 318, label: '10' },
};
const TREE_PATHS: [number, number][] = [
  [1, 2], [1, 3], [1, 6], [2, 3], [2, 4], [2, 6], [3, 5], [3, 6],
  [4, 5], [4, 6], [4, 7], [5, 6], [5, 8], [6, 7], [6, 8], [6, 9],
  [7, 8], [7, 9], [7, 10], [8, 9], [8, 10], [9, 10],
];

export function KabbalahView({ data, locale }: { data: KabbalahResult; locale: Locale }) {
  return (
    <div className="grid gap-5 md:grid-cols-12 text-xs">
      <div className="flex flex-col items-center justify-center md:col-span-5">
        <svg viewBox="0 0 280 348" className="w-full max-w-[260px]">
          {TREE_PATHS.map(([a, b], idx) => (
            <line
              key={idx}
              x1={SEPH_POS[a].x}
              y1={SEPH_POS[a].y}
              x2={SEPH_POS[b].x}
              y2={SEPH_POS[b].y}
              stroke="rgba(212,175,99,0.28)"
              strokeWidth="1.2"
            />
          ))}
          {Object.entries(SEPH_POS).map(([numStr, pos]) => {
            const num = Number(numStr);
            const isDom = num === data.dominantSephirah.number;
            const score = data.sephirothActivation[num] || 60;
            return (
              <g key={num}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isDom ? 19 : 14}
                  fill={isDom ? '#d4af63' : '#111936'}
                  stroke={isDom ? '#ffffff' : score >= 75 ? '#34d399' : '#d4af63'}
                  strokeWidth={isDom ? 2.2 : 1.3}
                />
                <text
                  x={pos.x}
                  y={pos.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isDom ? '#060913' : '#f8e7bc'}
                  fontSize={isDom ? '12' : '10.5'}
                  fontWeight="700"
                  className="font-mono-astro"
                >
                  {num}
                </text>
              </g>
            );
          })}
          <text x="65" y="340" textAnchor="middle" fill="#94a3b8" fontSize="9">
            {locale === 'zh-TW' ? '嚴厲柱' : 'Severity'}
          </text>
          <text x="140" y="340" textAnchor="middle" fill="#f0d593" fontSize="9">
            {locale === 'zh-TW' ? '平衡中柱' : 'Equilibrium'}
          </text>
          <text x="215" y="340" textAnchor="middle" fill="#34d399" fontSize="9">
            {locale === 'zh-TW' ? '慈悲柱' : 'Mercy'}
          </text>
        </svg>
      </div>

      <div className="space-y-3 md:col-span-7">
        <div className="rounded-xl border border-[#d4af63]/40 bg-[#d4af63]/10 p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <strong className="text-sm text-[#f8e7bc]">{data.dominantSephirah.name[locale]}</strong>
            <span className="font-serif text-lg text-[#f0d593]">{data.dominantSephirah.hebrew}</span>
          </div>
          <div className="text-emerald-300">
            {locale === 'zh-TW' ? '對應星體：' : 'Planetary Force: '}
            {data.dominantSephirah.planet[locale]}
          </div>
          <p className="leading-relaxed text-slate-100">{data.dominantSephirah.theme[locale]}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { k: 'Severity', zh: '嚴厲柱 (結構)', color: 'text-sky-300' },
              { k: 'Equilibrium', zh: '平衡柱 (中軸)', color: 'text-[#f8e7bc]' },
              { k: 'Mercy', zh: '慈悲柱 (擴張)', color: 'text-emerald-300' },
            ] as const
          ).map((p) => (
            <div key={p.k} className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-center">
              <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? p.zh : p.k}</div>
              <div className={`mt-1 font-mono-astro text-lg font-bold ${p.color}`}>
                {data.pillarScores[p.k]}
              </div>
            </div>
          ))}
        </div>

        <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 leading-relaxed text-slate-200">
          {data.soulPath[locale]}
        </p>
      </div>
    </div>
  );
}

// 18. 占星骰子 (AstroDice)
export function AstroDiceView({ data, locale }: { data: AstroDiceResult; locale: Locale }) {
  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#d4af63]/45 bg-slate-950/80 p-4 text-center">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '第一顆・行星骰（能量主角）' : 'Die 1 · Planet (What)'}</div>
          <div className="my-2 text-3xl text-[#f8e7bc]">{data.planet.symbol}</div>
          <div className="font-bold text-[#f0d593]">{data.planet.name[locale]}</div>
          <div className="mt-1 text-[11px] text-slate-300">{data.planet.meaning[locale]}</div>
        </div>
        <div className="rounded-xl border border-sky-400/40 bg-slate-950/80 p-4 text-center">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '第二顆・星座骰（行動風格）' : 'Die 2 · Sign (How)'}</div>
          <div className="my-2 text-3xl text-sky-300">{data.sign.symbol}</div>
          <div className="font-bold text-sky-200">{data.sign.name[locale]}</div>
          <div className="mt-1 text-[11px] text-slate-300">{data.sign.style[locale]}</div>
        </div>
        <div className="rounded-xl border border-emerald-400/40 bg-slate-950/80 p-4 text-center">
          <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '第三顆・宮位骰（發生場域）' : 'Die 3 · House (Where)'}</div>
          <div className="my-2 font-mono-astro text-3xl font-bold text-emerald-300">H{data.house.number}</div>
          <div className="font-bold text-emerald-200">{data.house.area[locale]}</div>
        </div>
      </div>
      <p className="rounded-xl border border-[#d4af63]/30 bg-[#d4af63]/10 p-3.5 leading-relaxed text-[#f8e7bc]">
        {data.combinedOracle[locale]}
      </p>
    </div>
  );
}

// 22. 七大脈輪能量掃描 SVG (7-Chakra Spine)
export function ChakraView({ data, locale }: { data: ChakraResult; locale: Locale }) {
  return (
    <div className="grid gap-5 md:grid-cols-12 text-xs">
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/75 p-4 md:col-span-4">
        <svg viewBox="0 0 180 320" className="w-full max-w-[175px]">
          <line x1="90" y1="24" x2="90" y2="296" stroke="rgba(212,175,99,0.35)" strokeWidth="2.5" strokeDasharray="3 3" />
          {data.chakras.map((c, idx) => {
            const cy = 28 + idx * 44;
            const r = 10 + (c.score / 100) * 9;
            return (
              <g key={c.id}>
                <circle cx="90" cy={cy} r={r + 5} fill={c.colorHex} fillOpacity="0.18" />
                <circle cx="90" cy={cy} r={r} fill={c.colorHex} fillOpacity="0.88" stroke="#ffffff" strokeWidth="1" />
                <text x="90" y={cy + 1} textAnchor="middle" dominantBaseline="middle" fill="#060913" fontSize="9.5" fontWeight="800" className="font-mono-astro">
                  {c.score}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="mt-2 text-center text-[11px] text-slate-300">
          {locale === 'zh-TW' ? '優先滋養：' : 'Care Priority: '}
          <strong className="text-amber-300">{data.needsCareChakra[locale]}</strong>
        </div>
      </div>

      <div className="space-y-2 md:col-span-8">
        {data.chakras.map((c) => (
          <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="flex items-center gap-2 font-semibold text-white">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.colorHex }} />
                {c.name[locale]} <span className="text-[10px] text-slate-400">({c.sanskrit})</span>
              </span>
              <span className="font-mono-astro text-[11px] text-slate-300">
                {c.score}/100 · {c.status[locale]}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full" style={{ width: `${c.score}%`, backgroundColor: c.colorHex }} />
            </div>
            <div className="mt-1 text-[11px] text-slate-300">✦ {c.remedy[locale]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 23. 九型人格 × 阿卡西靈魂檔案
export function EnneagramAkashicView({ data, locale }: { data: EnneagramAkashicResult; locale: Locale }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 text-xs">
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <strong className="text-sm text-[#f8e7bc]">{data.typeName[locale]}</strong>
          <span className="rounded bg-[#d4af63]/20 px-2 py-0.5 font-mono-astro font-bold text-[#f0d593]">
            Wing {data.wing}
          </span>
        </div>
        <div className="text-slate-200">
          <span className="text-slate-400">{locale === 'zh-TW' ? '核心渴望：' : 'Core Desire: '}</span>
          {data.coreDesire[locale]}
        </div>
        <div className="text-slate-200">
          <span className="text-slate-400">{locale === 'zh-TW' ? '深層恐懼：' : 'Core Fear: '}</span>
          {data.coreFear[locale]}
        </div>
        <div className="rounded bg-emerald-500/10 px-2.5 py-1.5 text-emerald-200">↑ {data.growthArrow[locale]}</div>
        <div className="rounded bg-amber-500/10 px-2.5 py-1.5 text-amber-200">↓ {data.stressArrow[locale]}</div>
      </div>

      <div className="rounded-xl border border-[#d4af63]/35 bg-gradient-to-br from-[#191f3a] to-slate-950 p-4 space-y-2.5">
        <div className="text-[10.5px] uppercase tracking-widest text-[#d4af63]">Akashic Soul Blueprint</div>
        <div className="font-serif-celestial text-base font-bold text-[#f8e7bc]">{data.akashicArchetype[locale]}</div>
        <div className="space-y-1">
          <div className="font-semibold text-emerald-300">{locale === 'zh-TW' ? '今生靈魂契約' : 'Soul Contract'}</div>
          <p className="leading-relaxed text-slate-200">{data.soulContract[locale]}</p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-sky-300">{locale === 'zh-TW' ? '先天累積天賦' : 'Innate Soul Gift'}</div>
          <p className="leading-relaxed text-slate-200">{data.pastLifeGift[locale]}</p>
        </div>
      </div>
    </div>
  );
}

// 24. 天使數字與高頻共時神諭
export function AngelOracleView({ data, locale }: { data: AngelOracleResult; locale: Locale }) {
  return (
    <div className="rounded-xl border border-[#d4af63]/45 bg-gradient-to-r from-[#171d38] via-[#11172f] to-[#0b1326] p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-20 items-center justify-center rounded-2xl border border-[#f0d593]/60 bg-[#d4af63]/20 font-mono-astro text-2xl font-extrabold text-[#f8e7bc] shadow-[0_0_25px_rgba(212,175,99,0.28)]">
            {data.primaryNumber}
          </div>
          <div className="space-y-1">
            <div className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
              {data.frequencyTitle[locale]}
            </div>
            <div className="text-[11px] text-emerald-300">
              {locale === 'zh-TW' ? `輔助共時頻率：${data.secondaryNumber}` : `Secondary Harmonic: ${data.secondaryNumber}`}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 leading-relaxed text-slate-100">{data.message[locale]}</p>
      <div className="mt-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 font-serif-celestial text-sm text-emerald-200">
        ✦ {data.affirmation[locale]}
      </div>
    </div>
  );
}
