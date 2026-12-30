'use client';

import React from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Crown,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { Locale, MasterDigest } from '@/lib/types';

interface Props {
  digest: MasterDigest;
  targetYear: number;
  locale: Locale;
  onJumpToSchool: (schoolId: string, pillar: 'eastern' | 'western' | 'holistic') => void;
}

export function MasterDigestView({ digest, targetYear, locale, onJumpToSchool }: Props) {
  const eastern = digest.schoolIndex.filter((s) => s.pillar === 'eastern');
  const western = digest.schoolIndex.filter((s) => s.pillar === 'western');
  const holistic = digest.schoolIndex.filter((s) => s.pillar === 'holistic');

  return (
    <div className="space-y-6">
      {/* 1. One-Sentence Master Verdict */}
      <div className="rounded-2xl border border-[#d4af63]/55 bg-gradient-to-br from-[#1b2240] via-[#111833] to-[#0a1022] p-5 sm:p-6 shadow-[0_0_32px_rgba(212,175,99,0.14)]">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#d4af63]">
          <Crown className="h-4 w-4" />
          <span>
            {locale === 'zh-TW'
              ? '宗師終極歸納・一頁定乾坤（24 大門派精華提煉）'
              : 'Grand Unified Master Verdict (24 Schools Distilled)'}
          </span>
        </div>
        <p className="font-serif-celestial text-base font-bold leading-relaxed text-[#f8e7bc] sm:text-lg">
          {digest.oneSentenceVerdict[locale]}
        </p>

        {/* 2. 3 Golden DOs & 3 Strict DON'Ts */}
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

      {/* 3. Q1–Q4 Quarterly Master Roadmap */}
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

      {/* 4. Six-Theme Tri-Pillar Rollup (Eastern 10 × Western 8 × Holistic 6 -> Plain Verdict) */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Layers className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? '六大核心主題・三陣營 24 門派歸納對照表（零術語白話結論）'
              : '6 Life Themes · East (10) × West (8) × Holistic (6) Consensus Rollup'}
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
                    ? `${row.consensusCount} / 24 門派共識指向`
                    : `${row.consensusCount} / 24 Schools Agree`}
                </span>
              </div>

              <div className="grid gap-2 md:grid-cols-3 text-[11.5px]">
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <div className="mb-0.5 font-semibold text-[#d4af63]">
                    {locale === 'zh-TW' ? '中式 10 派共識' : 'Eastern (10)'}
                  </div>
                  <div className="leading-relaxed text-slate-300">{row.easternSummary[locale]}</div>
                </div>
                <div className="rounded-lg bg-slate-900/80 p-2.5">
                  <div className="mb-0.5 font-semibold text-sky-300">
                    {locale === 'zh-TW' ? '西洋 8 派共識' : 'Western (8)'}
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

      {/* 5. Interactive 24-School 1-Page Clickable Index */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '24 大門派一句話速查總表（點擊任意門派直接跳轉詳盤圖表）'
              : '24-School One-Page Quick Reference (Click Any School to Open Its Full Chart)'}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3 text-xs">
          {[
            {
              title: locale === 'zh-TW' ? '壹、中式命理與術數 (10派)' : 'I. Eastern Schools (10)',
              accent: 'text-[#f0d593] border-[#d4af63]/35',
              items: eastern,
            },
            {
              title: locale === 'zh-TW' ? '貳、西洋占星與神秘學 (8派)' : 'II. Western Schools (8)',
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
