'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { VaultProfile } from '@/lib/vault';
import { UserLifeEvent } from '@/lib/engines/lifeTimeline';
import { PartnerSpec } from '@/lib/engines/synastryVisual';
import { FamilyMemberInput } from '@/lib/engines/familyGraph';
import { LifeTimelinePanel } from './LifeTimelinePanel';
import { DailyFortunePanel } from './DailyFortunePanel';
import { BioCyclesPanel } from './BioCyclesPanel';
import { SynastryPanel } from './SynastryPanel';
import { FamilyGraphPanel } from './FamilyGraphPanel';
import { DecisionPanel } from './DecisionPanel';
import { FloorPlanPanel } from './FloorPlanPanel';
import { PosterPanel, PosterTemplate } from './PosterPanel';
import { VaultPanel } from './VaultPanel';

export type ToolId =
  | 'timeline'
  | 'daily'
  | 'bio'
  | 'synastry'
  | 'family'
  | 'decision'
  | 'floorplan'
  | 'poster'
  | 'vault';

export const TOOLS: { id: ToolId; emoji: string; zh: string; en: string; dzh: string; den: string }[] = [
  { id: 'timeline', emoji: '🧭', zh: '流年大事紀', en: 'Life Timeline', dzh: '0–90 歲互動時間軸＋過往大事校準＋流年海報', den: '0–90 timeline, calibration & poster' },
  { id: 'daily', emoji: '📆', zh: '每日運勢日曆', en: 'Daily Fortune', dzh: '今日運勢、整年熱力圖、匯出 .ics', den: 'Today, full-year heatmap, .ics export' },
  { id: 'bio', emoji: '🌊', zh: '能量週期圖', en: 'Energy Cycles', dzh: '體力／情緒／專注＋月亮＋行運壓力', den: 'Body/mood/focus + Moon + transit pressure' },
  { id: 'synastry', emoji: '💞', zh: '雙人合盤', en: 'Synastry', dzh: '互動動畫疊圖、相位導覽、雷達與關係吉日', den: 'Animated bi-wheel, aspect tour & couple dates' },
  { id: 'family', emoji: '👨‍👩‍👧‍👦', zh: '家人關係圖', en: 'Family Graph', dzh: '多人星座關係網、五行生克箭頭與家庭能量平衡', den: 'Multi-person constellation, BaZi flow & balance' },
  { id: 'decision', emoji: '⚖️', zh: '決策模擬器', en: 'Decision Sim', dzh: 'A／B 兩選項各自起局並排比較', den: 'Cast two options and compare' },
  { id: 'floorplan', emoji: '🏠', zh: '風水平面圖', en: 'Floor Plan', dzh: '上傳平面圖疊上八宅與流年飛星', den: 'Overlay BaZhai & Flying Stars' },
  { id: 'poster', emoji: '🖼️', zh: '分享海報', en: 'Poster', dzh: '命盤總覽／流年大事紀 1080×1440 海報，預設隱藏個資', den: 'Overview & Life Timeline 1080×1440 posters' },
  { id: 'vault', emoji: '🔐', zh: '多人檔案庫', en: 'Vault', dzh: '多份命盤、密碼加密匯出入、比較', den: 'Multi-profile, encrypted export, compare' },
];

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  vault: VaultProfile[];
  onVaultAdd: (name: string) => void;
  onVaultAddCustom: (name: string, memberInput: PredictionInput) => void;
  onVaultRemove: (id: string) => void;
  onVaultImport: (profiles: VaultProfile[]) => void;
  onVaultLoad: (p: VaultProfile) => void;
}

