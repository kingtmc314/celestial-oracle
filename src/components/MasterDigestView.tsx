'use client';

import React from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Compass,
  Crown,
  GitCompareArrows,
  Layers,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { Locale, MasterDigest } from '@/lib/types';
import { Volume2, VolumeX } from 'lucide-react';
import { useLocalSpeech } from '@/lib/hooks';

interface Props {
  digest: MasterDigest;
  targetYear: number;
  locale: Locale;
  onJumpToSchool: (schoolId: string, pillar: 'eastern' | 'western' | 'holistic') => void;
  onJumpToCiteId: (citeId: string) => void;
  onOpenDatesTab: () => void;
  onOpenAuditTab: () => void;
}

export function MasterDigestView({
  digest,
  targetYear,
  locale,
  onJumpToSchool,
  onJumpToCiteId,
  onOpenDatesTab,
  onOpenAuditTab,
}: Props) {
  const eastern = digest.schoolIndex.filter((s) => s.pillar === 'eastern');
  const western = digest.schoolIndex.filter((s) => s.pillar === 'western');
  const holistic = digest.schoolIndex.filter((s) => s.pillar === 'holistic');

  const da = digest.directAnswer;
  const speech = useLocalSpeech(locale);
  const stanceBadgeCls =
    da.stance === 'strong_go'
      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
      : da.stance === 'strategic_go'
      ? 'border-[#d4af63]/60 bg-[#d4af63]/20 text-[#f8e7bc]'
      : da.stance === 'cautious_wait'
      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
      : 'border-rose-400/60 bg-rose-500/20 text-rose-200';

  const CitePills = ({ ids }: { ids: string[] }) => (
    <span className="inline-flex flex-wrap gap-1">
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onJumpToCiteId(id)}
          className="rounded bg-[#d4af63]/20 px-1.5 py-0.5 font-mono-astro text-[10px] font-bold text-[#f8e7bc] transition hover:bg-[#d4af63] hover:text-[#060913]"
          title={locale === 'zh-TW' ? `點擊核對 ${id} 原盤` : `Inspect chart ${id}`}
        >
          [{id}]
        </button>
      ))}
    </span>
  );

  return (
    <div className="space-y-6">
      {/* 0. Direct Question Verdict First (先直答，再依據與邊界) */}
      <div className="rounded-2xl border border-[#d4af63]/60 bg-gradient-to-br from-[#1d2547] via-[#111833] to-[#0a1022] p-5 sm:p-6 shadow-[0_0_34px_rgba(212,175,99,0.16)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d4af63]">
            <Target className="h-4 w-4" />
            <span>{da.questionLabel[locale]}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${stanceBadgeCls}`}>
              {da.stanceLabel[locale]}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/90 px-2.5 py-0.5 font-mono-astro text-[11px] text-emerald-300">
              {locale === 'zh-TW' ? `28派共識 ${da.confidencePct}%` : `${da.confidencePct}% Consensus`}
            </span>
            <button
              type="button"
              disabled={!speech.supported}
              onClick={() =>
                speech.speaking
                  ? speech.stop()
                  : speech.speak(`${da.directAnswer[locale]} ${digest.oneSentenceVerdict[locale]}`)
              }
              title={
                speech.supported
                  ? locale === 'zh-TW'
                    ? '使用本機語音朗讀（不連網）'
                    : 'Read aloud with an on-device voice'
                  : locale === 'zh-TW'
                  ? '此裝置沒有可離線使用的語音，已停用以保護隱私'
                  : 'No offline voice on this device (disabled to protect privacy)'
              }
              className="no-print inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#f0d593] transition hover:border-[#d4af63] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {speech.speaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
              {speech.speaking ? (locale === 'zh-TW' ? '停止' : 'Stop') : locale === 'zh-TW' ? '朗讀' : 'Listen'}
            </button>
          </div>
        </div>

        <p className="font-serif-celestial text-base font-bold leading-relaxed text-[#f8e7bc] sm:text-lg">
          {da.directAnswer[locale]}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-emerald-200">✦ {da.bestWindow[locale]}</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDatesTab}
              className="rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/15 px-2.5 py-1 text-[11px] font-bold text-[#f8e7bc] hover:bg-[#d4af63]/30"
            >
              📅 {locale === 'zh-TW' ? '開啟黃金擇日儀表板' : 'Open Date Selector'}
            </button>
            <button
              type="button"
              onClick={onOpenAuditTab}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#d4af63]"
            >
              🛡️ {locale === 'zh-TW' ? '核對排盤依據卡' : 'Verify Provenance'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span>{locale === 'zh-TW' ? '核心盤面依據（點擊直跳原盤核對）：' : 'Chart Citations (click to verify):'}</span>
          <CitePills ids={da.citations} />
        </div>
      </div>

      {/* 1. One-Sentence Master Verdict + 3 Golden DOs / 3 Strict DON'Ts */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#d4af63]">
          <Crown className="h-4 w-4" />
          <span>
            {locale === 'zh-TW'
              ? '宗師終極歸納・一頁定乾坤（28 大門派精華提煉）'
              : 'Grand Unified Master Verdict (28 Schools Distilled)'}
          </span>
        </div>
        <p className="font-serif-celestial text-sm font-bold leading-relaxed text-[#f8e7bc] sm:text-base">
          {digest.oneSentenceVerdict[locale]}
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {locale === 'zh-TW'
                  ? `${targetYear} 必做三件事（3 Golden DOs）`
                  : `${targetYear} · 3 Golden DOs`}
              </span>
            </div>
            {digest.threeDos.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-emerald-500/20 bg-slate-950/70 p-3 leading-relaxed text-emerald-50"
              >
                {item[locale]}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-rose-500/40 bg-rose-950/20 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-sm font-bold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              <span>
                {locale === 'zh-TW'
                  ? `${targetYear} 必避三大坑（3 Strict DON'Ts）`
                  : `${targetYear} · 3 Strict DON’Ts`}
              </span>
            </div>
            {digest.threeDonts.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-rose-500/20 bg-slate-950/70 p-3 leading-relaxed text-rose-100"
              >
                {item[locale]}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Four-Quadrant Consulting Strategy (機會 / 風險 / 時機 / 行動) */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Compass className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? '諮詢級四象限決策矩陣（機會・風險・時機・行動 — 全句附盤面引用）'
              : '4-Quadrant Strategy Matrix (Opportunities · Risks · Timing · Actions)'}
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 text-xs">
          {[
            {
              title: locale === 'zh-TW' ? '✦ 核心機會 (Opportunities)' : '✦ Opportunities',
              cls: 'border-emerald-500/35 bg-emerald-950/20 text-emerald-300',
              items: digest.fourQuadrants.opportunities,
            },
            {
              title: locale === 'zh-TW' ? '⚠ 潛在風險 (Risks & Guardrails)' : '⚠ Risks & Guardrails',
              cls: 'border-rose-500/35 bg-rose-950/20 text-rose-300',
              items: digest.fourQuadrants.risks,
            },
            {
              title: locale === 'zh-TW' ? '⏱ 關鍵時機窗 (Timing Windows)' : '⏱ Timing Windows',
              cls: 'border-sky-500/35 bg-sky-950/20 text-sky-300',
              items: digest.fourQuadrants.timingWindows,
            },
            {
              title: locale === 'zh-TW' ? '⚡ 具體行動指令 (Action Directives)' : '⚡ Action Directives',
              cls: 'border-[#d4af63]/40 bg-[#d4af63]/10 text-[#f8e7bc]',
              items: digest.fourQuadrants.actionDirectives,
            },
          ].map((quad, qIdx) => (
            <div key={qIdx} className={`rounded-xl border p-4 space-y-2.5 ${quad.cls}`}>
              <div className="font-bold">{quad.title}</div>
              {quad.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-slate-950/75 p-2.5 leading-relaxed text-slate-200 space-y-1.5"
                >
                  <div>{item.text[locale]}</div>
                  <CitePills ids={item.citations} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. HeCan Golden Rule: Independent Convergences vs Honest Divergences (Never Average!) */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
            <GitCompareArrows className="h-4 w-4 text-[#f0d593]" />
            <span>
              {locale === 'zh-TW'
                ? '多派合參鐵律：獨立共識 vs 跨派分歧誠實揭露（絕不偷偷平均）'
                : 'HeCan Cross-Validation: Independent Convergences vs. Honest Divergences'}
            </span>
          </div>
          <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-200">
            {locale === 'zh-TW' ? '分歧原貌保留原則' : 'Zero Silent Averaging'}
          </span>
        </div>

        {/* Strong Convergences */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{locale === 'zh-TW' ? '一、多門派獨立同判之鐵律共識' : 'I. Multi-School Independent Convergences'}</span>
          </div>
          <div className="grid gap-2.5 md:grid-cols-3">
            {digest.convergences.map((c, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 space-y-2 text-slate-200"
              >
                <div className="leading-relaxed">{c.text[locale]}</div>
                <CitePills ids={c.citations} />
              </div>
            ))}
          </div>
        </div>

        {/* Honest Divergences */}
        {digest.divergences.length > 0 && (
          <div className="space-y-2.5 pt-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>
                {locale === 'zh-TW'
                  ? '二、跨門派張力與分歧逐條披露（教你看懂何時以哪派為先）'
                  : 'II. Cross-School Divergences & Priority Resolution'}
              </span>
            </div>
            <div className="space-y-2.5">
              {digest.divergences.map((div, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-500/35 bg-slate-950/80 p-3.5 space-y-2.5"
                >
                  <div className="font-bold text-amber-200">{div.topic[locale]}</div>
                  <div className="grid gap-2 sm:grid-cols-2 text-[11.5px]">
                    <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-[#f0d593]">{div.sideA.school[locale]}</strong>
                        <CitePills ids={[div.sideA.citeId]} />
                      </div>
                      <p className="leading-relaxed text-slate-300">{div.sideA.stance[locale]}</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sky-300">{div.sideB.school[locale]}</strong>
                        <CitePills ids={[div.sideB.citeId]} />
                      </div>
                      <p className="leading-relaxed text-slate-300">{div.sideB.stance[locale]}</p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 font-medium text-amber-100">
                    {div.resolutionAdvice[locale]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. Q1–Q4 Quarterly Master Roadmap */}
      <div className="glass-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Calendar className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? `${targetYear} 全年四季攻守總節奏（濃縮 12 流月精華）`
              : `${targetYear} Quarterly Strategic Cadence (Q1–Q4)`}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {digest.quarterlyRoadmap.map((q) => (
            <div
              key={q.quarter}
              className={`rounded-xl border p-3.5 space-y-1.5 ${
                q.avgScore >= 80
                  ? 'border-emerald-400/50 bg-emerald-500/10'
                  : q.avgScore >= 72
                  ? 'border-[#d4af63]/45 bg-[#d4af63]/10'
                  : 'border-slate-800 bg-slate-950/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <strong className="text-[#f8e7bc]">{q.label[locale]}</strong>
                <span className="rounded bg-black/35 px-2 py-0.5 font-mono-astro font-bold text-emerald-300">
                  {q.avgScore}
                </span>
              </div>
              <div className="font-semibold text-[#f0d593]">{q.stance[locale]}</div>
              <p className="leading-relaxed text-slate-300">{q.summary[locale]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Six-Theme Tri-Pillar Rollup (Eastern 13 × Western 9 × Holistic 6 -> Plain Verdict) */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Layers className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? '六大核心主題・三陣營 28 門派歸納對照表（零術語白話結論）'
              : '6 Life Themes · East (13) × West (9) × Holistic (6) Consensus Rollup'}
          </span>
        </div>

        <div className="space-y-3 text-xs">
          {digest.triPillarRollup.map((row) => (
            <div
              key={row.domainId}
              className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="font-serif-celestial text-sm text-[#f8e7bc]">
                  {row.domainLabel[locale]}
                </strong>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono-astro text-[11px] font-bold text-emerald-200">
                  {locale === 'zh-TW'
                    ? `${row.consensusCount} / 28 門派共識指向`
                    : `${row.consensusCount} / 28 Schools Agree`}
                </span>
              </div>

              <div className="grid gap-2 md:grid-cols-3 text-[11.5px]">
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <div className="mb-0.5 font-semibold text-[#d4af63]">
                    {locale === 'zh-TW' ? '中式 13 派共識' : 'Eastern (13)'}
                  </div>
                  <div className="leading-relaxed text-slate-300">{row.easternSummary[locale]}</div>
                </div>
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <div className="mb-0.5 font-semibold text-sky-300">
                    {locale === 'zh-TW' ? '西洋 9 派共識' : 'Western (9)'}
                  </div>
                  <div className="leading-relaxed text-slate-300">{row.westernSummary[locale]}</div>
                </div>
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <div className="mb-0.5 font-semibold text-emerald-300">
                    {locale === 'zh-TW' ? '身心靈 6 派共識' : 'Holistic (6)'}
                  </div>
                  <div className="leading-relaxed text-slate-300">{row.holisticSummary[locale]}</div>
                </div>
              </div>

              <div className="rounded-lg border border-[#d4af63]/35 bg-[#d4af63]/10 px-3 py-2 font-medium leading-relaxed text-[#f8e7bc]">
                ✦ {locale === 'zh-TW' ? '終極白話歸納：' : 'Bottom Line: '}
                {row.unifiedVerdict[locale]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Interactive 28-School 1-Page Clickable Index */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '28 大門派一句話速查總表（點擊任意門派直接跳轉詳盤與依據卡）'
              : '28-School One-Page Quick Reference (Click Any School to Open Its Full Chart)'}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3 text-xs">
          {[
            {
              title: locale === 'zh-TW' ? '壹、中式命理與術數 (13派)' : 'I. Eastern Schools (13)',
              accent: 'text-[#f0d593] border-[#d4af63]/35',
              items: eastern,
            },
            {
              title: locale === 'zh-TW' ? '貳、西洋占星與推運 (9派)' : 'II. Western Schools (9)',
              accent: 'text-sky-300 border-sky-400/35',
              items: western,
            },
            {
              title: locale === 'zh-TW' ? '參、新興身心靈系統 (6派)' : 'III. Holistic Schools (6)',
              accent: 'text-emerald-300 border-emerald-400/35',
              items: holistic,
            },
          ].map((col, cIdx) => (
            <div key={cIdx} className="space-y-2">
              <div className={`border-b pb-1.5 font-bold ${col.accent}`}>{col.title}</div>
              {col.items.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onJumpToSchool(s.id, s.pillar)}
                  className="group flex w-full flex-col rounded-xl border border-slate-800/90 bg-slate-950/70 p-2.5 text-left transition hover:border-[#d4af63]/60 hover:bg-slate-900"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-semibold text-white">
                      <span className="mr-1 font-mono-astro text-[10px] text-slate-400">
                        {String(s.number).padStart(2, '0')}
                      </span>
                      {s.name[locale]}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition group-hover:text-[#f0d593]" />
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[#f0d593]">{s.keyTag[locale]}</div>
                  <div className="mt-0.5 line-clamp-1 text-[10.5px] text-slate-400">{s.oneLiner[locale]}</div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
