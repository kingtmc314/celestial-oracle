'use client';

import React from 'react';
import { CenterId, HumanDesignResult, Locale } from '@/lib/types';

interface Props {
  data: HumanDesignResult;
  locale: Locale;
}

const CENTER_POS: Record<CenterId, { x: number; y: number; shape: 'triUp' | 'triDown' | 'triRight' | 'triLeft' | 'square' | 'diamond'; color: string; zh: string; en: string }> = {
  Head: { x: 160, y: 38, shape: 'triUp', color: '#eab308', zh: '頂輪', en: 'Head' },
  Ajna: { x: 160, y: 92, shape: 'triDown', color: '#22c55e', zh: '邏輯', en: 'Ajna' },
  Throat: { x: 160, y: 150, shape: 'square', color: '#b45309', zh: '喉嚨', en: 'Throat' },
  G: { x: 160, y: 215, shape: 'diamond', color: '#facc15', zh: 'G中心', en: 'G' },
  Heart: { x: 218, y: 245, shape: 'triUp', color: '#ef4444', zh: '意志', en: 'Ego' },
  Spleen: { x: 66, y: 292, shape: 'triRight', color: '#a16207', zh: '直覺', en: 'Spleen' },
  Sacral: { x: 160, y: 292, shape: 'square', color: '#dc2626', zh: '薦骨', en: 'Sacral' },
  SolarPlexus: { x: 254, y: 292, shape: 'triLeft', color: '#d97706', zh: '情緒', en: 'Solar' },
  Root: { x: 160, y: 356, shape: 'square', color: '#92400e', zh: '根部', en: 'Root' },
};

const ALL_CENTER_LINKS: [CenterId, CenterId][] = [
  ['Head', 'Ajna'],
  ['Ajna', 'Throat'],
  ['Throat', 'G'],
  ['Throat', 'Spleen'],
  ['Throat', 'Sacral'],
  ['Throat', 'Heart'],
  ['Throat', 'SolarPlexus'],
  ['G', 'Sacral'],
  ['G', 'Heart'],
  ['G', 'Spleen'],
  ['Heart', 'Spleen'],
  ['Heart', 'SolarPlexus'],
  ['Spleen', 'Sacral'],
  ['Spleen', 'Root'],
  ['Sacral', 'SolarPlexus'],
  ['Sacral', 'Root'],
  ['SolarPlexus', 'Root'],
];

