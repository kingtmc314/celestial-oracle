'use client';

import React from 'react';
import { Locale, QiMenResult } from '@/lib/types';

interface Props {
  data: QiMenResult;
  locale: Locale;
}

// Luo Shu traditional South-up 3x3 layout: [4, 9, 2], [3, 5, 7], [8, 1, 6]
const LUOSHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export function QiMenGrid({ data, locale }: Props) {
  const byNum = new Map(data.palaces.map((p) => [p.palaceNum, p]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span>
          <strong className="text-[#f0d593]">
            {locale === 'zh-TW'
              ? `${data.dunType === 'Yang' ? '陽遁' : '陰遁'}${data.juNumber}局`
              : `${data.dunType} Dun Ju ${data.juNumber}`}
          </strong>{' '}
          · {locale === 'zh-TW' ? '值符：' : 'Chief: '}
          {data.dutyStar[locale]} · {locale === 'zh-TW' ? '值使：' : 'Door: '}
          {data.dutyDoor[locale].split('（')[0]}
        </span>
        <span className="text-emerald-300">
          {locale === 'zh-TW' ? '最吉方位：' : 'Prime Vector: '}
          <strong>{data.bestDirection[locale]}</strong>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {LUOSHU_LAYOUT.map((num) => {
          const p = byNum.get(num);
          if (!p) return null;
          const border =
            p.auspiciousness === 'auspicious'
              ? 'border-emerald-400/50 bg-emerald-500/10'
              : p.auspiciousness === 'caution'
              ? 'border-rose-500/35 bg-rose-500/8'
              : 'border-slate-700/70 bg-slate-950/70';

          return (
            <div key={num} className={`rounded-xl border p-3 text-xs ${border}`}>
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>{p.direction[locale]}</span>
                <span className="font-mono-astro">{p.trigram[locale]}</span>
              </div>
              <div className="my-2 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-sky-300">{p.deity[locale].split('（')[0]}</div>
                  <div className="font-semibold text-[#f8e7bc]">{p.star[locale].split('（')[0]}</div>
                  <div
                    className={`mt-0.5 font-bold ${
                      p.auspiciousness === 'auspicious'
                        ? 'text-emerald-300'
                        : p.auspiciousness === 'caution'
                        ? 'text-rose-300'
                        : 'text-slate-200'
                    }`}
                  >
                    {p.door[locale].split('（')[0]}
                  </div>
                </div>
                <div className="flex flex-col items-center rounded bg-slate-900/90 px-2 py-1 font-serif-celestial text-sm">
                  <span className="text-[#f0d593]" title="天盤干">
                    {p.heavenStem}
                  </span>
                  <span className="text-[10px] text-slate-500">—</span>
                  <span className="text-slate-300" title="地盤干">
                    {p.earthStem}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4 Strategic Domain Vectors */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {data.domainVectors.map((dv, i) => (
          <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <strong className="text-[#f0d593]">{dv.domain[locale]}</strong>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300">
                {dv.direction[locale]}
              </span>
            </div>
            <p className="leading-relaxed text-slate-300">{dv.reading[locale]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
