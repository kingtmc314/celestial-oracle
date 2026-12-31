'use client';

import React, { useState } from 'react';
import { ArrowDown, Play, ShieldCheck, Wand2 } from 'lucide-react';
import { Locale } from '@/lib/types';
import { useCountUp } from '@/lib/hooks';
import { CosmicWeather } from './CosmicWeather';
import { DailyOracle } from './DailyOracle';

interface Props {
  locale: Locale;
  onStart: () => void;
  onDemo: () => void;
}

const ZODIAC = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const TRIGRAMS = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
const ELEMENTS = [
  { g: '木', c: '#34d399' },
  { g: '火', c: '#fb7185' },
  { g: '土', c: '#f5b43c' },
  { g: '金', c: '#cbd5e1' },
  { g: '水', c: '#38bdf8' },
];

const PILLARS = [
  {
    id: 'eastern',
    n: 13,
    color: 'text-[#f0d593] border-[#d4af63]/50 bg-[#d4af63]/10',
    zh: '中式命理與術數',
    en: 'Eastern Metaphysics',
    schools: {
      zh: ['八字', '紫微斗數', '易經', '奇門遁甲', '康熙姓名學', '大六壬', '鐵板神數', '袁天罡稱骨', '八宅玄空風水', '手面相', '三式合一', '河洛理數・梅花易', '老黃曆黃金擇日'],
      en: ['BaZi', 'Zi Wei', 'I Ching', 'Qi Men', 'Nameology', 'Da Liu Ren', 'Tieban', 'Bone Weight', 'Feng Shui', 'Palmistry', 'San Shi United', 'Heluo & Meihua', 'Golden Dates'],
    },
  },
  {
    id: 'western',
    n: 9,
    color: 'text-sky-300 border-sky-400/50 bg-sky-500/10',
    zh: '西洋占星與神秘學',
    en: 'Western Astrology & Occult',
    schools: {
      zh: ['熱帶占星', '太陽返照・小限・法達', '印度吠陀', '塔羅', '雷諾曼', '生命靈數', '卡巴拉', '盧恩符文', '占星骰'],
      en: ['Tropical', 'Solar Return & Firdaria', 'Vedic', 'Tarot', 'Lenormand', 'Numerology', 'Kabbalah', 'Runes', 'AstroDice'],
    },
  },
  {
    id: 'holistic',
    n: 6,
    color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/10',
    zh: '新興身心靈系統',
    en: 'Modern Holistic',
    schools: {
      zh: ['人類圖', '基因天命', '瑪雅曆', '七大脈輪', '九型阿卡西', '天使數字'],
      en: ['Human Design', 'Gene Keys', 'Mayan', 'Chakras', 'Enneagram & Akashic', 'Angel Numbers'],
    },
  },
] as const;

