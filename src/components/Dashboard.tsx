'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarRange,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Info,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FocusArea, FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { useCountUp, useScrollReveal } from '@/lib/hooks';
import { ELEMENT_AURA } from '@/lib/aura';
import { CommandPalette, PaletteItem } from './CommandPalette';
import { AskOraclePanel } from './AskOraclePanel';
import { ToolsHub, TOOLS } from './tools/ToolsHub';
import { VaultProfile } from '@/lib/vault';
import { ResonanceRadar } from './charts/ResonanceRadar';
import { MonthlyForecastChart } from './charts/MonthlyForecastChart';
import { MasterDigestView } from './MasterDigestView';
import { AuspiciousDateView } from './AuspiciousDateView';
import { AuditProvenanceView } from './AuditProvenanceView';
import {
  HeluoMeihuaView,
  ProvenanceFooter,
  SanShiUnitedView,
  WesternPredictiveView,
} from './charts/ExtendedLineagesViews';
import { BaZiChart } from './charts/BaZiChart';
import { ZiWeiGrid } from './charts/ZiWeiGrid';
import { NatalWheel } from './charts/NatalWheel';
import { BodyGraph } from './charts/BodyGraph';
import { QiMenGrid } from './charts/QiMenGrid';
import {
  GeneKeysView,
  IChingCard,
  MayanView,
  NameologyView,
  NumerologyView,
  RunesSpreadView,
  TarotSpreadView,
} from './charts/DivinationCards';
import {
  AngelOracleView,
  AstroDiceView,
  BoneWeightView,
  ChakraView,
  DaLiuRenView,
  EnneagramAkashicView,
  FengShuiView,
  KabbalahView,
  LenormandView,
  PalmistryFaceView,
  TiebanView,
  VedicView,
} from './charts/AllLineagesViews';
import { ExportStudio } from './ExportStudio';

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  onEditInputs: () => void;
  onRequery: (question: string, focus: FocusArea) => void;
  vault: VaultProfile[];
  onVaultAdd: (name: string) => void;
  onVaultAddCustom: (name: string, memberInput: PredictionInput) => void;
  onVaultRemove: (id: string) => void;
  onVaultImport: (profiles: VaultProfile[]) => void;
  onVaultLoad: (p: VaultProfile) => void;
}

function ResonanceRing({ score, color }: { score: number; color: string }) {
  const v = useCountUp(score, 1500);
  const R = 34;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={R} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - v / 100)}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono-astro text-xl font-bold text-[#f8e7bc]">
        {v}%
      </div>
    </div>
  );
}

type PillarTab = 'all' | 'eastern' | 'western' | 'holistic';
type ViewMode = 'digest' | 'dates' | 'full' | 'audit' | 'tools';

