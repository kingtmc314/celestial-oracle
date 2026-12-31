'use client';

import React, { useEffect, useState } from 'react';
import { Command, Flame, Globe, Orbit, ShieldCheck, Sparkles, Sparkle } from 'lucide-react';
import { Locale } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';

interface Props {
  locale: Locale;
  onToggleLocale: () => void;
  onBurnSession: () => void;
  hasReport: boolean;
  onBackToIntake?: () => void;
  motionOn: boolean;
  onToggleMotion: () => void;
}

export function Header({
  locale,
  onToggleLocale,
  onBurnSession,
  hasReport,
  onBackToIntake,
  motionOn,
  onToggleMotion,
}: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const zh = locale === 'zh-TW';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#d4af63]/20 bg-[#060913]/85 backdrop-blur-md">
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#b88c3a] via-[#f0d593] to-[#38bdf8]"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToIntake}
            className="group flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af63]/45 bg-gradient-to-br from-[#d4af63]/25 to-[#0d1326] text-[#f8e7bc] shadow-[0_0_20px_rgba(212,175,99,0.2)] transition hover:border-[#f0d593]"
            title="Celestial Oracle"
          >
            <Sparkles className="h-5 w-5 transition group-hover:rotate-12 group-hover:scale-110" />
          </button>
          <div>
            <h1 className="font-serif-celestial text-base font-bold tracking-wide text-[#f8e7bc] sm:text-lg">
              {UI_STRINGS.appName[locale]}
            </h1>
            <p className="hidden text-[11px] text-slate-400 sm:block">{UI_STRINGS.tagline[locale]}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300 2xl:flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{UI_STRINGS.privacyBadge[locale]}</span>
          </div>

          {hasReport && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('co:palette'))}
              className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-200 transition hover:border-[#d4af63]"
              title={zh ? '指令面板（Ctrl/⌘ + K）' : 'Command palette (Ctrl/⌘ + K)'}
            >
              <Command className="h-3.5 w-3.5 text-[#f0d593]" />
              <span className="hidden sm:inline">{zh ? '快速跳轉' : 'Jump'}</span>
              <kbd className="hidden rounded border border-slate-700 px-1 font-mono-astro text-[10px] text-slate-400 sm:inline">⌘K</kbd>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMotion}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              motionOn
                ? 'border-sky-400/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20'
                : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:border-slate-500'
            }`}
            title={zh ? '切換星空與動態效果' : 'Toggle starfield & motion'}
          >
            {motionOn ? <Orbit className="h-3.5 w-3.5" /> : <Sparkle className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{motionOn ? (zh ? '動態開' : 'Motion on') : zh ? '動態關' : 'Motion off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            className="flex items-center gap-1.5 rounded-full border border-[#d4af63]/35 bg-slate-900/80 px-3 py-1 text-xs font-medium text-[#f0d593] transition hover:border-[#f0d593] hover:bg-[#d4af63]/15"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{zh ? 'English' : '繁體中文'}</span>
          </button>

          <button
            type="button"
            onClick={onBurnSession}
            className="flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            title={
              zh
                ? '立即清除所有輸入與命盤記憶體資料'
                : 'Immediately wipe all personal inputs and report data from RAM'
            }
          >
            <Flame className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{UI_STRINGS.burnSession[locale]}</span>
            {hasReport && <span className="sm:hidden">{zh ? '銷毀' : 'Wipe'}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
