'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { DEFAULT_CITY } from '@/lib/cities';
import { runMasterPrediction } from '@/lib/engines/master';
import { drawRandomTarotCrypto } from '@/lib/engines/tarot';
import { tossIChingCoinsCrypto } from '@/lib/engines/iching';
import { drawRandomRunesCrypto } from '@/lib/engines/runes';
import { drawRandomLenormandCrypto, rollAstroDiceCrypto } from '@/lib/engines/westernLineages';
import { DEFAULT_AURA_RGB, ELEMENT_AURA } from '@/lib/aura';
import { FocusArea, FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { Header } from '@/components/Header';
import { IntakeWizard } from '@/components/IntakeWizard';
import { Dashboard } from '@/components/Dashboard';
import { LandingHero } from '@/components/LandingHero';
import { CosmicBackdrop } from '@/components/CosmicBackdrop';
import { RitualLoader } from '@/components/RitualLoader';
import { VaultProfile } from '@/lib/vault';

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

function createDemoInput(): PredictionInput {
  return {
    birthDate: '1990-05-03',
    birthTime: '08:00',
    birthTimeUnknown: false,
    birthTimeUncertaintyMinutes: 15,
    city: DEFAULT_CITY,
    gender: 'female',
    englishName: 'Ya-Ting Chen',
    chineseName: '陳雅婷',
    careerStage: 'employed',
    relationshipStatus: 'single',
    mbti: 'INFJ',
    ziHourRule: 'split',
    houseSystem: 'alcabitius',
    focusArea: 'decision',
    userQuestion: '今年適合啟動新事業合作嗎？',
    targetYear: new Date().getFullYear(),
    calibration: { currentStressLevel: 3 },
    currentReality: {
      personalityMood: 'seekingChange',
      healthFocus: 'sleepFatigue',
      wealthState: 'buildingSavings',
      careerPulse: 'launchingNew',
      lovePulse: 'selfFocus',
    },
  };
}

export default function HomePage() {
  // Strictly ephemeral React RAM state — ZERO localStorage, ZERO cookies, ZERO cloud calls!
  const [locale, setLocale] = useState<Locale>('zh-TW');
  const [input, setInput] = useState<PredictionInput>(createInitialInput);
  const [report, setReport] = useState<FullPredictionReport | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [ritual, setRitual] = useState<{ duration: number } | null>(null);
  const [wipedToast, setWipedToast] = useState(false);
  const [motionOn, setMotionOn] = useState(true);
  const [showTop, setShowTop] = useState(false);
  const [vault, setVault] = useState<VaultProfile[]>([]);
  const pendingRef = useRef<FullPredictionReport | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setMotionOn(false);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off';
  }, [motionOn]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const startRitual = (runInput: PredictionInput, short = false) => {
    setIsCalculating(true);
    // Let the button/overlay paint first, then run all 28 engines synchronously in RAM.
    setTimeout(() => {
      try {
        pendingRef.current = runMasterPrediction(runInput);
      } catch (err) {
        console.error(err);
        setIsCalculating(false);
        return;
      }
      setRitual({ duration: !motionOn ? 350 : short ? 1500 : 2800 });
    }, 30);
  };

  const finishRitual = () => {
    if (pendingRef.current) {
      setReport(pendingRef.current);
      pendingRef.current = null;
    }
    setRitual(null);
    setIsCalculating(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCalculate = () => startRitual(input);

  const handleDemo = () => {
    const demo = createDemoInput();
    setInput(demo);
    startRitual(demo);
  };

  const handleRequery = (question: string, focus: FocusArea) => {
    const next: PredictionInput = {
      ...input,
      userQuestion: question,
      focusArea: focus,
      tarotDraw: drawRandomTarotCrypto(3),
      ichingCoins: tossIChingCoinsCrypto(),
      runeDraw: drawRandomRunesCrypto(),
      lenormandDraw: drawRandomLenormandCrypto(),
      astroDice: rollAstroDiceCrypto(),
    };
    setInput(next);
    startRitual(next, true);
  };

  const handleVaultAdd = (name: string) => {
    const snapshot: PredictionInput = JSON.parse(JSON.stringify(input));
    setVault((v) => [...v, { id: `${Date.now()}-${v.length}`, name, createdAt: new Date().toISOString(), input: snapshot }]);
  };
  const handleVaultAddCustom = (name: string, memberInput: PredictionInput) => {
    const snapshot: PredictionInput = JSON.parse(JSON.stringify(memberInput));
    setVault((v) => [...v, { id: `${Date.now()}-${v.length}`, name, createdAt: new Date().toISOString(), input: snapshot }]);
  };
  const handleVaultRemove = (id: string) => setVault((v) => v.filter((p) => p.id !== id));
  const handleVaultImport = (profiles: VaultProfile[]) =>
    setVault((v) => [...v, ...profiles.filter((p) => !v.some((x) => x.id === p.id))]);
  const handleVaultLoad = (p: VaultProfile) => {
    const next: PredictionInput = JSON.parse(JSON.stringify(p.input));
    setInput(next);
    startRitual(next, true);
  };

  const handleBurnSession = () => {
    setVault([]);
    setReport(null);
    setInput(createInitialInput());
    setWipedToast(true);
    setTimeout(() => setWipedToast(false), 3500);
  };

  const scrollToWizard = () => {
    document.getElementById('intake-wizard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const auraRgb = report ? ELEMENT_AURA[report.bazi.dayMaster.element].rgb : DEFAULT_AURA_RGB;

  return (
    <div className="relative min-h-screen">
      <CosmicBackdrop motionOn={motionOn} tint={auraRgb} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          locale={locale}
          onToggleLocale={() => setLocale((l) => (l === 'zh-TW' ? 'en' : 'zh-TW'))}
          onBurnSession={handleBurnSession}
          hasReport={report !== null}
          onBackToIntake={() => setReport(null)}
          motionOn={motionOn}
          onToggleMotion={() => setMotionOn((m) => !m)}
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
              onRequery={handleRequery}
              vault={vault}
              onVaultAdd={handleVaultAdd}
              onVaultAddCustom={handleVaultAddCustom}
              onVaultRemove={handleVaultRemove}
              onVaultImport={handleVaultImport}
              onVaultLoad={handleVaultLoad}
            />
          ) : (
            <>
              <LandingHero locale={locale} onStart={scrollToWizard} onDemo={handleDemo} />
              <IntakeWizard
                locale={locale}
                value={input}
                onChange={setInput}
                onSubmit={handleCalculate}
                isCalculating={isCalculating}
                compact
              />
            </>
          )}
        </main>

        <footer className="no-print border-t border-slate-800/70 px-4 py-5 text-center text-[11px] leading-relaxed text-slate-500">
          {locale === 'zh-TW'
            ? '天機觀星台 · 所有運算皆在你的裝置完成，不使用 Cookie、不寫入 localStorage、不上傳任何出生資料。命理詮釋供自我探索與策略反思之用。'
            : 'Celestial Oracle · Everything runs on your device — no cookies, no localStorage, no birth data uploaded. Interpretations are for reflection and strategy only.'}
        </footer>
      </div>

      {ritual && <RitualLoader locale={locale} duration={ritual.duration} onDone={finishRitual} />}

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="no-print anim-pop fixed bottom-3 right-3 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[#d4af63]/50 bg-[#0b1022]/70 text-[#f0d593] opacity-80 shadow-[0_0_16px_rgba(212,175,99,0.25)] backdrop-blur transition hover:-translate-y-0.5 hover:opacity-100 sm:bottom-5 sm:right-5 sm:h-11 sm:w-11"
        >
          <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      )}
    </div>
  );
}
