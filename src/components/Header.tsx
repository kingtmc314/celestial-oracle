'use client';

import React from 'react';
import { Flame, Globe, ShieldCheck, Sparkles } from 'lucide-react';
import { Locale } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';

interface Props {
  locale: Locale;
  onToggleLocale: () => void;
  onBurnSession: () => void;
  hasReport: boolean;
  onBackToIntake?: () => void;
}

export function Header({
  locale,
  onToggleLocale,
  onBurnSession,
  hasReport,
  onBackToIntake,
}: Props) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#d4af63]/20 bg-[#060913]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToIntake}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af63]/45 bg-gradient-to-br from-[#d4af63]/25 to-[#0d1326] text-[#f8e7bc] shadow-[0_0_20px_rgba(212,175,99,0.2)] transition hover:border-[#f0d593]"
            title="Celestial Oracle"
          >
            <Sparkles className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-serif-celestial text-base font-bold tracking-wide text-[#f8e7bc] sm:text-lg">
              {UI_STRINGS.appName[locale]}
            </h1>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              {UI_STRINGS.tagline[locale]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Privacy Badge */}
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{UI_STRINGS.privacyBadge[locale]}</span>
          </div>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={onToggleLocale}
            className="flex items-center gap-1.5 rounded-full border border-[#d4af63]/35 bg-slate-900/80 px-3 py-1 text-xs font-medium text-[#f0d593] transition hover:border-[#f0d593] hover:bg-[#d4af63]/15"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale === 'zh-TW' ? 'English' : '繁體中文'}</span>
          </button>

          {/* Burn / Wipe All Data */}
          <button
            type="button"
            onClick={onBurnSession}
            className="flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            title={
              locale === 'zh-TW'
                ? '立即清除所有輸入與命盤記憶體資料'
                : 'Immediately wipe all personal inputs and report data from RAM'
            }
          >
            <Flame className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{UI_STRINGS.burnSession[locale]}</span>
            {hasReport && <span className="sm:hidden">{locale === 'zh-TW' ? '銷毀' : 'Wipe'}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
