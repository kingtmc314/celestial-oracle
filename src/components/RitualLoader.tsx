'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, SkipForward } from 'lucide-react';
import { Locale } from '@/lib/types';

interface Props {
  locale: Locale;
  duration: number;
  onDone: () => void;
}

const STAGES = [
  { at: 0.0, zh: '校準真太陽時・歷史夏令時・均時差', en: 'Calibrating True Solar Time, historical DST & Equation of Time' },
  { at: 0.17, zh: '推演中式十三派（八字・紫微・奇門・三式合一…）', en: 'Casting 13 Eastern schools (BaZi, Zi Wei, Qi Men, San Shi…)' },
  { at: 0.4, zh: '解算西洋九派與太陽返照・小限・法達星限', en: 'Solving 9 Western schools, Solar Return, Profections & Firdaria' },
  { at: 0.62, zh: '展開身心靈六派（人類圖 88° 太陽弧・基因天命…）', en: 'Unfolding 6 Holistic schools (Human Design 88° arc, Gene Keys…)' },
  { at: 0.8, zh: '多派合參：獨立共識 vs 分歧誠實揭露', en: 'HeCan cross-validation: convergences vs honest divergences' },
  { at: 0.92, zh: '封存技法依據卡 [E1–E28] 與黃金擇日', en: 'Sealing provenance cards [E1–E28] & Golden Dates' },
];

/** Cinematic "ritual" overlay shown while the 28 engines compute. Esc / button skips. */
export function RitualLoader({ locale, duration, onDone }: Props) {
  const [p, setP] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone();
    };
    const tick = (now: number) => {
      const v = Math.min(1, (now - t0) / duration);
      setP(v);
      if (v >= 1) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration]);

  const R = 74;
  const C = 2 * Math.PI * R;
  const stageIdx = STAGES.reduce((acc, s, i) => (p >= s.at ? i : acc), 0);
  const schools = Math.min(28, Math.round(p * 28));

  return (
    <div className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-[#060913]/94 px-4 backdrop-blur-md">
      <div className="w-full max-w-md text-center">
        <div className="relative mx-auto h-56 w-56">
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
            <g className="spin-mid" style={{ transformOrigin: '100px 100px' }}>
              <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(212,175,99,0.28)" strokeDasharray="2 7" />
              <circle cx="100" cy="4" r="4" fill="#f0d593" />
            </g>
            <g className="spin-rev" style={{ transformOrigin: '100px 100px', animationDuration: '24s' }}>
              <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(56,189,248,0.22)" strokeDasharray="1 5" />
              <circle cx="186" cy="100" r="3.5" fill="#38bdf8" />
            </g>
            <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="5" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="url(#ritualGold)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - p)}
              transform="rotate(-90 100 100)"
            />
            <defs>
              <linearGradient id="ritualGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8e7bc" />
                <stop offset="100%" stopColor="#b88c3a" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-mono-astro text-4xl font-bold text-[#f8e7bc]">{Math.round(p * 100)}%</div>
            <div className="mt-1 font-mono-astro text-[11px] text-emerald-300">
              {locale === 'zh-TW' ? `${schools} / 28 門派` : `${schools} / 28 schools`}
            </div>
          </div>
        </div>

        <h3 className="mt-6 font-serif-celestial text-lg font-bold gold-text-gradient">
          {locale === 'zh-TW' ? '天機推演中・本機零雲端' : 'Casting your chart · fully on-device'}
        </h3>

        <div className="mx-auto mt-4 max-w-sm space-y-1.5 text-left text-xs">
          {STAGES.map((s, i) => {
            const done = i < stageIdx || p >= 1;
            const active = i === stageIdx && p < 1;
            return (
              <div
                key={i}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition ${
                  active
                    ? 'bg-[#d4af63]/15 text-[#f8e7bc]'
                    : done
                    ? 'text-emerald-300/90'
                    : 'text-slate-600'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    done ? 'border-emerald-400/60 bg-emerald-500/20' : active ? 'border-[#d4af63] pulse-glow' : 'border-slate-700'
                  }`}
                >
                  {done && <Check className="h-2.5 w-2.5" />}
                </span>
                <span>{locale === 'zh-TW' ? s.zh : s.en}</span>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!doneRef.current) {
              doneRef.current = true;
              onDone();
            }
          }}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-[11px] text-slate-300 transition hover:border-[#d4af63]"
        >
          <SkipForward className="h-3 w-3" />
          {locale === 'zh-TW' ? '略過動畫（Esc）' : 'Skip (Esc)'}
        </button>
      </div>
    </div>
  );
}
