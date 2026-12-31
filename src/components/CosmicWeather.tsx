'use client';

import React, { useEffect, useState } from 'react';
import * as Astronomy from 'astronomy-engine';
import { Solar } from 'lunar-typescript';
import { CalendarDays, Clock, Moon, Sun } from 'lucide-react';
import { Locale } from '@/lib/types';
import { getTropicalLongitude } from '@/lib/engines/astronomy';
import { toTrad } from '@/lib/engines/auspiciousDates';

const SIGNS = [
  { zh: '牡羊', en: 'Aries', sym: '♈' }, { zh: '金牛', en: 'Taurus', sym: '♉' },
  { zh: '雙子', en: 'Gemini', sym: '♊' }, { zh: '巨蟹', en: 'Cancer', sym: '♋' },
  { zh: '獅子', en: 'Leo', sym: '♌' }, { zh: '處女', en: 'Virgo', sym: '♍' },
  { zh: '天秤', en: 'Libra', sym: '♎' }, { zh: '天蠍', en: 'Scorpio', sym: '♏' },
  { zh: '射手', en: 'Sagittarius', sym: '♐' }, { zh: '摩羯', en: 'Capricorn', sym: '♑' },
  { zh: '水瓶', en: 'Aquarius', sym: '♒' }, { zh: '雙魚', en: 'Pisces', sym: '♓' },
];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const HOURS = ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'];

interface Weather {
  phaseDeg: number;
  illumination: number;
  phaseName: { zh: string; en: string };
  daysToFull: number;
  daysToNew: number;
  sunSign: (typeof SIGNS)[number];
  sunDeg: number;
  lunarDate: string;
  ganZhi: string;
  officer: string;
  xiu: string;
  chong: string;
  yi: string[];
  ji: string[];
  score: number;
  hourBranch: string;
  hourRange: string;
  hourLuck: string;
  hourDeity: string;
  dateLabel: string;
}

function phaseName(deg: number): { zh: string; en: string } {
  if (deg < 22.5 || deg >= 337.5) return { zh: '朔月・新月', en: 'New Moon' };
  if (deg < 67.5) return { zh: '眉月', en: 'Waxing Crescent' };
  if (deg < 112.5) return { zh: '上弦月', en: 'First Quarter' };
  if (deg < 157.5) return { zh: '盈凸月', en: 'Waxing Gibbous' };
  if (deg < 202.5) return { zh: '滿月', en: 'Full Moon' };
  if (deg < 247.5) return { zh: '虧凸月', en: 'Waning Gibbous' };
  if (deg < 292.5) return { zh: '下弦月', en: 'Last Quarter' };
  return { zh: '殘月', en: 'Waning Crescent' };
}

