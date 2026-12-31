'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { VaultProfile } from '@/lib/vault';
import { LifeTimelinePanel } from './LifeTimelinePanel';
import { DailyFortunePanel } from './DailyFortunePanel';
import { BioCyclesPanel } from './BioCyclesPanel';
import { SynastryPanel } from './SynastryPanel';
import { DecisionPanel } from './DecisionPanel';
import { FloorPlanPanel } from './FloorPlanPanel';
import { PosterPanel } from './PosterPanel';
import { VaultPanel } from './VaultPanel';

export type ToolId = 'timeline' | 'daily' | 'bio' | 'synastry' | 'decision' | 'floorplan' | 'poster' | 'vault';

export const TOOLS: { id: ToolId; emoji: string; zh: string; en: string; dzh: string; den: string }[] = [
  { id: 'timeline', emoji: '🧭', zh: '流年大事紀', en: 'Life Timeline', dzh: '0–90 歲互動時間軸＋用你的大事校準', den: '0–90 timeline + calibrate with your events' },
  { id: 'daily', emoji: '📆', zh: '每日運勢日曆', en: 'Daily Fortune', dzh: '今日運勢、整年熱力圖、匯出 .ics', den: 'Today, full-year heatmap, .ics export' },
  { id: 'bio', emoji: '🌊', zh: '能量週期圖', en: 'Energy Cycles', dzh: '體力／情緒／專注＋月亮＋行運壓力', den: 'Body/mood/focus + Moon + transit pressure' },
  { id: 'synastry', emoji: '💞', zh: '雙人合盤', en: 'Synastry', dzh: '疊圖、相位連線、雷達與關係吉日', den: 'Bi-wheel, aspects, radar & couple dates' },
  { id: 'decision', emoji: '⚖️', zh: '決策模擬器', en: 'Decision Sim', dzh: 'A／B 兩選項各自起局並排比較', den: 'Cast two options and compare' },
  { id: 'floorplan', emoji: '🏠', zh: '風水平面圖', en: 'Floor Plan', dzh: '上傳平面圖疊上八宅與流年飛星', den: 'Overlay BaZhai & Flying Stars' },
  { id: 'poster', emoji: '🖼️', zh: '分享海報', en: 'Poster', dzh: '五行光環海報，可隱藏出生資料', den: 'Aura poster, birth data hidden' },
  { id: 'vault', emoji: '🔐', zh: '多人檔案庫', en: 'Vault', dzh: '多份命盤、密碼加密匯出入、比較', den: 'Multi-profile, encrypted export, compare' },
];

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  vault: VaultProfile[];
  onVaultAdd: (name: string) => void;
  onVaultRemove: (id: string) => void;
  onVaultImport: (profiles: VaultProfile[]) => void;
  onVaultLoad: (p: VaultProfile) => void;
}

export function ToolsHub({ report, input, locale, vault, onVaultAdd, onVaultRemove, onVaultImport, onVaultLoad }: Props) {
  const zh = locale === 'zh-TW';
  const [tool, setTool] = useState<ToolId>('timeline');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onTool = (e: Event) => {
      const id = (e as CustomEvent<ToolId>).detail;
      if (TOOLS.some((t) => t.id === id)) setTool(id);
    };
    window.addEventListener('co:tool', onTool);
    return () => window.removeEventListener('co:tool', onTool);
  }, []);

  const active = TOOLS.find((t) => t.id === tool)!;

  return (
    <div ref={rootRef} className="scroll-mt-20 space-y-5">
      <div className="glass-panel rounded-2xl p-3 sm:p-4">
        <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-8">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`card-lift flex min-w-[104px] shrink-0 flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition sm:min-w-0 ${
                tool === t.id ? 'border-[#d4af63] bg-[#d4af63]/18 shadow-[0_0_18px_rgba(212,175,99,0.2)]' : 'border-slate-800 bg-slate-950/70 hover:border-[#d4af63]/50'
              }`}
            >
              <span className="text-xl">{t.emoji}</span>
              <span className={`text-[11.5px] font-bold ${tool === t.id ? 'text-[#f8e7bc]' : 'text-slate-200'}`}>{zh ? t.zh : t.en}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 px-1 text-[11px] text-slate-400">
          {active.emoji} {zh ? active.dzh : active.den}
        </p>
      </div>

      <div key={tool} className="step-enter">
        {tool === 'timeline' && <LifeTimelinePanel report={report} locale={locale} />}
        {tool === 'daily' && <DailyFortunePanel report={report} locale={locale} />}
        {tool === 'bio' && <BioCyclesPanel report={report} locale={locale} />}
        {tool === 'synastry' && <SynastryPanel report={report} input={input} locale={locale} />}
        {tool === 'decision' && <DecisionPanel report={report} input={input} locale={locale} />}
        {tool === 'floorplan' && <FloorPlanPanel report={report} locale={locale} />}
        {tool === 'poster' && <PosterPanel report={report} locale={locale} />}
        {tool === 'vault' && (
          <VaultPanel
            input={input}
            locale={locale}
            vault={vault}
            onAdd={onVaultAdd}
            onRemove={onVaultRemove}
            onImport={onVaultImport}
            onLoad={onVaultLoad}
          />
        )}
      </div>
    </div>
  );
}
