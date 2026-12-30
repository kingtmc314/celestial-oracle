'use client';

import React from 'react';
import { AstrologyResult, Locale } from '@/lib/types';

interface Props {
  data: AstrologyResult;
  locale: Locale;
}

const ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const SIGN_COLORS = [
  '#f43f5e', '#d97706', '#38bdf8', '#2dd4bf',
  '#f43f5e', '#d97706', '#38bdf8', '#2dd4bf',
  '#f43f5e', '#d97706', '#38bdf8', '#2dd4bf',
];

export function NatalWheel({ data, locale }: Props) {
  const cx = 210;
  const cy = 210;
  const outerR = 186;
  const signInnerR = 152;
  const planetR = 124;
  const aspectR = 92;

  // Traditional Western wheel puts Ascendant at 9 o'clock (180° in standard SVG coords)
  // and runs ecliptic longitudes counter-clockwise!
  const asc = data.ascendant.longitude;
  const lonToSvgRad = (lon: number) => {
    const angleDeg = 180 - (lon - asc);
    return (angleDeg * Math.PI) / 180;
  };
  const polar = (r: number, lon: number) => {
    const rad = lonToSvgRad(lon);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  // Gentle angular collision spreading for plotted planet glyphs
  const sortedPlanets = [...data.planets].sort((a, b) => a.longitude - b.longitude);
  const displayAngles = new Map<string, number>();
  let lastAngle = -999;
  for (const p of sortedPlanets) {
    let a = p.longitude;
    if (a - lastAngle < 10) a = lastAngle + 10;
    displayAngles.set(p.id, a);
    lastAngle = a;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* SVG Natal Wheel */}
      <div className="flex flex-col items-center justify-center lg:col-span-6">
        <svg viewBox="0 0 420 420" className="w-full max-w-[400px]">
          <defs>
            <radialGradient id="wheelBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#131c38" />
              <stop offset="100%" stopColor="#070b18" />
            </radialGradient>
          </defs>

          <circle cx={cx} cy={cy} r={outerR} fill="url(#wheelBg)" stroke="#d4af63" strokeWidth="1.6" />
          <circle cx={cx} cy={cy} r={signInnerR} fill="none" stroke="rgba(212,175,99,0.45)" strokeWidth="1" />
          <circle cx={cx} cy={cy} r={aspectR} fill="rgba(6,9,19,0.72)" stroke="rgba(212,175,99,0.35)" strokeWidth="1" />

          {/* 12 Zodiac Sign Divisions */}
          {ZODIAC_GLYPHS.map((glyph, idx) => {
            const startLon = idx * 30;
            const midLon = startLon + 15;
            const pOut = polar(outerR, startLon);
            const pIn = polar(signInnerR, startLon);
            const pGlyph = polar((outerR + signInnerR) / 2, midLon);
            return (
              <g key={idx}>
                <line
                  x1={pIn.x}
                  y1={pIn.y}
                  x2={pOut.x}
                  y2={pOut.y}
                  stroke="rgba(212,175,99,0.32)"
                  strokeWidth="0.9"
                />
                <text
                  x={pGlyph.x}
                  y={pGlyph.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={SIGN_COLORS[idx]}
                  fontSize="15"
                  fontWeight="600"
                >
                  {glyph}
                </text>
              </g>
            );
          })}

          {/* 12 House Cusps */}
          {data.houseCusps.map((cusp, idx) => {
            const isAngle = idx === 0 || idx === 3 || idx === 6 || idx === 9;
            const pOut = polar(signInnerR, cusp);
            const pIn = polar(aspectR, cusp);
            const nextCusp = data.houseCusps[(idx + 1) % 12];
            const span = ((nextCusp - cusp) % 360 + 360) % 360;
            const numPos = polar(aspectR + 12, cusp + span / 2);
            return (
              <g key={`h-${idx}`}>
                <line
                  x1={pIn.x}
                  y1={pIn.y}
                  x2={pOut.x}
                  y2={pOut.y}
                  stroke={isAngle ? '#f0d593' : 'rgba(148,163,184,0.28)'}
                  strokeWidth={isAngle ? 1.8 : 0.8}
                  strokeDasharray={isAngle ? undefined : '2 2'}
                />
                <text
                  x={numPos.x}
                  y={numPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="rgba(148,163,184,0.75)"
                  fontSize="9"
                  className="font-mono-astro"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {/* Aspect Chords inside inner circle */}
          {data.aspects.slice(0, 12).map((asp, idx) => {
            const pA = data.planets.find((p) => p.id === asp.planetA);
            const pB = data.planets.find((p) => p.id === asp.planetB);
            if (!pA || !pB) return null;
            const ptA = polar(aspectR - 2, pA.longitude);
            const ptB = polar(aspectR - 2, pB.longitude);
            const stroke =
              asp.type === 'Trine' || asp.type === 'Sextile'
                ? 'rgba(52, 211, 153, 0.55)'
                : asp.type === 'Conjunction'
                ? 'rgba(240, 213, 147, 0.65)'
                : 'rgba(244, 63, 94, 0.5)';
            return (
              <line
                key={`asp-${idx}`}
                x1={ptA.x}
                y1={ptA.y}
                x2={ptB.x}
                y2={ptB.y}
                stroke={stroke}
                strokeWidth="1.15"
              />
            );
          })}

          {/* Planets */}
          {data.planets.map((p) => {
            const dispLon = displayAngles.get(p.id) ?? p.longitude;
            const pt = polar(planetR, dispLon);
            const tickOut = polar(signInnerR, p.longitude);
            const tickIn = polar(signInnerR - 6, p.longitude);
            return (
              <g key={p.id}>
                <line
                  x1={tickIn.x}
                  y1={tickIn.y}
                  x2={tickOut.x}
                  y2={tickOut.y}
                  stroke="#f0d593"
                  strokeWidth="1.4"
                />
                <circle cx={pt.x} cy={pt.y} r="10.5" fill="#0d142b" stroke="rgba(212,175,99,0.55)" strokeWidth="1" />
                <text
                  x={pt.x}
                  y={pt.y + 0.5}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={p.retrograde ? '#fb7185' : '#f8e7bc'}
                  fontSize="12"
                >
                  {p.symbol}
                </text>
              </g>
            );
          })}

          {/* ASC & MC labels */}
          <text x={12} y={cy + 3} fill="#f0d593" fontSize="10" fontWeight="700" className="font-mono-astro">
            ASC
          </text>
          <text
            x={polar(outerR + 12, data.midheaven.longitude).x}
            y={polar(outerR + 12, data.midheaven.longitude).y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#34d399"
            fontSize="10"
            fontWeight="700"
            className="font-mono-astro"
          >
            MC
          </text>
        </svg>

        <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-slate-300">
          <span>
            ASC <strong className="text-[#f0d593]">{data.ascendant.symbol} {data.ascendant.sign[locale]} {data.ascendant.degreeInSign}°</strong>
          </span>
          <span>
            MC <strong className="text-emerald-300">{data.midheaven.symbol} {data.midheaven.sign[locale]} {data.midheaven.degreeInSign}°</strong>
          </span>
        </div>
      </div>

      {/* Planetary Placements & Transits */}
      <div className="space-y-4 lg:col-span-6">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="mb-2 text-xs font-semibold text-[#f0d593]">
            {locale === 'zh-TW' ? '本命行星落座與宮位 (Tropical Ephemeris)' : 'Natal Planetary Positions (Tropical)'}
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {data.planets.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-md bg-slate-900/70 px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-1.5 text-slate-200">
                  <span className="text-[#f0d593]">{p.symbol}</span>
                  <span>{p.name[locale]}</span>
                  {p.retrograde && (
                    <span className="rounded bg-rose-500/20 px-1 text-[9px] font-bold text-rose-300">Rx</span>
                  )}
                </span>
                <span className="font-mono-astro text-slate-300">
                  {p.signSymbol} {p.sign[locale]} {p.degreeInSign.toFixed(1)}° · H{p.house}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Year Transits */}
        {data.currentTransits.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2 text-xs font-semibold text-emerald-300">
              {locale === 'zh-TW' ? '當年度外行星重要行運 (Major Transits)' : 'Active Major Outer-Planet Transits'}
            </div>
            <div className="space-y-1.5">
              {data.currentTransits.slice(0, 4).map((tr, i) => (
                <div key={i} className="rounded-md border border-slate-800/80 bg-slate-900/50 px-2.5 py-1.5 text-xs text-slate-200">
                  {tr.theme[locale]}{' '}
                  <span className="font-mono-astro text-[10px] text-slate-400">(orb {tr.orb}°)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Deep Planet-by-Planet & Major Aspect Narratives */}
      <div className="lg:col-span-12 space-y-4 pt-2">
        <div className="text-xs font-bold text-[#f0d593]">
          {locale === 'zh-TW'
            ? '八大核心行星落座與宮位白話深解'
            : 'Deep Interpretations of 8 Core Planetary Placements'}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.planetInsights.map((pi) => (
            <div key={pi.planetId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <strong className="text-[#f8e7bc]">{pi.title[locale]}</strong>
                <span className="font-mono-astro text-[11px] text-sky-300">{pi.placement[locale]}</span>
              </div>
              <p className="leading-relaxed text-slate-300">{pi.interpretation[locale]}</p>
            </div>
          ))}
        </div>

        {data.aspectNarratives.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2 text-xs">
            <div className="font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '本命緊密相位深層解碼 (Top Tight Aspects)' : 'Top Tight Natal Aspects Decoded'}
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              {data.aspectNarratives.map((an, i) => (
                <div key={i} className="rounded-lg bg-slate-900/70 p-2.5 leading-relaxed text-slate-200">
                  {an[locale]}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