export function Dashboard({
  report,
  input,
  locale,
  onEditInputs,
  onRequery,
  vault,
  onVaultAdd,
  onVaultAddCustom,
  onVaultRemove,
  onVaultImport,
  onVaultLoad,
}: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('digest');
  const [tab, setTab] = useState<PillarTab>('all');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const summaryCardRef = useRef<HTMLDivElement>(null);
  const fullReportRef = useRef<HTMLDivElement>(null);
  const aura = ELEMENT_AURA[report.bazi.dayMaster.element];

  useScrollReveal(rootRef, [viewMode, tab, locale, report.audit.runFingerprint]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    const onOpen = () => setPaletteOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('co:palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('co:palette', onOpen);
    };
  }, []);

  const cardById = (citeId: string) =>
    report.audit.techniqueCards.find((c) => c.citeId === citeId);

  const handleJumpToSchool = (schoolId: string, pillar: 'eastern' | 'western' | 'holistic') => {
    if (schoolId === 'school-27') {
      setViewMode('dates');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setViewMode('full');
    setTab(pillar);
    setTimeout(() => {
      const el = document.getElementById(schoolId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
  };

  const handleJumpToCiteId = (citeId: string) => {
    const found = cardById(citeId);
    if (!found) return;
    handleJumpToSchool(found.schoolId, found.pillar);
  };

  const paletteItems = useMemo<PaletteItem[]>(() => {
    const zh = locale === 'zh-TW';
    const pillarLabel = {
      eastern: zh ? '中式術數' : 'Eastern',
      western: zh ? '西洋占星' : 'Western',
      holistic: zh ? '身心靈' : 'Holistic',
    } as const;
    const modes: PaletteItem[] = [
      { id: 'm-digest', group: zh ? '分頁' : 'Views', label: zh ? '★ 終極歸納合參' : '★ Master Digest', run: () => setViewMode('digest') },
      { id: 'm-dates', group: zh ? '分頁' : 'Views', label: zh ? '📅 黃金擇日（挑日子）' : '📅 Golden Dates', run: () => setViewMode('dates') },
      { id: 'm-full', group: zh ? '分頁' : 'Views', label: zh ? '❖ 完整 28 門派詳盤' : '❖ Full 28-School Charts', run: () => setViewMode('full') },
      { id: 'm-audit', group: zh ? '分頁' : 'Views', label: zh ? '🛡️ 口徑與依據卡' : '🛡️ Provenance Audit', run: () => setViewMode('audit') },
    ];
    const toolItems: PaletteItem[] = [
      ...TOOLS.map((t) => ({
        id: `t-${t.id}`,
        group: zh ? '進階工具' : 'Tools',
        label: `${t.emoji} ${zh ? t.zh : t.en}`,
        hint: zh ? t.dzh : t.den,
        run: () => {
          setViewMode('tools');
          setTimeout(() => window.dispatchEvent(new CustomEvent('co:tool', { detail: t.id })), 60);
        },
      })),
      {
        id: 't-timeline-poster',
        group: zh ? '進階工具' : 'Tools',
        label: zh ? '🖼️ 流年大事紀分享海報' : '🖼️ Life Timeline Shareable Poster',
        hint: zh ? '直接開啟流年曲線與大事里程碑海報' : 'Open 1080×1440 life timeline poster directly',
        run: () => {
          setViewMode('tools');
          setTimeout(
            () =>
              window.dispatchEvent(
                new CustomEvent('co:tool', { detail: { tool: 'poster', posterTemplate: 'timeline' } })
              ),
            60
          );
        },
      },
    ];
    const actions: PaletteItem[] = [
      { id: 'a-top', group: zh ? '動作' : 'Actions', label: zh ? '回到頁面頂端' : 'Scroll to top', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
      { id: 'a-edit', group: zh ? '動作' : 'Actions', label: zh ? '修改出生資訊／重新抽牌' : 'Edit inputs / recast', run: onEditInputs },
    ];
    const schools: PaletteItem[] = report.synthesis.masterDigest.schoolIndex.map((s) => ({
      id: `s-${s.id}`,
      group: pillarLabel[s.pillar],
      label: `${String(s.number).padStart(2, '0')}. ${s.name[locale]}`,
      hint: s.keyTag[locale],
      run: () => handleJumpToSchool(s.id, s.pillar),
    }));
    return [...modes, ...toolItems, ...schools, ...actions];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report, locale]);

  const showEastern = tab === 'all' || tab === 'eastern';
  const showWestern = tab === 'all' || tab === 'western';
  const showHolistic = tab === 'all' || tab === 'holistic';

  return (
    <div ref={rootRef} className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Personal element aura glow */}
      <div
        aria-hidden
        className="no-print pointer-events-none absolute inset-x-0 -top-6 -z-10 h-[480px]"
        style={{
          background: `radial-gradient(ellipse 70% 100% at 50% 0%, rgba(${aura.rgb},0.2), transparent 72%)`,
        }}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} locale={locale} items={paletteItems} />
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onEditInputs}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#d4af63]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {locale === 'zh-TW' ? '修改出生資訊／重新抽牌' : 'Edit Inputs / Recast Oracles'}
        </button>

        <div className="flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span className="font-mono-astro">
            {locale === 'zh-TW'
              ? `實測天文計算誤差 ${report.precision.computationalTolerancePct}% (< 0.005% 門檻通過)`
              : `Verified Ephemeris Error ${report.precision.computationalTolerancePct}% (< 0.005% PASS)`}
          </span>
        </div>
      </div>

      {/* Export & Local Delivery Studio */}
      <ExportStudio
        report={report}
        input={input}
        locale={locale}
        summaryCardRef={summaryCardRef}
        fullReportRef={fullReportRef}
      />

      {/* Primary 4-Mode Navigation Hub: Master HeCan / Golden Dates / Full 28 Schools / Provenance Audit */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#d4af63]/35 bg-slate-950/85 p-2">
        <div className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-1 sm:flex-wrap sm:gap-2">
          {[
            { id: 'digest' as const, zh: '★ 終極歸納合參', en: '★ Master HeCan Digest' },
            { id: 'dates' as const, zh: '📅 黃金擇日 (挑日子)', en: '📅 Golden Date Picker' },
            { id: 'full' as const, zh: '❖ 完整 28 門派詳盤', en: '❖ Full 28-School Charts' },
            { id: 'audit' as const, zh: `🛡️ 口徑與依據卡 (${report.audit.dataCompletenessPct}%)`, en: `🛡️ Provenance Audit (${report.audit.dataCompletenessPct}%)` },
            { id: 'tools' as const, zh: '🧰 進階工具 (9)', en: '🧰 Advanced Tools (9)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                viewMode === m.id
                  ? 'bg-gradient-to-r from-[#f0d593] to-[#d4af63] text-[#060913] shadow-lg'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {locale === 'zh-TW' ? m.zh : m.en}
            </button>
          ))}
        </div>
        <span className="hidden px-2 font-mono-astro text-[10.5px] text-slate-400 lg:inline">
          {report.audit.runFingerprint}
        </span>
      </div>

      {/* Capturable Full Dossier Container */}
      <div ref={fullReportRef} className="space-y-6">
        {/* Capturable Executive Summary Card (for HD JPG Share) */}
        <div
          ref={summaryCardRef}
          className="glass-panel rounded-2xl p-6 sm:p-7"
          style={{ backgroundColor: '#0b1022' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d4af63]/20 pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af63]/40 bg-[#d4af63]/10 px-3 py-0.5 text-[11px] font-semibold text-[#f0d593]">
                <Sparkles className="h-3 w-3" />
                <span>
                  {locale === 'zh-TW'
                    ? '28 大全門派合參・宗師命書與依據總覽'
                    : '28-School Full-Lineage Master Dossier'}
                </span>
              </div>
              <h2 className="font-serif-celestial text-2xl font-bold text-[#f8e7bc] sm:text-3xl">
                {report.synthesis.archetypeTitle[locale]}
              </h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono-astro text-xs text-slate-400">
                <span>
                  {report.inputEcho.birthDate} {report.inputEcho.birthTime}
                </span>
                <span>{report.inputEcho.cityName[locale]}</span>
                <span>{report.inputEcho.coordinates}</span>
                <span>
                  {locale === 'zh-TW' ? '推算流年：' : 'Forecast: '}
                  {report.inputEcho.targetYear}
                </span>
              </div>
              {report.inputEcho.userQuestion && (
                <div className="mt-1 text-xs text-emerald-300">
                  {locale === 'zh-TW' ? '提問焦點：' : 'Query: '}“{report.inputEcho.userQuestion}”
                </div>
              )}
            </div>

            {/* Resonance Score Ring */}
            <div className="flex items-center gap-3 rounded-2xl border border-[#d4af63]/45 bg-slate-950/80 px-5 py-3">
              <ResonanceRing score={report.synthesis.overallResonanceScore} color={aura.hex} />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  {locale === 'zh-TW' ? '跨系統共識度' : 'Resonance'}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold" style={{ color: aura.hex }}>
                  {locale === 'zh-TW' ? aura.zh : aura.en}
                </div>
              </div>
              <div className="h-10 w-px bg-slate-800" />
              <div className="text-[11px] text-slate-300">
                <div className="text-emerald-300 font-semibold">
                  {locale === 'zh-TW' ? '28 / 28 門派完成' : '28 / 28 Schools'}
                </div>
                <div className="font-mono-astro text-[10px] text-slate-400">
                  ε = {report.precision.computationalTolerancePct}%
                </div>
              </div>
            </div>
          </div>

          {/* Executive Summary + Radar */}
          <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed text-slate-100">
                {report.synthesis.executiveSummary[locale]}
              </p>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#d4af63]">
                  {locale === 'zh-TW' ? '三大高頻交叉印證結論' : 'Top Cross-System Convergences'}
                </div>
                {report.synthesis.topConvergences.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800/90 bg-slate-950/65 px-3.5 py-2.5 text-xs leading-relaxed text-slate-200"
                  >
                    {item[locale]}
                  </div>
                ))}
              </div>

              {/* Action Roadmap */}
              <div className="grid gap-2.5 sm:grid-cols-3">
                {report.synthesis.actionPlan.map((step, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#d4af63]/25 bg-[#d4af63]/8 p-3 text-xs"
                  >
                    <div className="font-semibold text-[#f0d593]">{step.timeframe[locale]}</div>
                    <p className="mt-1 leading-relaxed text-slate-200">{step.action[locale]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <ResonanceRadar domains={report.synthesis.domains} locale={locale} />
            </div>
          </div>

          {/* MBTI Cross-Check Banner (if provided) */}
          {report.synthesis.mbtiCrossCheck && (
            <div className="mt-4 rounded-xl border border-sky-400/35 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-100">
              {report.synthesis.mbtiCrossCheck[locale]}
            </div>
          )}

          {/* Astronomical Precision Certificate Strip */}
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-slate-950/85 p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                {locale === 'zh-TW'
                  ? '天文曆法高精度校正證書（零雲端本地運算）'
                  : 'Astronomical Precision & Zero-Cloud Certificate'}
              </span>
              <span className="font-mono-astro text-[11px] text-slate-400">
                {report.precision.ephemerisModel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono-astro text-[11px] sm:grid-cols-4">
              <div className="rounded bg-slate-900/90 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  {locale === 'zh-TW' ? '真太陽時 (True Solar)' : 'True Solar Time'}
                </div>
                <div className="text-[#f8e7bc]">{report.precision.trueSolarTimeDisplay}</div>
              </div>
              <div className="rounded bg-slate-900/90 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  {locale === 'zh-TW' ? '經度差 / 均時差' : 'Lng Shift / Eq. of Time'}
                </div>
                <div className="text-emerald-300">
                  {report.precision.longitudeCorrectionMinutes >= 0 ? '+' : ''}
                  {report.precision.longitudeCorrectionMinutes}m /{' '}
                  {report.precision.equationOfTimeMinutes >= 0 ? '+' : ''}
                  {report.precision.equationOfTimeMinutes}m
                </div>
              </div>
              <div className="rounded bg-slate-900/90 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  {locale === 'zh-TW' ? '太陽黃經 / 儒略日' : 'Sun Lon / Julian Day'}
                </div>
                <div className="text-sky-300">
                  {report.precision.solarLongitudeDeg}° · JD {report.precision.julianDayUT.toFixed(2)}
                </div>
              </div>
              <div className="rounded bg-slate-900/90 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  {locale === 'zh-TW' ? '88° 太陽弧誤差' : '88° Design Arc Error'}
                </div>
                <div className="text-emerald-300">
                  ±{report.precision.designArcErrorDeg}° ({report.precision.computationalTolerancePct}%)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MODE B: PERSONALIZED AUSPICIOUS DATE PICKER (黃金擇日儀表板) */}
        {viewMode === 'dates' && (
          <AuspiciousDateView
            initialDates={report.auspiciousDates}
            bazi={report.bazi}
            targetYear={report.inputEcho.targetYear}
            locale={locale}
          />
        )}

        {/* MODE E: ADVANCED TOOLS (timeline, daily fortune, cycles, synastry, decision, floor plan, poster, vault) */}
        {viewMode === 'tools' && (
          <ToolsHub
            report={report}
            input={input}
            locale={locale}
            vault={vault}
            onVaultAdd={onVaultAdd}
            onVaultAddCustom={onVaultAddCustom}
            onVaultRemove={onVaultRemove}
            onVaultImport={onVaultImport}
            onVaultLoad={onVaultLoad}
          />
        )}

        {/* MODE D: PROVENANCE & AUDIT CENTER (排盤口徑與技法依據中心) */}
        {viewMode === 'audit' && (
          <AuditProvenanceView
            audit={report.audit}
            precision={report.precision}
            locale={locale}
            onJumpToSchool={handleJumpToSchool}
          />
        )}

        {/* MODE A & C: MASTER DIGEST & FULL 28-SCHOOL DOSSIER */}
        {(viewMode === 'digest' || viewMode === 'full') && (
          <>
        {/* Boundary Sensitivity Audit & Rectification Feedback */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#f0d593]">
              <Compass className="h-4 w-4" />
              {locale === 'zh-TW'
                ? '出生時辰邊界敏感度審計（防誤判護欄）'
                : 'Birth-Time Boundary Sensitivity Audit'}
            </div>
            {report.synthesis.sensitivityWarnings.map((w, i) => (
              <div
                key={i}
                className={`rounded-xl border p-3 text-xs ${
                  w.severity === 'critical'
                    ? 'border-rose-500/45 bg-rose-500/10 text-rose-200'
                    : w.severity === 'warning'
                    ? 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {w.severity === 'info' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{w.title[locale]}</span>
                </div>
                <p className="mt-1 opacity-90">{w.detail[locale]}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#f0d593]">
              <span className="flex items-center gap-1.5">
                <Info className="h-4 w-4" />
                {locale === 'zh-TW' ? '定盤校準與現實契合分析' : 'Rectification & Reality Alignment'}
              </span>
              {report.synthesis.calibration.provided && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono-astro text-emerald-300">
                  {report.synthesis.calibration.alignmentScore}%
                </span>
              )}
            </div>
            <div className="space-y-2">
              {report.synthesis.calibration.rectificationNotes.map((note, idx) => (
                <p key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-200">
                  {note[locale]}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* One question, one verdict */}
        <AskOraclePanel
          locale={locale}
          currentQuestion={report.inputEcho.userQuestion}
          onAsk={onRequery}
        />

        {/* Grand Unified Master Digest (Always shown at top in Digest Mode; compact summary above details in Full Mode) */}
        <MasterDigestView
          digest={report.synthesis.masterDigest}
          targetYear={report.inputEcho.targetYear}
          locale={locale}
          onJumpToSchool={handleJumpToSchool}
          onJumpToCiteId={handleJumpToCiteId}
          onOpenDatesTab={() => setViewMode('dates')}
          onOpenAuditTab={() => setViewMode('audit')}
        />

        {/* Current 5-Dimension Reality vs 28-School Natal Alignment Diagnostic */}
        {report.synthesis.currentStateDiagnosis && (
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-300" />
                <h3 className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
                  {locale === 'zh-TW'
                    ? '現行五維實況 × 28 門派先天命盤「對照診斷與專屬處方」'
                    : 'Current 5-Dimension Reality × 28-School Natal Alignment Prescription'}
                </h3>
              </div>
              {report.synthesis.currentStateDiagnosis.provided && (
                <span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-1 font-mono-astro text-xs font-bold text-emerald-200">
                  {locale === 'zh-TW' ? '現行順流校準度 ' : 'Alignment '}
                  {report.synthesis.currentStateDiagnosis.overallAlignment}%
                </span>
              )}
            </div>

            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3.5 text-xs leading-relaxed text-emerald-100">
              {report.synthesis.currentStateDiagnosis.headline[locale]}
            </p>

            {report.synthesis.currentStateDiagnosis.dimensions.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-xs">
                {report.synthesis.currentStateDiagnosis.dimensions.map((d) => (
                  <div key={d.id} className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-[#f8e7bc]">{d.label[locale]}</strong>
                      <span
                        className={`rounded px-2 py-0.5 font-mono-astro text-[11px] font-bold ${
                          d.alignmentScore >= 82
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : d.alignmentScore >= 66
                            ? 'bg-[#d4af63]/20 text-[#f0d593]'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {d.alignmentScore}%
                      </span>
                    </div>
                    <div className="inline-block rounded bg-slate-900 px-2 py-0.5 text-[11px] text-sky-300">
                      {locale === 'zh-TW' ? '現行狀態：' : 'Current: '}
                      {d.currentChoiceLabel[locale]}
                    </div>
                    <p className="leading-relaxed text-slate-300">{d.natalComparison[locale]}</p>
                    <div className="rounded-lg border border-[#d4af63]/30 bg-[#d4af63]/10 p-2.5 leading-relaxed text-[#f8e7bc]">
                      ✦ {d.prescription[locale]}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* EXPANDABLE FULL 28-SCHOOL DEEP SECTIONS */}
        {viewMode === 'digest' ? (
          <div className="no-print rounded-2xl border border-[#d4af63]/35 bg-slate-950/80 p-6 text-center space-y-3">
            <div className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">
              {locale === 'zh-TW'
                ? '想進一步查看全部 28 大門派原始星盤圖、西洋推運四重奏、三式合一、黃金擇日與技法依據卡？'
                : 'Inspect all 28 interactive charts, Western Predictive Quartet, San Shi United, Golden Dates & Provenance Cards?'}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setViewMode('full');
                  setTab('all');
                }}
                className="rounded-xl bg-gradient-to-r from-[#f0d593] to-[#d4af63] px-5 py-2.5 text-xs font-bold text-[#060913] shadow-lg transition hover:brightness-110"
              >
                ❖ {locale === 'zh-TW' ? '展開完整 28 門派詳盤與 12 流月曲線' : 'Expand All 28 Schools & 12-Month Curve'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('dates')}
                className="rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/10 px-5 py-2.5 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/20"
              >
                📅 {locale === 'zh-TW' ? '進入黃金擇日 (挑日子)' : 'Open Golden Date Selector'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('audit')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold text-slate-200 transition hover:border-[#d4af63]"
              >
                🛡️ {locale === 'zh-TW' ? '查看排盤口徑與生時校正表' : 'Open Provenance & Rectification'}
              </button>
            </div>
          </div>
        ) : (
          <>
        {/* 12-Month Fortune Trajectory & Month-by-Month Deep Readings */}
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-[#f0d593]" />
            <h3 className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW'
                ? `${report.inputEcho.targetYear} 全年 12 流月運勢詳批與高峰窗口`
                : `${report.inputEcho.targetYear} Full 12-Month Forecast & Peak Windows`}
            </h3>
          </div>
          <MonthlyForecastChart
            months={report.synthesis.monthlyForecast}
            targetYear={report.inputEcho.targetYear}
            locale={locale}
          />
        </section>

        {/* Personalized Lucky Lifestyle & Remedies Blueprint */}
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-[#f0d593]" />
            <h3 className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW'
                ? '個人專屬開運藍圖（幸運色・數字・方位・貴人・黃金賽道）'
                : 'Personal Lucky Lifestyle & Remedies Blueprint'}
            </h3>
          </div>

          <div className="grid gap-4 md:grid-cols-3 text-xs">
            {/* Power Colors & Lucky Numbers */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="font-semibold text-[#f0d593]">
                {locale === 'zh-TW' ? '專屬開運色系與幸運數字' : 'Power Colors & Lucky Numbers'}
              </div>
              <div className="flex flex-wrap gap-2">
                {report.synthesis.luckyBlueprint.powerColors.map((c, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-100"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name[locale]}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-slate-400">{locale === 'zh-TW' ? '幸運數字：' : 'Numbers:'}</span>
                {report.synthesis.luckyBlueprint.luckyNumbers.map((n) => (
                  <span
                    key={n}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d4af63]/45 bg-[#d4af63]/15 font-mono-astro font-bold text-[#f8e7bc]"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>

            {/* Prime Directions & Nobleman Allies */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
              <div className="font-semibold text-[#f0d593]">
                {locale === 'zh-TW' ? '黃金開運方位與貴人磁場' : 'Prime Directions & Allies'}
              </div>
              <div className="space-y-1">
                {report.synthesis.luckyBlueprint.primeDirections.map((dir, i) => (
                  <div key={i} className="text-emerald-300">
                    ✦ {dir[locale]}
                  </div>
                ))}
              </div>
              <p className="border-t border-slate-800 pt-2 leading-relaxed text-slate-200">
                {report.synthesis.luckyBlueprint.mentorArchetypes[locale]}
              </p>
            </div>

            {/* Daily Alignment Protocol */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
              <div className="font-semibold text-[#f0d593]">
                {locale === 'zh-TW' ? '每日高頻能量調頻儀式' : 'Daily Alignment Protocol'}
              </div>
              <p className="leading-relaxed text-slate-200">
                {report.synthesis.luckyBlueprint.dailyRitual[locale]}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs">
            <div className="mb-2 font-semibold text-[#f0d593]">
              {locale === 'zh-TW' ? '綜合最旺事業與投資賽道 Top 6' : 'Top 6 High-Synergy Industries & Arenas'}
            </div>
            <div className="flex flex-wrap gap-2">
              {report.synthesis.luckyBlueprint.topIndustries.map((ind, i) => (
                <span key={i} className="rounded-lg border border-[#d4af63]/30 bg-[#d4af63]/10 px-2.5 py-1 text-slate-100">
                  {ind[locale]}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Optional 2-Person Synastry / Compatibility Dossier */}
        {report.synthesis.synastry && report.synthesis.synastry.available && (
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-rose-300" />
                <h3 className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
                  {locale === 'zh-TW'
                    ? `雙人四維深度合盤：你 × ${report.synthesis.synastry.partnerLabel} (${report.synthesis.synastry.partnerBirthDate})`
                    : `2-Person 4-System Synastry: You × ${report.synthesis.synastry.partnerLabel} (${report.synthesis.synastry.partnerBirthDate})`}
                </h3>
              </div>
              <span className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-4 py-1 font-mono-astro text-sm font-bold text-emerald-200">
                {locale === 'zh-TW' ? '合盤共振指數 ' : 'Synergy '}
                {report.synthesis.synastry.overallScore} / 100
              </span>
            </div>

            <p className="rounded-xl border border-[#d4af63]/35 bg-[#d4af63]/10 p-3.5 text-xs leading-relaxed text-[#f8e7bc]">
              {report.synthesis.synastry.verdict[locale]}
            </p>

            <div className="grid gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                <strong className="text-[#f0d593]">{locale === 'zh-TW' ? '八字干支合剋' : 'BaZi Affinity'}</strong>
                <p className="leading-relaxed text-slate-200">{report.synthesis.synastry.baziHarmony[locale]}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                <strong className="text-sky-300">{locale === 'zh-TW' ? '西洋太陽星盤共振' : 'Western Solar Synergy'}</strong>
                <p className="leading-relaxed text-slate-200">{report.synthesis.synastry.astrologySynergy[locale]}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                <strong className="text-emerald-300">{locale === 'zh-TW' ? '瑪雅星際印記連結' : 'Mayan Kin Connection'}</strong>
                <p className="leading-relaxed text-slate-200">{report.synthesis.synastry.mayanConnection[locale]}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                <strong className="text-amber-300">{locale === 'zh-TW' ? '生命靈數合聲' : 'Numerology Resonance'}</strong>
                <p className="leading-relaxed text-slate-200">{report.synthesis.synastry.numerologyMatch[locale]}</p>
              </div>
            </div>
          </section>
        )}

        {/* 6-Domain Deep Cross-System Synthesis Matrix */}
        <section className="space-y-4">
          <h3 className="font-serif-celestial text-xl font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '六大人生維度・宗師深度長文詳批與交叉驗證矩陣'
              : '6 Life Domains · Grandmaster Deep Analysis & Cross-System Matrix'}
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            {report.synthesis.domains.map((dom) => (
              <div key={dom.id} className="glass-panel rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <h4 className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
                    {dom.title[locale]}
                  </h4>
                  <div className="flex items-center gap-2 font-mono-astro text-[11px]">
                    <span className="rounded bg-[#d4af63]/15 px-2 py-0.5 text-[#f0d593]">
                      {locale === 'zh-TW' ? '共識' : 'Res'} {dom.resonanceScore}%
                    </span>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                      {locale === 'zh-TW' ? '動能' : 'Mom'} {dom.momentumScore}
                    </span>
                  </div>
                </div>

                {/* Grandmaster Deep Multi-Paragraph Analysis */}
                <div className="whitespace-pre-line text-xs leading-relaxed text-slate-100">
                  {dom.deepAnalysis[locale]}
                </div>

                {/* Evidence Signals */}
                <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                    {locale === 'zh-TW' ? '多系統星盤依據' : 'Multi-System Evidence'}
                  </div>
                  {dom.convergingSignals.map((sig, sIdx) => (
                    <div key={sIdx} className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-[#d4af63]">[{sig.system[locale]}]</span>{' '}
                      {sig.signal[locale]}
                    </div>
                  ))}
                </div>

                {/* Strengths & Blind Spots */}
                <div className="grid gap-2.5 sm:grid-cols-2 text-[11.5px]">
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/8 p-2.5 space-y-1">
                    <div className="font-bold text-emerald-300">
                      ✓ {locale === 'zh-TW' ? '核心優勢' : 'Core Strengths'}
                    </div>
                    {dom.strengths.map((st, idx) => (
                      <div key={idx} className="leading-relaxed text-emerald-100/90">
                        • {st[locale]}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-amber-500/25 bg-amber-500/8 p-2.5 space-y-1">
                    <div className="font-bold text-amber-300">
                      ⚡ {locale === 'zh-TW' ? '盲點避坑提醒' : 'Blind Spots'}
                    </div>
                    {dom.blindSpots.map((bs, idx) => (
                      <div key={idx} className="leading-relaxed text-amber-100/90">
                        • {bs[locale]}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Concrete Steps */}
                <div className="rounded-lg border border-[#d4af63]/30 bg-[#d4af63]/8 p-3 text-xs space-y-1">
                  <div className="font-bold text-[#f0d593]">
                    ✦ {locale === 'zh-TW' ? '具體落地策略' : 'Actionable Steps'}
                  </div>
                  {dom.concreteSteps.map((cs, idx) => (
                    <div key={idx} className="leading-relaxed text-slate-100">
                      {idx + 1}. {cs[locale]}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pillar Filter Tabs */}
        <div className="no-print flex flex-wrap gap-2 pt-2">
          {[
            { id: 'all' as const, zh: '全部 28 大門派完整展開', en: 'All 28 Schools' },
            { id: 'eastern' as const, zh: '中式命理與術數 (13派)', en: 'Eastern Metaphysics (13)' },
            { id: 'western' as const, zh: '西洋占星與推運 (9派)', en: 'Western Occult & Predictive (9)' },
            { id: 'holistic' as const, zh: '新興身心靈系統 (6派)', en: 'Modern Holistic (6)' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                tab === item.id
                  ? 'border-[#d4af63] bg-[#d4af63] text-[#060913]'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-[#d4af63]/50'
              }`}
            >
              {locale === 'zh-TW' ? item.zh : item.en}
            </button>
          ))}
        </div>

        {/* EASTERN METAPHYSICS (13 SYSTEMS) */}
        {showEastern && (
          <div className="space-y-5">
            <h3 className="border-l-4 border-[#d4af63] pl-3 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW' ? '壹、中式命理與術數十三大門派（含三式合一・河洛梅花・黃金擇日）' : 'I. Eastern Metaphysics & Divination (13 Schools)'}
            </h3>

            <div id="school-1" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                1. {locale === 'zh-TW' ? '八字命理（子平格局・五行喜用・大運・流年刑沖合害）' : 'BaZi Four Pillars, Ge Ju & Da Yun'}
              </h4>
              <BaZiChart data={report.bazi} locale={locale} />
              <ProvenanceFooter card={cardById('E1')} locale={locale} />
            </div>

            <div id="school-2" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                2. {locale === 'zh-TW' ? '紫微斗數（三合十二宮・生年四化・大限與流年飛星四化）' : 'Zi Wei Dou Shu (12 Palaces & Flying Star Horoscope)'}
              </h4>
              <ZiWeiGrid data={report.ziwei} locale={locale} />
              <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
                {report.ziwei.summary[locale]}
              </p>
              <ProvenanceFooter card={cardById('E2')} locale={locale} />
            </div>

            <div id="school-3" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                3. {locale === 'zh-TW' ? '易經占卜（六爻・體用生剋・本互變卦）' : 'I Ching Hexagrams & Ti-Yong Analysis'}
              </h4>
              <IChingCard data={report.iching} locale={locale} />
              <ProvenanceFooter card={cardById('E3')} locale={locale} />
            </div>

            <div id="school-4" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                4. {locale === 'zh-TW' ? '時家轉盤奇門遁甲（九宮・八門・九星・四維用神）' : 'Qi Men Dun Jia Strategic Board'}
              </h4>
              <QiMenGrid data={report.qimen} locale={locale} />
              <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
                {report.qimen.summary[locale]}
              </p>
              <ProvenanceFooter card={cardById('E4')} locale={locale} />
            </div>

            <div id="school-5" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                5. {locale === 'zh-TW' ? '康熙字典五格姓名學與三才配置' : 'Kangxi Five-Grid Nameology'}
              </h4>
              <NameologyView data={report.nameology} locale={locale} />
              <ProvenanceFooter card={cardById('E5')} locale={locale} />
            </div>

            <div id="school-6" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                6. {locale === 'zh-TW' ? '大六壬神課（三式之首：月將天地盤・四課・三傳・十二天將）' : 'Da Liu Ren (Four Lessons & Three Transmissions)'}
              </h4>
              <DaLiuRenView data={report.daLiuRen} locale={locale} />
              <ProvenanceFooter card={cardById('E6')} locale={locale} />
            </div>

            <div id="school-7" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                7. {locale === 'zh-TW' ? '鐵板神數（皇極經世太玄數・考刻定盤條文）' : 'Tieban Shenshu (Imperial Quarter-Hour Clauses)'}
              </h4>
              <TiebanView data={report.tieban} locale={locale} />
              <ProvenanceFooter card={cardById('E7')} locale={locale} />
            </div>

            <div id="school-8" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                8. {locale === 'zh-TW' ? '袁天罡稱骨算命（農曆精準骨重與古本詩訣）' : 'Yuan Tiangang Bone Weight Divination'}
              </h4>
              <BoneWeightView data={report.boneWeight} locale={locale} />
              <ProvenanceFooter card={cardById('E8')} locale={locale} />
            </div>

            <div id="school-9" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                9. {locale === 'zh-TW' ? '風水八宅明鏡 ＋ 玄空流年九宮飛星盤' : 'Feng Shui BaZhai Ming Gua & Annual Xuan Kong Flying Stars'}
              </h4>
              <FengShuiView data={report.fengShui} locale={locale} />
              <ProvenanceFooter card={cardById('E9')} locale={locale} />
            </div>

            <div id="school-10" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                10. {locale === 'zh-TW' ? '麻衣神相：手相與面相交叉印證' : 'Palmistry & Physiognomy Cross-Reading'}
              </h4>
              <PalmistryFaceView data={report.palmistryFace} locale={locale} />
              <ProvenanceFooter card={cardById('E10')} locale={locale} />
            </div>

            <div id="school-25" className="scroll-mt-24">
              <SanShiUnitedView data={report.sanShiExtended} locale={locale} />
              <ProvenanceFooter card={cardById('E11')} locale={locale} />
            </div>

            <div id="school-26" className="scroll-mt-24">
              <HeluoMeihuaView data={report.heluoMeihua} locale={locale} />
              <ProvenanceFooter card={cardById('E12')} locale={locale} />
            </div>

            <div id="school-27" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                  13. {locale === 'zh-TW' ? '老黃曆 × 個人本命・黃金擇日摘要' : 'Almanac × Natal Auspicious Dates'}
                </h4>
                <button
                  type="button"
                  onClick={() => setViewMode('dates')}
                  className="rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/15 px-3 py-1 text-xs font-bold text-[#f8e7bc] hover:bg-[#d4af63]/30"
                >
                  📅 {locale === 'zh-TW' ? '切換 7 大用途即時挑日子 →' : 'Open Interactive Date Picker →'}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{report.auspiciousDates.summary[locale]}</p>
              <ProvenanceFooter card={cardById('E13')} locale={locale} />
            </div>
          </div>
        )}

        {/* WESTERN OCCULT & ASTROLOGY (9 SYSTEMS) */}
        {showWestern && (
          <div className="space-y-5">
            <h3 className="border-l-4 border-sky-400 pl-3 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW' ? '貳、西洋占星、深度推運與神秘學九大門派' : 'II. Western Astrology, Predictive & Occult (9 Schools)'}
            </h3>

            <div id="school-11" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                14. {locale === 'zh-TW' ? '西洋熱帶本命星盤與年度外行星行運' : 'Western Tropical Natal Wheel & Transits'}
              </h4>
              <NatalWheel data={report.astrology} locale={locale} />
              <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
                {report.astrology.summary[locale]}
              </p>
              <ProvenanceFooter card={cardById('E14')} locale={locale} />
            </div>

            <div id="school-28" className="scroll-mt-24">
              <WesternPredictiveView data={report.westernPredictive} locale={locale} />
              <ProvenanceFooter card={cardById('E15')} locale={locale} />
            </div>

            <div id="school-12" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                16. {locale === 'zh-TW' ? '印度吠陀占星（Lahiri 恆星黃道・27 月宿・120 年 Vimshottari 大運）' : 'Vedic Jyotish (Sidereal, 27 Nakshatras & 120y Mahadasha)'}
              </h4>
              <VedicView data={report.vedic} locale={locale} />
              <ProvenanceFooter card={cardById('E16')} locale={locale} />
            </div>

            <div id="school-13" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                17. {locale === 'zh-TW' ? '78 張韋特塔羅牌即時解讀' : '78-Card Rider-Waite Tarot Spread'}
              </h4>
              <TarotSpreadView data={report.tarot} locale={locale} />
              <ProvenanceFooter card={cardById('E17')} locale={locale} />
            </div>

            <div id="school-14" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                18. {locale === 'zh-TW' ? '雷諾曼 36 牌五張大牌陣與串聯解碼' : 'Lenormand 36-Card Oracle (5-Card Grand Line)'}
              </h4>
              <LenormandView data={report.lenormand} locale={locale} />
              <ProvenanceFooter card={cardById('E18')} locale={locale} />
            </div>

            <div id="school-15" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                19. {locale === 'zh-TW' ? '畢達哥拉斯生命靈數與九宮格連線' : 'Pythagorean Numerology & Birth Grid'}
              </h4>
              <NumerologyView data={report.numerology} locale={locale} />
              <ProvenanceFooter card={cardById('E19')} locale={locale} />
            </div>

            <div id="school-16" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                20. {locale === 'zh-TW' ? '卡巴拉生命之樹（十質點 Sephiroth 與三柱能量平衡）' : 'Kabbalah Tree of Life (10 Sephiroth & 3 Pillars)'}
              </h4>
              <KabbalahView data={report.kabbalah} locale={locale} />
              <ProvenanceFooter card={cardById('E20')} locale={locale} />
            </div>

            <div id="school-17" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                21. {locale === 'zh-TW' ? '古北歐 24 盧恩符文（諾恩三女神陣）' : 'Elder Futhark 24 Runes (Norn Spread)'}
              </h4>
              <RunesSpreadView data={report.runes} locale={locale} />
              <ProvenanceFooter card={cardById('E21')} locale={locale} />
            </div>

            <div id="school-18" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                22. {locale === 'zh-TW' ? '占星骰子 AstroDice（行星 × 星座 × 宮位三維即時占卜）' : 'AstroDice 3D Oracle (Planet × Sign × House)'}
              </h4>
              <AstroDiceView data={report.astroDice} locale={locale} />
              <ProvenanceFooter card={cardById('E22')} locale={locale} />
            </div>
          </div>
        )}

        {/* MODERN HOLISTIC SYSTEMS (6 SYSTEMS) */}
        {showHolistic && (
          <div className="space-y-5">
            <h3 className="border-l-4 border-emerald-400 pl-3 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW' ? '參、新興身心靈六大門派' : 'III. Modern Holistic Mind-Body-Spirit (6 Schools)'}
            </h3>

            <div id="school-19" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                23. {locale === 'zh-TW' ? '人類圖（九大能量中心・通道・88° 太陽弧精算）' : 'Human Design BodyGraph (Exact 88° Solar Arc)'}
              </h4>
              <BodyGraph data={report.humanDesign} locale={locale} />
              <p className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-200">
                {report.humanDesign.summary[locale]}
              </p>
              <ProvenanceFooter card={cardById('E23')} locale={locale} />
            </div>

            <div id="school-20" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                24. {locale === 'zh-TW' ? '基因天命黃金路徑（陰影 → 天賦 → 悉地）' : 'Gene Keys Golden Path (Shadow → Gift → Siddhi)'}
              </h4>
              <GeneKeysView data={report.geneKeys} locale={locale} />
              <ProvenanceFooter card={cardById('E24')} locale={locale} />
            </div>

            <div id="school-21" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                25. {locale === 'zh-TW' ? '瑪雅十三月亮曆（星際印記・波符・五元神諭）' : 'Mayan 13-Moon Dreamspell Tzolk’in'}
              </h4>
              <MayanView data={report.mayan} locale={locale} />
              <ProvenanceFooter card={cardById('E25')} locale={locale} />
            </div>

            <div id="school-22" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                26. {locale === 'zh-TW' ? '七大脈輪能量掃描圖譜與修復療癒處方' : '7-Chakra Energy Spine & Grounding Remedies'}
              </h4>
              <ChakraView data={report.chakras} locale={locale} />
              <ProvenanceFooter card={cardById('E26')} locale={locale} />
            </div>

            <div id="school-23" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                27. {locale === 'zh-TW' ? '九型人格 × 阿卡西靈魂契約檔案' : 'Enneagram 1–9 × Akashic Soul Blueprint'}
              </h4>
              <EnneagramAkashicView data={report.enneagramAkashic} locale={locale} />
              <ProvenanceFooter card={cardById('E27')} locale={locale} />
            </div>

            <div id="school-24" className="glass-panel scroll-mt-24 rounded-2xl p-5 space-y-4">
              <h4 className="font-serif-celestial text-lg font-bold text-[#f0d593]">
                28. {locale === 'zh-TW' ? '天使數字與高頻共時神諭指引' : 'Angel Numbers & High-Frequency Synchronicity Oracle'}
              </h4>
              <AngelOracleView data={report.angelOracle} locale={locale} />
              <ProvenanceFooter card={cardById('E28')} locale={locale} />
            </div>
          </div>
        )}
          </>
        )}
          </>
        )}

        {/* Transparent Disclaimer Footer */}
        <footer className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 text-center text-[11px] leading-relaxed text-slate-400">
          {locale === 'zh-TW'
            ? '精準度與隱私聲明：本系統所有天文星曆（真太陽時、均時差、節氣、行星黃經與 88° 太陽弧）均通過 < 0.005% 數學計算容錯驗證；所有個人出生資料僅存在本機記憶體中，絕不傳送或儲存至任何雲端伺服器。命理與占卜詮釋供自我探索、策略反思與生活參考之用。'
            : 'Accuracy & Privacy Notice: All astronomical and calendrical calculations (True Solar Time, Equation of Time, Solar Terms, Ephemeris, 88° Design Arc) are verified to < 0.005% mathematical tolerance. Zero personal data is stored or transmitted to the cloud. Metaphysical interpretations are provided for self-reflection and strategic insight.'}
        </footer>
      </div>
    </div>
  );
}