export function ToolsHub({
  report,
  input,
  locale,
  vault,
  onVaultAdd,
  onVaultAddCustom,
  onVaultRemove,
  onVaultImport,
  onVaultLoad,
}: Props) {
  const zh = locale === 'zh-TW';
  const [tool, setTool] = useState<ToolId>('timeline');
  const [lifeEvents, setLifeEvents] = useState<UserLifeEvent[]>([]);
  const [focusYear, setFocusYear] = useState<number>(() => {
    const birthYear = parseInt(report.precision.resolvedGregorianDate.slice(0, 4), 10) || 1990;
    const target = report.inputEcho.targetYear || new Date().getFullYear();
    return Math.min(birthYear + 90, Math.max(birthYear, target));
  });
  const [posterTemplate, setPosterTemplate] = useState<PosterTemplate>('overview');
  const [synastryPartner, setSynastryPartner] = useState<PartnerSpec | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberInput[]>([]);
  const seenVaultIdsRef = useRef<Set<string>>(new Set());
  const rootRef = useRef<HTMLDivElement>(null);

  // Sync genuinely new Vault profiles (e.g., imported .covault or saved via VaultPanel) into Family Graph once, deduped by name+birthDate
  useEffect(() => {
    const fresh = vault.filter((v) => !seenVaultIdsRef.current.has(v.id));
    if (fresh.length === 0) return;
    fresh.forEach((v) => seenVaultIdsRef.current.add(v.id));
    const selfName = (input.chineseName || input.englishName || '').trim();
    setFamilyMembers((prev) => {
      const existingKeys = new Set([
        `${selfName}|${input.birthDate}`,
        ...prev.map((m) => `${m.name.trim()}|${m.birthDate}`),
      ]);
      const added: FamilyMemberInput[] = [];
      for (const v of fresh) {
        const key = `${v.name.trim()}|${v.input.birthDate}`;
        if (existingKeys.has(key)) continue;
        if (prev.length + added.length >= 7) break;
        existingKeys.add(key);
        added.push({
          id: `vault-${v.id}`,
          name: v.name,
          role: 'friend',
          birthDate: v.input.birthDate,
          birthTime: v.input.birthTime || '12:00',
          timeUnknown: Boolean(v.input.birthTimeUnknown),
          gender: v.input.gender,
        });
      }
      return added.length > 0 ? [...prev, ...added] : prev;
    });
  }, [vault, input.birthDate, input.chineseName, input.englishName]);

  // Reset timeline focus year when switching to a completely different birth chart
  useEffect(() => {
    const birthYear = parseInt(report.precision.resolvedGregorianDate.slice(0, 4), 10) || 1990;
    const target = report.inputEcho.targetYear || new Date().getFullYear();
    setFocusYear(Math.min(birthYear + 90, Math.max(birthYear, target)));
    setLifeEvents([]);
  }, [report.precision.resolvedGregorianDate, report.inputEcho.targetYear]);

  useEffect(() => {
    const t = setTimeout(() => rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onTool = (e: Event) => {
      const detail = (e as CustomEvent<ToolId | { tool: ToolId; posterTemplate?: PosterTemplate }>).detail;
      if (typeof detail === 'string') {
        if (TOOLS.some((t) => t.id === detail)) setTool(detail);
      } else if (detail && TOOLS.some((t) => t.id === detail.tool)) {
        if (detail.posterTemplate) setPosterTemplate(detail.posterTemplate);
        setTool(detail.tool);
      }
    };
    window.addEventListener('co:tool', onTool);
    return () => window.removeEventListener('co:tool', onTool);
  }, []);

  const active = TOOLS.find((t) => t.id === tool)!;

  return (
    <div ref={rootRef} className="scroll-mt-20 space-y-5">
      <div className="glass-panel rounded-2xl p-3 sm:p-4">
        <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-9">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`card-lift flex min-w-[100px] shrink-0 flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition sm:min-w-0 ${
                tool === t.id
                  ? 'border-[#d4af63] bg-[#d4af63]/18 shadow-[0_0_18px_rgba(212,175,99,0.2)]'
                  : 'border-slate-800 bg-slate-950/70 hover:border-[#d4af63]/50'
              }`}
            >
              <span className="text-xl">{t.emoji}</span>
              <span className={`text-[11px] font-bold leading-tight ${tool === t.id ? 'text-[#f8e7bc]' : 'text-slate-200'}`}>
                {zh ? t.zh : t.en}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 px-1 text-[11px] text-slate-400">
          {active.emoji} {zh ? active.dzh : active.den}
        </p>
      </div>

      <div key={tool} className="step-enter">
        {tool === 'timeline' && (
          <LifeTimelinePanel
            report={report}
            locale={locale}
            events={lifeEvents}
            onEventsChange={setLifeEvents}
            selYear={focusYear}
            onSelYearChange={setFocusYear}
            onExportTimelinePoster={() => {
              setPosterTemplate('timeline');
              setTool('poster');
            }}
          />
        )}
        {tool === 'daily' && <DailyFortunePanel report={report} locale={locale} />}
        {tool === 'bio' && <BioCyclesPanel report={report} locale={locale} />}
        {tool === 'synastry' && (
          <SynastryPanel
            report={report}
            input={input}
            locale={locale}
            vault={vault}
            initialPartner={synastryPartner}
          />
        )}
        {tool === 'family' && (
          <FamilyGraphPanel
            report={report}
            input={input}
            locale={locale}
            vault={vault}
            members={familyMembers}
            onMembersChange={setFamilyMembers}
            onSaveMemberToVault={onVaultAddCustom}
            onInspectInSynastry={(partner) => {
              setSynastryPartner(partner);
              setTool('synastry');
            }}
          />
        )}
        {tool === 'decision' && <DecisionPanel report={report} input={input} locale={locale} />}
        {tool === 'floorplan' && <FloorPlanPanel report={report} locale={locale} />}
        {tool === 'poster' && (
          <PosterPanel
            report={report}
            locale={locale}
            template={posterTemplate}
            onTemplateChange={setPosterTemplate}
            lifeEvents={lifeEvents}
            focusYear={focusYear}
            onFocusYearChange={setFocusYear}
            onJumpToTimeline={() => setTool('timeline')}
          />
        )}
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
