'use client';

import React, { useState } from 'react';
import {
  GeneKeysResult,
  HexagramInfo,
  IChingResult,
  Locale,
  MayanResult,
  NameologyResult,
  NumerologyResult,
  RunesResult,
  TarotResult,
} from '@/lib/types';

function HexagramSvg({ hex, movingLines = [] }: { hex: HexagramInfo; movingLines?: number[] }) {
  // Draw lines top (index 5) down to bottom (index 0)
  const bits = hex.binary.split('');
  return (
    <svg viewBox="0 0 110 88" className="h-20 w-24">
      {[5, 4, 3, 2, 1, 0].map((lineIdx, row) => {
        const y = 10 + row * 13;
        const isYang = bits[lineIdx] === '1';
        const isMoving = movingLines.includes(lineIdx + 1);
        const color = isMoving ? '#34d399' : '#e8cc88';
        return (
          <g key={lineIdx}>
            {isYang ? (
              <rect x="8" y={y} width="82" height="6.5" rx="2" fill={color} />
            ) : (
              <>
                <rect x="8" y={y} width="35" height="6.5" rx="2" fill={color} />
                <rect x="55" y={y} width="35" height="6.5" rx="2" fill={color} />
              </>
            )}
            {isMoving && (
              <text x="97" y={y + 6} fill="#34d399" fontSize="9" fontWeight="700">
                {isYang ? '○' : '×'}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function IChingCard({ data, locale }: { data: IChingResult; locale: Locale }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { label: locale === 'zh-TW' ? '本卦（當下局勢）' : 'Primary Hexagram', hex: data.primary, moving: data.changingLines },
          { label: locale === 'zh-TW' ? '互卦（內在過程）' : 'Nuclear Hexagram', hex: data.nuclear, moving: [] },
          ...(data.relating
            ? [{ label: locale === 'zh-TW' ? '變卦（演化終局）' : 'Relating Hexagram', hex: data.relating, moving: [] }]
            : []),
        ].map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center rounded-xl border border-[#d4af63]/30 bg-slate-950/70 p-4 text-center"
          >
            <div className="text-[11px] text-slate-400">{item.label}</div>
            <div className="my-2">
              <HexagramSvg hex={item.hex} movingLines={item.moving} />
            </div>
            <div className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
              #{item.hex.number} {locale === 'zh-TW' ? item.hex.nameZh : item.hex.nameEn}
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              {item.hex.upperTrigram[locale]} / {item.hex.lowerTrigram[locale]}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">{item.hex.judgment[locale]}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3.5 leading-relaxed text-emerald-100">
          <div className="mb-1 font-bold text-emerald-300">
            {locale === 'zh-TW' ? '體用五行生剋斷語' : 'Ti-Yong Five-Element Verdict'}
          </div>
          {data.tiYongAnalysis[locale]}
        </div>
        <div className="rounded-xl border border-[#d4af63]/30 bg-[#d4af63]/8 p-3.5 leading-relaxed text-slate-100">
          <div className="mb-1 font-bold text-[#f0d593]">
            {locale === 'zh-TW' ? '動爻階段與演化路徑' : 'Moving Line Stage & Trajectory'}
          </div>
          {data.movingLineGuidance[locale]}
        </div>
      </div>
      <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
        {data.summary[locale]}
      </p>
    </div>
  );
}

export function TarotSpreadView({ data, locale }: { data: TarotResult; locale: Locale }) {
  const [flips, setFlips] = useState<number[]>([]);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {data.cards.map((card, idx) => (
          <div
            key={`${idx}-${flips[idx] || 0}`}
            title={locale === 'zh-TW' ? '點擊重新翻牌' : 'Click to flip again'}
            onClick={() =>
              setFlips((f) => {
                const next = [...f];
                next[idx] = (next[idx] || 0) + 1;
                return next;
              })
            }
            style={{ animationDelay: `${idx * 160}ms` }}
            className={`anim-flip card-lift relative cursor-pointer overflow-hidden rounded-xl border p-4 ${
              card.reversed
                ? 'border-rose-500/40 bg-gradient-to-b from-rose-950/30 to-slate-950'
                : 'border-[#d4af63]/45 bg-gradient-to-b from-[#1a2244] to-slate-950'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
              <span>{card.position[locale]}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-semibold ${
                  card.reversed ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {card.reversed
                  ? locale === 'zh-TW'
                    ? '逆位'
                    : 'Reversed'
                  : locale === 'zh-TW'
                  ? '正位'
                  : 'Upright'}
              </span>
            </div>
            <div className="my-3 flex items-center justify-center rounded-lg border border-[#d4af63]/25 bg-slate-900/80 py-5">
              <div className={`text-center ${card.reversed ? 'opacity-85' : ''}`}>
                <div className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">
                  {card.name[locale]}
                </div>
                <div className="mt-1 text-[10px] tracking-widest text-[#d4af63]">
                  {card.arcana === 'Major' ? '✦ MAJOR ARCANA ✦' : `✧ ${card.suit?.[locale] || ''} ✧`}
                </div>
              </div>
            </div>
            <div className="text-[11px] font-medium text-[#f0d593]">{card.keywords[locale]}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{card.interpretation[locale]}</p>
          </div>
        ))}
      </div>
      <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
        {data.summary[locale]}
      </p>
    </div>
  );
}

export function RunesSpreadView({ data, locale }: { data: RunesResult; locale: Locale }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {data.drawn.map((r, idx) => (
          <div key={idx} className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-4 text-center">
            <div className="text-[11px] text-slate-400">{r.position[locale]}</div>
            <div
              className={`mx-auto my-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d4af63]/45 bg-gradient-to-br from-slate-800 to-slate-950 text-3xl text-[#f8e7bc] shadow-inner ${
                r.reversed ? 'rotate-180 text-rose-300' : ''
              }`}
            >
              {r.symbol}
            </div>
            <div className="font-serif-celestial text-sm font-bold text-[#f0d593]">
              {r.name[locale]} {r.reversed ? (locale === 'zh-TW' ? '(逆位)' : '(Rev)') : ''}
            </div>
            <p className="mt-1.5 text-xs text-slate-200">{r.meaning[locale]}</p>
            <p className="mt-1 text-[11px] text-emerald-300/90">{r.advice[locale]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NumerologyView({ data, locale }: { data: NumerologyResult; locale: Locale }) {
  const gridOrder = [1, 4, 7, 2, 5, 8, 3, 6, 9]; // Classic 3x3 birthday numerology grid layout
  return (
    <div className="grid gap-5 md:grid-cols-12">
      <div className="space-y-3 md:col-span-5">
        <div className="grid grid-cols-3 gap-2">
          {gridOrder.map((n) => {
            const count = data.gridCounts[n];
            return (
              <div
                key={n}
                className={`flex h-16 flex-col items-center justify-center rounded-lg border ${
                  count > 0
                    ? 'border-[#d4af63]/55 bg-[#d4af63]/15 text-[#f8e7bc]'
                    : 'border-slate-800 bg-slate-950/50 text-slate-600'
                }`}
              >
                <span className="font-mono-astro text-lg font-bold">{n}</span>
                <span className="text-[10px]">
                  {count > 0 ? '●'.repeat(Math.min(count, 5)) : '—'}
                </span>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-[#d4af63]/40 bg-[#d4af63]/10 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '主命數 Life Path' : 'Life Path'}</div>
            <div className="font-mono-astro text-xl font-bold text-[#f8e7bc]">{data.lifePath}</div>
          </div>
          <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '流年數 Personal Year' : 'Personal Year'}</div>
            <div className="font-mono-astro text-xl font-bold text-emerald-300">{data.personalYear}</div>
          </div>
          {data.expressionNumber !== null && (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2">
                <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '表現數 Expression' : 'Expression'}</div>
                <div className="font-mono-astro text-base font-bold text-sky-300">{data.expressionNumber}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2">
                <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '靈魂渴望 Soul Urge' : 'Soul Urge'}</div>
                <div className="font-mono-astro text-base font-bold text-amber-300">{data.soulUrgeNumber}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3 text-xs md:col-span-7">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2">
          <div className="font-semibold text-[#f0d593]">{data.lifePathProfile[locale]}</div>
          <div className="text-emerald-300">{data.personalYearTheme[locale]}</div>
        </div>
        {data.activeLines.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2 font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '九宮格啟動天賦連線' : 'Active Grid Talent Lines'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.activeLines.map((l, i) => (
                <span key={i} className="rounded bg-[#d4af63]/15 px-2 py-1 text-[11px] text-[#f8e7bc]">
                  {l[locale]}
                </span>
              ))}
            </div>
          </div>
        )}
        {data.missingNumberLessons.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1.5">
            <div className="font-semibold text-amber-300">
              {locale === 'zh-TW' ? '空缺數後天修煉指南' : 'Missing Number Growth Lessons'}
            </div>
            {data.missingNumberLessons.map((ml, i) => (
              <div key={i} className="text-[11.5px] leading-relaxed text-slate-300">
                • {ml[locale]}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function GeneKeysView({ data, locale }: { data: GeneKeysResult; locale: Locale }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {data.spheres.map((sp, i) => (
          <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#f0d593]">{sp.sphere[locale]}</span>
              <span className="rounded bg-[#d4af63]/20 px-1.5 py-0.5 font-mono-astro text-[11px] font-bold text-[#f8e7bc]">
                Key {sp.gate}.{sp.line}
              </span>
            </div>
            <div className="mt-2.5 space-y-1">
              <div className="flex justify-between">
                <span className="text-rose-400">{locale === 'zh-TW' ? '陰影 Shadow' : 'Shadow'}</span>
                <span className="text-slate-300">{sp.shadow[locale]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-400">{locale === 'zh-TW' ? '天賦 Gift' : 'Gift'}</span>
                <strong className="text-emerald-200">{sp.gift[locale]}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-300">{locale === 'zh-TW' ? '悉地 Siddhi' : 'Siddhi'}</span>
                <span className="text-[#f8e7bc]">{sp.siddhi[locale]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-200">
        {data.summary[locale]}
      </p>
    </div>
  );
}

export function MayanView({ data, locale }: { data: MayanResult; locale: Locale }) {
  const colorBadge: Record<MayanResult['seal']['color'], string> = {
    Red: 'border-rose-400/60 bg-rose-500/15 text-rose-200',
    White: 'border-slate-300/60 bg-slate-200/10 text-slate-100',
    Blue: 'border-sky-400/60 bg-sky-500/15 text-sky-200',
    Yellow: 'border-amber-400/60 bg-amber-500/15 text-amber-200',
  };

  return (
    <div className="grid gap-4 md:grid-cols-12">
      <div className={`flex flex-col items-center justify-center rounded-xl border p-5 text-center md:col-span-5 ${colorBadge[data.seal.color]}`}>
        <div className="font-mono-astro text-xs uppercase tracking-[0.2em] opacity-80">
          Dreamspell Tzolk&apos;in
        </div>
        <div className="mt-1 font-serif-celestial text-3xl font-bold">Kin {data.kin}</div>
        <div className="mt-1 text-base font-semibold">
          {data.tone.name[locale]} {data.seal.name[locale]}
        </div>
        <div className="mt-2 text-xs opacity-90">{data.seal.keyword[locale]}</div>
        {data.isGapDay && (
          <span className="mt-3 rounded-full border border-emerald-300/60 bg-emerald-500/20 px-3 py-0.5 text-[11px] font-bold text-emerald-200">
            ✦ GAP {locale === 'zh-TW' ? '銀河啟動之門' : 'Galactic Activation Portal'}
          </span>
        )}
      </div>

      <div className="space-y-3 text-xs md:col-span-7">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '所在波符 Wavespell' : 'Wavespell'}</div>
            <div className="font-semibold text-[#f8e7bc]">{data.wavespell.name[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '十三月亮曆' : '13-Moon Date'}</div>
            <div className="font-semibold text-emerald-300">{data.thirteenMoonDate[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '指引 Guide' : 'Guide'}</div>
            <div className="text-slate-200">{data.oracle.guide[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '支持 Analog' : 'Analog'}</div>
            <div className="text-slate-200">{data.oracle.analog[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '挑戰 Antipode' : 'Antipode'}</div>
            <div className="text-slate-200">{data.oracle.antipode[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '隱藏推動 Occult' : 'Occult'}</div>
            <div className="text-slate-200">{data.oracle.occult[locale]}</div>
          </div>
        </div>
        <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 leading-relaxed text-slate-200">
          {data.summary[locale]}
        </p>
      </div>
    </div>
  );
}

export function NameologyView({ data, locale }: { data: NameologyResult; locale: Locale }) {
  if (!data.available || !data.fiveGrids) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
        {data.summary[locale]}
      </div>
    );
  }
  const grids = [
    data.fiveGrids.heaven,
    data.fiveGrids.human,
    data.fiveGrids.earth,
    data.fiveGrids.outer,
    data.fiveGrids.total,
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {data.characterStrokes.map((c, i) => (
          <span key={i} className="rounded-lg border border-[#d4af63]/35 bg-[#d4af63]/10 px-3 py-1.5">
            <strong className="font-serif-celestial text-base text-[#f8e7bc]">{c.char}</strong>{' '}
            <span className="font-mono-astro text-slate-300">
              {c.strokes} {locale === 'zh-TW' ? '畫' : 'str'}
            </span>
          </span>
        ))}
        {data.sanCai && (
          <span className="ml-auto rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
            {locale === 'zh-TW' ? '三才配置：' : 'Three-Talent: '}
            <strong>{data.sanCai.combination}</strong>
          </span>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-5">
        {grids.map((g, i) => {
          const elZh: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
          const luckZh: Record<string, string> = { Great: '大吉', Good: '吉', Mixed: '半吉', Caution: '磨礪' };
          return (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center text-xs">
              <div className="text-[10px] text-slate-400">{g.label[locale].split('（')[0].split(' (')[0]}</div>
              <div className="my-1 font-mono-astro text-2xl font-bold text-[#f8e7bc]">{g.strokes}</div>
              <div className="text-[11px] font-semibold text-emerald-300">
                {locale === 'zh-TW' ? `${elZh[g.element] || g.element}・${luckZh[g.luck] || g.luck}` : `${g.element} · ${g.luck}`}
              </div>
              <div className="mt-1 text-[10px] text-slate-300">{g.meaning[locale]}</div>
            </div>
          );
        })}
      </div>

      {data.sanCai && (
        <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-200">
          {data.sanCai.harmony[locale]}
        </p>
      )}
    </div>
  );
}