export function BodyGraph({ data, locale }: Props) {
  const definedSet = new Set(data.definedCenters);
  const activePairs = new Set<string>();
  for (const ch of data.activeChannels) {
    activePairs.add([ch.centers[0], ch.centers[1]].sort().join('-'));
  }

  const renderShape = (id: CenterId) => {
    const c = CENTER_POS[id];
    const isDef = definedSet.has(id);
    const fill = isDef ? c.color : 'rgba(15, 23, 42, 0.9)';
    const fillOpacity = isDef ? 0.85 : 1;
    const stroke = isDef ? '#f8e7bc' : 'rgba(148, 163, 184, 0.45)';
    const sw = isDef ? 1.8 : 1.1;

    let el: React.ReactNode;
    if (c.shape === 'square') {
      el = <rect x={c.x - 20} y={c.y - 20} width={40} height={40} rx={5} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    } else if (c.shape === 'diamond') {
      el = <polygon points={`${c.x},${c.y - 24} ${c.x + 24},${c.y} ${c.x},${c.y + 24} ${c.x - 24},${c.y}`} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    } else if (c.shape === 'triUp') {
      el = <polygon points={`${c.x},${c.y - 20} ${c.x + 23},${c.y + 18} ${c.x - 23},${c.y + 18}`} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    } else if (c.shape === 'triDown') {
      el = <polygon points={`${c.x - 23},${c.y - 18} ${c.x + 23},${c.y - 18} ${c.x},${c.y + 20}`} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    } else if (c.shape === 'triRight') {
      el = <polygon points={`${c.x - 18},${c.y - 23} ${c.x + 22},${c.y} ${c.x - 18},${c.y + 23}`} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    } else {
      el = <polygon points={`${c.x + 18},${c.y - 23} ${c.x - 22},${c.y} ${c.x + 18},${c.y + 23}`} fill={fill} fillOpacity={fillOpacity} stroke={stroke} strokeWidth={sw} />;
    }

    return (
      <g key={id}>
        {el}
        <text
          x={c.x}
          y={c.y + (c.shape === 'triUp' ? 5 : c.shape === 'triDown' ? -4 : 1)}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={isDef ? '#060913' : '#cbd5e1'}
          fontSize="9.5"
          fontWeight="700"
        >
          {locale === 'zh-TW' ? c.zh : c.en}
        </text>
      </g>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* BodyGraph SVG */}
      <div className="flex flex-col items-center lg:col-span-5">
        <svg viewBox="0 0 320 400" className="w-full max-w-[310px]">
          {/* Faint aura silhouette */}
          <ellipse cx="160" cy="200" rx="145" ry="190" fill="rgba(212,175,99,0.03)" stroke="rgba(212,175,99,0.18)" strokeDasharray="4 4" />

          {/* Links */}
          {ALL_CENTER_LINKS.map(([a, b]) => {
            const key = [a, b].sort().join('-');
            const active = activePairs.has(key);
            const pa = CENTER_POS[a];
            const pb = CENTER_POS[b];
            return (
              <line
                key={key}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={active ? '#f0d593' : 'rgba(148,163,184,0.18)'}
                strokeWidth={active ? 4.2 : 1.6}
                strokeLinecap="round"
              />
            );
          })}

          {/* 9 Centers */}
          {(Object.keys(CENTER_POS) as CenterId[]).map(renderShape)}
        </svg>
      </div>

      {/* Key Metrics, Channels & Design/Personality Gates */}
      <div className="space-y-4 lg:col-span-7">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-[#d4af63]/35 bg-[#d4af63]/10 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '類型 Type' : 'Type'}</div>
            <div className="mt-0.5 text-sm font-bold text-[#f8e7bc]">{data.type[locale]}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '人生角色 Profile' : 'Profile'}</div>
            <div className="mt-0.5 text-sm font-bold text-emerald-300">{data.profile}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-slate-400">{locale === 'zh-TW' ? '定義 Definition' : 'Definition'}</div>
            <div className="mt-0.5 text-xs font-semibold text-slate-100">{data.definition[locale].split('（')[0].split(' (')[0]}</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs space-y-1.5">
          <div>
            <span className="text-slate-400">{locale === 'zh-TW' ? '策略：' : 'Strategy: '}</span>
            <strong className="text-emerald-300">{data.strategy[locale]}</strong>
          </div>
          <div>
            <span className="text-slate-400">{locale === 'zh-TW' ? '內在權威：' : 'Authority: '}</span>
            <strong className="text-[#f0d593]">{data.authority[locale]}</strong>
          </div>
          <div>
            <span className="text-slate-400">{locale === 'zh-TW' ? '輪迴交叉：' : 'Incarnation Cross: '}</span>
            <span className="text-slate-200">{data.incarnationCross[locale]}</span>
          </div>
        </div>

        {/* Active Channels */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f0d593]">
            {locale === 'zh-TW'
              ? `已接通天賦通道 (${data.activeChannels.length})`
              : `Active Channels (${data.activeChannels.length})`}
          </div>
          {data.activeChannels.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.activeChannels.map((ch) => (
                <span
                  key={ch.id}
                  className="rounded-md border border-[#d4af63]/35 bg-[#d4af63]/10 px-2.5 py-1 text-xs text-[#f8e7bc]"
                >
                  <strong className="font-mono-astro">{ch.id}</strong> · {ch.name[locale]}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {locale === 'zh-TW' ? '全開放反映者能量場（無固定通道）' : 'Open Reflector Aura (no fixed channels)'}
            </p>
          )}
        </div>

        {/* Compact Design (Red) vs Personality (Black) Top 6 Gates */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3">
            <div className="mb-1.5 font-semibold text-rose-300">
              {locale === 'zh-TW' ? '設計（無意識 88° 太陽弧）' : 'Design (Unconscious -88°)'}
            </div>
            <div className="space-y-1 font-mono-astro text-[11px] text-slate-200">
              {data.designActivations.slice(0, 7).map((a) => (
                <div key={a.planet} className="flex justify-between">
                  <span className="text-slate-400">{a.planetLabel[locale]}</span>
                  <span className="text-rose-200">
                    {a.gate}.{a.line}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
            <div className="mb-1.5 font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '個性（意識出生時刻）' : 'Personality (Conscious)'}
            </div>
            <div className="space-y-1 font-mono-astro text-[11px] text-slate-200">
              {data.personalityActivations.slice(0, 7).map((a) => (
                <div key={a.planet} className="flex justify-between">
                  <span className="text-slate-400">{a.planetLabel[locale]}</span>
                  <span className="text-[#f8e7bc]">
                    {a.gate}.{a.line}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All 9 Energy Centers Defined vs Open Detailed Manual */}
      <div className="lg:col-span-12 space-y-3 pt-2">
        <div className="text-xs font-bold text-[#f0d593]">
          {locale === 'zh-TW'
            ? '九大能量中心逐一解析（有定義天賦 vs 開放中心制約解藥）'
            : 'All 9 Energy Centers: Defined Gifts vs Open-Center Conditioning Antidotes'}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {data.centerInsights.map((ci) => (
            <div
              key={ci.center}
              className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                ci.defined
                  ? 'border-[#d4af63]/40 bg-[#d4af63]/10'
                  : 'border-slate-800 bg-slate-950/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[#f8e7bc]">{ci.name[locale]}</strong>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    ci.defined
                      ? 'bg-[#d4af63]/25 text-[#f8e7bc]'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {ci.defined
                    ? locale === 'zh-TW'
                      ? '有定義 (穩定天賦)'
                      : 'Defined'
                    : locale === 'zh-TW'
                    ? '開放 (高敏吸收)'
                    : 'Open'}
                </span>
              </div>
              <p className="leading-relaxed text-slate-200">{ci.theme[locale]}</p>
              <p className="text-[11px] leading-relaxed text-emerald-300/90">✦ {ci.guidance[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