function Astrolabe() {
  const C = 210;
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <svg viewBox="0 0 420 420" className="h-full w-full">
      <defs>
        <radialGradient id="astroCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f8e7bc" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#d4af63" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r="200" fill="none" stroke="rgba(212,175,99,0.42)" strokeWidth="1.2" />
      <circle cx={C} cy={C} r="170" fill="none" stroke="rgba(212,175,99,0.2)" />
      {ticks.map((i) => (
        <line
          key={i}
          x1={C}
          y1="10"
          x2={C}
          y2={i % 6 === 0 ? 24 : 17}
          stroke="rgba(212,175,99,0.5)"
          strokeWidth={i % 6 === 0 ? 1.4 : 0.7}
          transform={`rotate(${i * 5} ${C} ${C})`}
        />
      ))}

      <g className="spin-slow" style={{ transformOrigin: `${C}px ${C}px` }}>
        {ZODIAC.map((z, i) => (
          <text
            key={z}
            x={C}
            y="52"
            textAnchor="middle"
            fontSize="20"
            fill="#f0d593"
            transform={`rotate(${i * 30} ${C} ${C})`}
          >
            {z}
          </text>
        ))}
      </g>

      <circle cx={C} cy={C} r="138" fill="none" stroke="rgba(56,189,248,0.25)" strokeDasharray="2 6" />
      <g className="spin-rev" style={{ transformOrigin: `${C}px ${C}px` }}>
        {BRANCHES.map((b, i) => (
          <text
            key={b}
            x={C}
            y="88"
            textAnchor="middle"
            fontSize="17"
            fill="#7dd3fc"
            transform={`rotate(${i * 30} ${C} ${C})`}
          >
            {b}
          </text>
        ))}
      </g>

      <circle cx={C} cy={C} r="106" fill="none" stroke="rgba(212,175,99,0.28)" />
      <g className="spin-mid" style={{ transformOrigin: `${C}px ${C}px` }}>
        {TRIGRAMS.map((t, i) => (
          <text
            key={t}
            x={C}
            y="128"
            textAnchor="middle"
            fontSize="19"
            fill="#e8cc88"
            transform={`rotate(${i * 45} ${C} ${C})`}
          >
            {t}
          </text>
        ))}
      </g>

      <polygon
        points={ELEMENTS.map((_, i) => {
          const a = (-90 + i * 144) * (Math.PI / 180);
          return `${C + 62 * Math.cos(a)},${C + 62 * Math.sin(a)}`;
        }).join(' ')}
        fill="none"
        stroke="rgba(248,231,188,0.5)"
        strokeWidth="1"
        className="pulse-glow"
      />
      {ELEMENTS.map((e, i) => {
        const a = (-90 + i * 72) * (Math.PI / 180);
        return (
          <g key={e.g}>
            <circle cx={C + 62 * Math.cos(a)} cy={C + 62 * Math.sin(a)} r="14" fill="#0a1022" stroke={e.c} strokeWidth="1.4" />
            <text x={C + 62 * Math.cos(a)} y={C + 62 * Math.sin(a) + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={e.c}>
              {e.g}
            </text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r="30" fill="url(#astroCore)" className="orbit-pulse" style={{ transformOrigin: `${C}px ${C}px` }} />
      <circle cx={C} cy={C} r="6" fill="#060913" stroke="#f8e7bc" strokeWidth="1.5" />
    </svg>
  );
}

function Stat({ value, decimals = 0, prefix = '', suffix = '', label }: { value: number; decimals?: number; prefix?: string; suffix?: string; label: string }) {
  const v = useCountUp(value, 1500, decimals);
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-2 py-2.5 text-center">
      <div className="whitespace-nowrap font-mono-astro text-lg font-bold text-[#f8e7bc] sm:text-xl">
        {prefix}
        {decimals > 0 ? v.toFixed(decimals) : v}
        {suffix}
      </div>
      <div className="mt-0.5 text-[10.5px] text-slate-400">{label}</div>
    </div>
  );
}

export function LandingHero({ locale, onStart, onDemo }: Props) {
  const zh = locale === 'zh-TW';
  const [active, setActive] = useState<(typeof PILLARS)[number]['id']>('eastern');
  const activePillar = PILLARS.find((p) => p.id === active)!;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7 anim-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[11px] font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {zh ? '100% 本機運算・資料零上傳・可離線使用' : '100% On-Device · Zero Upload · Works Offline'}
          </div>
          <h2 className="font-serif-celestial text-4xl font-bold leading-tight tracking-wide sm:text-5xl">
            <span className="gold-text-gradient">{zh ? '天機觀星台' : 'Celestial Oracle'}</span>
            <span className="mt-2 block text-xl font-semibold text-slate-200 sm:text-2xl">
              {zh ? '二十八大門派・一次合參・給你直接答案' : '28 Schools · One Synthesis · A Direct Answer'}
            </span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-slate-300">
            {zh
              ? '東方八字紫微、西洋占星推運、身心靈人類圖，全部在你的裝置上以天文級精度演算（誤差 < 0.005%）。缺資料會先問你、每個結論附盤面依據、跨派分歧不偷偷平均，還能直接幫你挑黃金吉日。'
              : 'Eastern BaZi & Zi Wei, Western predictive astrology and Human Design — all computed on your own device at astronomical precision (< 0.005%). It asks before guessing, cites its chart evidence, never silently averages disagreements, and picks your golden dates.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onStart}
              className="btn-shine inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f0d593] via-[#d4af63] to-[#b88c3a] px-6 py-3 text-sm font-bold text-[#060913] shadow-[0_0_28px_rgba(212,175,99,0.35)] transition hover:brightness-110"
            >
              <ArrowDown className="h-4 w-4" />
              {zh ? '開始排盤' : 'Begin Your Reading'}
            </button>
            <button
              type="button"
              onClick={onDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d4af63]/55 bg-slate-950/70 px-5 py-3 text-sm font-semibold text-[#f8e7bc] transition hover:bg-[#d4af63]/15"
            >
              <Play className="h-4 w-4" />
              {zh ? '一鍵體驗示範命盤' : 'Try a Sample Reading'}
            </button>
          </div>
          <div className="grid max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Stat value={28} label={zh ? '大門派合參' : 'Schools'} />
            <Stat value={0.005} decimals={3} prefix="<" suffix="%" label={zh ? '天文計算誤差' : 'Ephemeris error'} />
            <Stat value={0} suffix=" B" label={zh ? '上傳雲端資料' : 'Cloud upload'} />
            <Stat value={7} label={zh ? '擇日用途' : 'Date purposes'} />
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[420px] lg:col-span-5">
          <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(212,175,99,0.22),transparent_68%)] pulse-glow" />
          <div className="float-y relative h-full w-full">
            <Astrolabe />
          </div>
        </div>
      </div>

      {/* Interactive pillar explorer */}
      <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#f8e7bc]">
            {zh ? '三大陣營・點擊瀏覽全部 28 門派' : 'Three camps · tap to browse all 28 schools'}
          </div>
          <div className="flex gap-2">
            {PILLARS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p.id)}
                className={`rounded-full border px-3.5 py-1 text-[11px] font-bold transition ${
                  active === p.id ? p.color : 'border-slate-700 bg-slate-900/70 text-slate-400 hover:border-slate-500'
                }`}
              >
                {zh ? p.zh : p.en} · {p.n}
              </button>
            ))}
          </div>
        </div>
        <div key={active} className="step-enter mt-3.5 flex flex-wrap gap-2">
          {(zh ? activePillar.schools.zh : activePillar.schools.en).map((s, i) => (
            <span
              key={s}
              style={{ animationDelay: `${i * 35}ms` }}
              className={`anim-pop rounded-lg border px-2.5 py-1 text-xs font-medium ${activePillar.color}`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <CosmicWeather locale={locale} />
        <DailyOracle locale={locale} />
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-slate-500">
        <Wand2 className="h-3.5 w-3.5" />
        {zh ? '想要專屬命盤？請往下填寫出生資料（全程僅存在本機記憶體）' : 'Scroll down to enter your birth data (kept only in local memory)'}
      </div>
    </section>
  );
}
