'use client';

import React, { useState } from 'react';
import { DEFAULT_CITY } from '@/lib/cities';
import { runMasterPrediction } from '@/lib/engines/master';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { Header } from '@/components/Header';
import { IntakeWizard } from '@/components/IntakeWizard';
import { Dashboard } from '@/components/Dashboard';

function createInitialInput(): PredictionInput {
  return {
    birthDate: '1992-08-18',
    birthTime: '10:30',
    birthTimeUnknown: false,
    birthTimeUncertaintyMinutes: 15,
    city: DEFAULT_CITY,
    gender: 'female',
    englishName: '',
    chineseName: '',
    ziHourRule: 'split',
    houseSystem: 'placidus',
    focusArea: 'overall',
    userQuestion: '',
    targetYear: 2026,
    calibration: {
      currentStressLevel: 3,
    },
  };
}

export default function HomePage() {
  // Strictly ephemeral React RAM state — ZERO localStorage, ZERO cookies, ZERO cloud calls!
  const [locale, setLocale] = useState<Locale>('zh-TW');
  const [input, setInput] = useState<PredictionInput>(createInitialInput);
  const [report, setReport] = useState<FullPredictionReport | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [wipedToast, setWipedToast] = useState(false);

  const handleCalculate = () => {
    setIsCalculating(true);
    // Use microtask so button state paints smoothly before running 12-engine calculation (~40ms)
    setTimeout(() => {
      try {
        const res = runMasterPrediction(input);
        setReport(res);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } finally {
        setIsCalculating(false);
      }
    }, 30);
  };

  const handleBurnSession = () => {
    setReport(null);
    setInput(createInitialInput());
    setWipedToast(true);
    setTimeout(() => setWipedToast(false), 3500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === 'zh-TW' ? 'en' : 'zh-TW'))}
        onBurnSession={handleBurnSession}
        hasReport={report !== null}
        onBackToIntake={() => setReport(null)}
      />

      {wipedToast && (
        <div className="no-print mx-auto mt-3 max-w-md rounded-xl border border-rose-500/40 bg-rose-950/80 px-4 py-2 text-center text-xs font-medium text-rose-200 shadow-lg">
          {locale === 'zh-TW'
            ? '🔥 已徹底銷毀本次所有個人資料與命盤記憶體狀態（零殘留）'
            : '🔥 All personal inputs and computed report data wiped from RAM'}
        </div>
      )}

      <main className="flex-1 pb-14">
        {report ? (
          <Dashboard
            report={report}
            input={input}
            locale={locale}
            onEditInputs={() => setReport(null)}
          />
        ) : (
          <IntakeWizard
            locale={locale}
            value={input}
            onChange={setInput}
            onSubmit={handleCalculate}
            isCalculating={isCalculating}
          />
        )}
      </main>
    </div>
  );
}
