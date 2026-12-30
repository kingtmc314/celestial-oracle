'use client';

import React from 'react';
import { DomainSynthesis, Locale } from '@/lib/types';

interface Props {
  domains: DomainSynthesis[];
  locale: Locale;
}

export function ResonanceRadar({ domains, locale }: Props) {
  const cx = 180;
  const cy = 165;
  const maxR = 108;
  const count = domains.length;

  const pointAt = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const toPolygon = (vals: number[]) =>
    vals
      .map((v, i) => {
        const pt = pointAt(i, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const shortLabels: Record<DomainSynthesis['id'], { 'zh-TW': string; en: string }> = {
    identity: { 'zh-TW': '核心天賦', en: 'Identity' },
    career: { 'zh-TW': '事業格局', en: 'Career' },
    wealth: { 'zh-TW': '財富顯化', en: 'Wealth' },
    love: { 'zh-TW': '感情人際', en: 'Love' },
    health: { 'zh-TW': '身心能量', en: 'Vitality' },
    timing: { 'zh-TW': '流年時機', en: 'Timing' },
  };

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 360 335" className="w-full max-w-[340px] overflow-visible">
        <defs>
          <radialGradient id="radarGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f0d593" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#d4af63" stopOpacity="0.12" />
          </radialGradient>
          <radialGradient id="radarJade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.08" />
          </radialGradient>
        </defs>

        {/* Concentric rings */}
        {[25, 50, 75, 100].map((ring) => (
          <polygon
            key={ring}
            points={toPolygon(domains.map(() => ring))}
            fill="none"
            stroke="rgba(212, 175, 99, 0.2)"
            strokeDasharray={ring === 100 ? undefined : '3 3'}
            strokeWidth={ring === 100 ? 1.2 : 0.8}
          />
        ))}

        {/* Axes */}
        {domains.map((d, i) => {
          const outer = pointAt(i, 100);
          const lbl = pointAt(i, 123);
          return (
            <g key={d.id}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(212, 175, 99, 0.22)"
                strokeWidth="0.9"
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#f0d593"
                fontSize="11.5"
                fontWeight="600"
              >
                {shortLabels[d.id][locale]}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + 13}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#94a3b8"
                fontSize="9.5"
                className="font-mono-astro"
              >
                {d.resonanceScore}% / {d.momentumScore}
              </text>
            </g>
          );
        })}

        {/* Resonance Polygon */}
        <polygon
          points={toPolygon(domains.map((d) => d.resonanceScore))}
          fill="url(#radarGold)"
          stroke="#e8cc88"
          strokeWidth="2"
        />

        {/* Momentum Polygon */}
        <polygon
          points={toPolygon(domains.map((d) => d.momentumScore))}
          fill="url(#radarJade)"
          stroke="#34d399"
          strokeWidth="1.8"
          strokeDasharray="4 2"
        />

        {/* Vertex Dots */}
        {domains.map((d, i) => {
          const p1 = pointAt(i, d.resonanceScore);
          const p2 = pointAt(i, d.momentumScore);
          return (
            <g key={`dot-${d.id}`}>
              <circle cx={p1.x} cy={p1.y} r="3.4" fill="#f8e7bc" stroke="#060913" strokeWidth="1" />
              <circle cx={p2.x} cy={p2.y} r="2.8" fill="#34d399" stroke="#060913" strokeWidth="1" />
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex items-center gap-5 text-xs text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e8cc88]" />
          {locale === 'zh-TW' ? '跨系統共識度 (%)' : 'Cross-System Resonance (%)'}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#34d399]" />
          {locale === 'zh-TW' ? '流年動能指數' : 'Annual Momentum'}
        </span>
      </div>
    </div>
  );
}