function compute(now: Date): Weather {
  const phaseDeg = Astronomy.MoonPhase(now);
  const illumination = Astronomy.Illumination(Astronomy.Body.Moon, now).phase_fraction;
  const full = Astronomy.SearchMoonPhase(180, now, 40);
  const nw = Astronomy.SearchMoonPhase(0, now, 40);
  const dayMs = 86400000;
  const sunLon = getTropicalLongitude('Sun', now);

  const lunar = Solar.fromDate(now).getLunar();
  const officer = toTrad(lunar.getZhiXing());
  const yi = lunar.getDayYi().map(toTrad).filter((x) => x !== '諸事不宜' && x !== '餘事勿取');
  const ji = lunar.getDayJi().map(toTrad).filter((x) => x !== '諸事不忌');
  const good = ['成', '開', '定', '滿', '除', '收'];
  const bad = ['破', '危', '閉', '劫'];
  let score = 64 + Math.min(10, yi.length * 2) - Math.min(10, ji.length * 2);
  if (good.includes(officer)) score += 14;
  if (bad.includes(officer)) score -= 14;
  score = Math.max(35, Math.min(96, score));

  const hIdx = Math.floor(((now.getHours() + 1) % 24) / 2);
  const hb = BRANCHES[hIdx];
  const t = lunar.getTimes().find((x) => x.getZhi() === hb);

  return {
    phaseDeg,
    illumination,
    phaseName: phaseName(phaseDeg),
    daysToFull: Math.max(0, Math.round(((full?.date.getTime() ?? now.getTime()) - now.getTime()) / dayMs)),
    daysToNew: Math.max(0, Math.round(((nw?.date.getTime() ?? now.getTime()) - now.getTime()) / dayMs)),
    sunSign: SIGNS[Math.floor(sunLon / 30) % 12],
    sunDeg: Math.floor(sunLon % 30),
    lunarDate: `農曆${toTrad(lunar.getMonthInChinese())}月${toTrad(lunar.getDayInChinese())}`,
    ganZhi: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`,
    officer,
    xiu: `${toTrad(lunar.getXiu())}宿`,
    chong: `沖${toTrad(lunar.getDayChongDesc())}`,
    yi: yi.slice(0, 5),
    ji: ji.slice(0, 4),
    score,
    hourBranch: hb,
    hourRange: HOURS[hIdx],
    hourLuck: t ? t.getTianShenLuck() : '',
    hourDeity: t ? toTrad(t.getTianShen()) : '',
    dateLabel: now.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }),
  };
}

function MoonDisc({ phaseDeg }: { phaseDeg: number }) {
  const r = 44;
  const waxing = phaseDeg < 180;
  const p = waxing ? phaseDeg : 360 - phaseDeg;
  const rad = (p * Math.PI) / 180;
  const rx = Math.abs(Math.cos(rad)) * r;
  const bulgeRight = p < 90;
  const lit = `M 50 ${50 - r} A ${r} ${r} 0 0 1 50 ${50 + r} A ${rx.toFixed(2)} ${r} 0 0 ${bulgeRight ? 0 : 1} 50 ${50 - r} Z`;
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24 drop-shadow-[0_0_14px_rgba(240,213,147,0.45)]">
      <defs>
        <radialGradient id="moonLit" cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#fff8e1" />
          <stop offset="100%" stopColor="#e8cc88" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r={r} fill="#10172e" stroke="rgba(212,175,99,0.4)" />
      <g transform={waxing ? undefined : 'translate(100,0) scale(-1,1)'}>
        <path d={lit} fill="url(#moonLit)" />
      </g>
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(248,231,188,0.25)" />
    </svg>
  );
}

/** Live "today's sky" widget — computed fully on-device from the same VSOP87/ELP engine. */
export function CosmicWeather({ locale }: { locale: Locale }) {
  const [w, setW] = useState<Weather | null>(null);

  useEffect(() => {
    const run = () => {
      try {
        setW(compute(new Date()));
      } catch {
        setW(null);
      }
    };
    run();
    const id = window.setInterval(run, 60000);
    return () => window.clearInterval(id);
  }, []);

  if (!w) {
    return <div className="glass-panel h-full min-h-[280px] rounded-2xl p-5" />;
  }

  const zh = locale === 'zh-TW';
  return (
    <div className="glass-panel card-lift h-full rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#f0d593]">
            <CalendarDays className="h-3.5 w-3.5" />
            {zh ? '今日天象・本機即時推算' : "Today's Sky · Computed On-Device"}
          </div>
          <div className="mt-1 font-serif-celestial text-lg font-bold text-[#f8e7bc]">{w.dateLabel}</div>
          <div className="text-[11px] text-slate-400">
            {w.lunarDate} · {w.ganZhi}
          </div>
        </div>
        <div className="shrink-0 text-center">
          <div className="font-mono-astro text-2xl font-bold text-emerald-300">{w.score}</div>
          <div className="text-[10px] text-slate-400">{zh ? '今日氣象指數' : 'Day Index'}</div>
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        <MoonDisc phaseDeg={w.phaseDeg} />
        <div className="min-w-0 flex-1 space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#f8e7bc]">
            <Moon className="h-3.5 w-3.5" />
            {zh ? w.phaseName.zh : w.phaseName.en} · {(w.illumination * 100).toFixed(0)}%
          </div>
          <div className="text-slate-400">
            {zh ? `距滿月約 ${w.daysToFull} 天・距新月約 ${w.daysToNew} 天` : `Full Moon in ~${w.daysToFull}d · New Moon in ~${w.daysToNew}d`}
          </div>
          <div className="flex items-center gap-1.5 text-sky-300">
            <Sun className="h-3.5 w-3.5" />
            {zh
              ? `太陽 ${w.sunSign.sym} ${w.sunSign.zh}座 ${w.sunDeg}°`
              : `Sun ${w.sunSign.sym} ${w.sunSign.en} ${w.sunDeg}°`}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 text-[11px]">
        <span className="rounded border border-[#d4af63]/40 bg-[#d4af63]/10 px-2 py-0.5 text-[#f8e7bc]">
          {zh ? `建除：${w.officer}日` : `Officer: ${w.officer}`}
        </span>
        <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">{w.xiu}</span>
        <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">{w.chong}</span>
      </div>

      <div className="grid gap-2 text-[11.5px] sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-2.5">
          <div className="mb-1 font-semibold text-emerald-300">{zh ? '今日宜' : 'Favors'}</div>
          <div className="text-slate-200">{w.yi.join('、') || '—'}</div>
        </div>
        <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 p-2.5">
          <div className="mb-1 font-semibold text-rose-300">{zh ? '今日忌' : 'Avoid'}</div>
          <div className="text-slate-200">{w.ji.join('、') || '—'}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-3 py-2 text-[11.5px] text-slate-300">
        <Clock className="h-3.5 w-3.5 shrink-0 text-[#f0d593]" />
        {zh
          ? `此刻為「${w.hourBranch}時」(${w.hourRange})${w.hourDeity ? `・${w.hourDeity}` : ''}${w.hourLuck ? `（${w.hourLuck === '吉' ? '黃道吉時' : '黑道時辰'}）` : ''}`
          : `Now: ${w.hourBranch} hour (${w.hourRange}) ${w.hourLuck === '吉' ? '· auspicious' : ''}`}
      </div>
    </div>
  );
}
