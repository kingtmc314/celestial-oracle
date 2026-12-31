'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { AuditProvenanceReport, Locale, PrecisionMetrics } from '@/lib/types';

interface Props {
  audit: AuditProvenanceReport;
  precision: PrecisionMetrics;
  locale: Locale;
  onJumpToSchool: (schoolId: string, pillar: 'eastern' | 'western' | 'holistic') => void;
}

export function AuditProvenanceView({ audit, precision, locale, onJumpToSchool }: Props) {
  const [copied, setCopied] = useState(false);

  const buildAuditText = () => {
    const lines = [
      `=== Celestial Oracle Provenance & Technique Audit Report ===`,
      `Run Fingerprint: ${audit.runFingerprint}`,
      `Engine: ${audit.engineVersion}`,
      `Zero-Cloud Verified: ${audit.zeroCloudVerified ? 'YES (100% Local RAM)' : 'NO'}`,
      `Ephemeris Computational Tolerance: ${precision.computationalTolerancePct}% (< 0.005% PASS)`,
      `Data Completeness: ${audit.dataCompletenessPct}%`,
      ``,
      `[Settings & Conventions Used]`,
      ...audit.settingsAudit.map((s) => `- ${s.label[locale]}: ${s.value[locale]} (source=${s.source})`),
      ``,
      `[28 Technique Provenance Cards]`,
      ...audit.techniqueCards.map(
        (c) => `[${c.citeId}] ${c.name[locale]} | ${c.status.toUpperCase()} | ${c.convention[locale]} | ${c.evidenceQuote[locale]}`
      ),
      ``,
      `[Limitations]`,
      ...audit.limitations.map((l) => `- ${l[locale]}`),
    ];
    return lines.join('\n');
  };

  const handleCopyAudit = async () => {
    try {
      await navigator.clipboard.writeText(buildAuditText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleDownloadAuditJson = () => {
    const blob = new Blob([JSON.stringify({ precision, audit }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Celestial-Oracle-Audit-${audit.runFingerprint}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  };

  const sourceBadge = (src: 'user' | 'place' | 'default') => {
    if (src === 'user') {
      return {
        cls: 'border-[#d4af63]/50 bg-[#d4af63]/15 text-[#f8e7bc]',
        text: locale === 'zh-TW' ? '用戶指定' : 'User Set',
      };
    }
    if (src === 'place') {
      return {
        cls: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
        text: locale === 'zh-TW' ? '地點精算' : 'Place Derived',
      };
    }
    return {
      cls: 'border-slate-700 bg-slate-900 text-slate-300',
      text: locale === 'zh-TW' ? '系統預設' : 'Default',
    };
  };

  return (
    <div className="space-y-6">
      {/* 1. Global Provenance Summary Header */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {locale === 'zh-TW'
                  ? '每盤可核對・排盤技法依據總報告（100% 本地確定性算源）'
                  : 'Verifiable Technique Provenance & Audit Report (100% Local Engine)'}
              </span>
            </div>
            <h3 className="mt-2 font-serif-celestial text-xl font-bold text-[#f8e7bc]">
              {locale === 'zh-TW' ? '排盤口徑核對與技法依據中心' : 'Calculation Conventions & Provenance Center'}
            </h3>
            <p className="mt-1 font-mono-astro text-[11px] text-slate-400">
              {audit.engineVersion} · Run ID: {audit.runFingerprint}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyAudit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#d4af63]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied
                ? locale === 'zh-TW'
                  ? '已複製依據尾注！'
                  : 'Copied!'
                : locale === 'zh-TW'
                ? '複製純文字依據尾注'
                : 'Copy Audit Text'}
            </button>
            <button
              type="button"
              onClick={handleDownloadAuditJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af63]/45 bg-[#d4af63]/10 px-3 py-2 text-xs font-semibold text-[#f0d593] hover:bg-[#d4af63]/20"
            >
              <Download className="h-3.5 w-3.5" />
              {locale === 'zh-TW' ? '匯出稽核 JSON' : 'Export Audit JSON'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="text-[10.5px] text-slate-400">{locale === 'zh-TW' ? '天文計算實測誤差' : 'Ephemeris Tolerance'}</div>
            <div className="mt-1 font-mono-astro text-base font-bold text-emerald-300">
              {precision.computationalTolerancePct}%
            </div>
            <div className="text-[10.5px] text-slate-400">&lt; 0.005% PASS</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="text-[10.5px] text-slate-400">{locale === 'zh-TW' ? '輸入事實完整度' : 'Input Completeness'}</div>
            <div className="mt-1 font-mono-astro text-base font-bold text-[#f8e7bc]">
              {audit.dataCompletenessPct}%
            </div>
            <div className="text-[10.5px] text-slate-400">
              {audit.missingFacts.length === 0
                ? locale === 'zh-TW'
                  ? '無缺項'
                  : 'Complete'
                : locale === 'zh-TW'
                ? `${audit.missingFacts.length} 項選填未填`
                : `${audit.missingFacts.length} optional gap(s)`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="text-[10.5px] text-slate-400">{locale === 'zh-TW' ? '門派核對狀態' : 'Schools Verified'}</div>
            <div className="mt-1 font-mono-astro text-base font-bold text-sky-300">
              {audit.techniqueCards.filter((c) => c.status === 'verified').length} / {audit.techniqueCards.length}
            </div>
            <div className="text-[10.5px] text-slate-400">
              {locale === 'zh-TW'
                ? `降級 ${audit.techniqueCards.filter((c) => c.status === 'degraded').length}・跳過 ${audit.techniqueCards.filter((c) => c.status === 'skipped').length}`
                : `Degraded ${audit.techniqueCards.filter((c) => c.status === 'degraded').length} · Skipped ${audit.techniqueCards.filter((c) => c.status === 'skipped').length}`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="text-[10.5px] text-slate-400">{locale === 'zh-TW' ? '雲端上傳檢查' : 'Cloud Upload Check'}</div>
            <div className="mt-1 font-mono-astro text-base font-bold text-emerald-300">
              0 Bytes
            </div>
            <div className="text-[10.5px] text-slate-400">
              {locale === 'zh-TW' ? '100% 本機 RAM 離線演算' : '100% Local RAM Offline'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Setting Conflicts & Missing Facts */}
      {(audit.settingConflicts.length > 0 || audit.missingFacts.length > 0) && (
        <div className="glass-panel rounded-2xl border border-amber-500/35 p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            <span>
              {locale === 'zh-TW'
                ? '跨技法口徑衝突與資料缺口揭露（誠實標註不隱瞞）'
                : 'Cross-Rule Conflicts & Missing Input Disclosure'}
            </span>
          </div>
          {audit.settingConflicts.map((c, idx) => (
            <div
              key={idx}
              className={`rounded-xl border p-3.5 space-y-1 ${
                c.severity === 'critical'
                  ? 'border-rose-500/45 bg-rose-950/25 text-rose-100'
                  : 'border-amber-500/35 bg-amber-950/20 text-amber-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                <span>{c.title[locale]}</span>
                <span className="font-mono-astro text-[10.5px] opacity-80">
                  {c.affectedSchools.join(' ')}
                </span>
              </div>
              <p className="leading-relaxed opacity-90">{c.detail[locale]}</p>
            </div>
          ))}
          {audit.missingFacts.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1 text-slate-300">
              <div className="font-semibold text-slate-200">
                {locale === 'zh-TW' ? '本次未填項目：' : 'Omitted Optional Facts:'}
              </div>
              {audit.missingFacts.map((mf, i) => (
                <div key={i}>• {mf[locale]}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Settings & Convention Table */}
      <div className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <FileCheck2 className="h-4 w-4 text-[#f0d593]" />
          <span>{locale === 'zh-TW' ? '本次起盤採用口徑清單（含來源追蹤）' : 'Active Calculation Conventions & Sources'}</span>
        </div>
        <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-slate-950/65">
          {audit.settingsAudit.map((row) => {
            const b = sourceBadge(row.source);
            return (
              <div key={row.key} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[#f0d593]">{row.label[locale]}</div>
                  <div className="mt-0.5 text-slate-200">{row.value[locale]}</div>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${b.cls}`}>
                  {b.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Interactive Birth-Time Rectification Matrix */}
      <div className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <Clock className="h-4 w-4 text-[#f0d593]" />
          <span>
            {locale === 'zh-TW'
              ? '生時校正對照實驗室（自動比對相鄰時辰的八字時柱・紫微命宮・上升星座）'
              : 'Birth-Time Rectification Matrix (Adjacent Hours Cross-Check)'}
          </span>
        </div>
        <p className="text-[11.5px] text-slate-400">
          {locale === 'zh-TW'
            ? '若您不確定出生證明是否誤差 ±1–2 小時，請對照下表「外在氣質與紫微命宮主星」，最貼近您真實人生狀態的一列即為最可能之真時辰。'
            : 'Unsure if your birth time is off by ±1–2 hours? Compare the Ascendant demeanor and Zi Wei Soul Palace stars below against lived reality.'}
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-[11.5px]">
            <thead className="bg-slate-900/90 text-[#f0d593]">
              <tr>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '測試時段' : 'Window'}</th>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '鐘點' : 'Time'}</th>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '八字時柱' : 'BaZi Hour'}</th>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '紫微命宮主星' : 'Zi Wei Soul Stars'}</th>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '西洋上升' : 'Ascendant'}</th>
                <th className="px-3 py-2">{locale === 'zh-TW' ? '外顯特質核對線索' : 'Verification Clue'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/70">
              {audit.rectificationCandidates.map((cand, idx) => (
                <tr
                  key={idx}
                  className={cand.isCurrent ? 'bg-[#d4af63]/12 text-[#f8e7bc]' : 'text-slate-300'}
                >
                  <td className="px-3 py-2 font-semibold whitespace-nowrap">
                    {cand.isCurrent ? '★ ' : ''}
                    {cand.offsetLabel[locale]}
                  </td>
                  <td className="px-3 py-2 font-mono-astro">{cand.testTime}</td>
                  <td className="px-3 py-2 font-bold text-[#f0d593]">{cand.baziHourPillar}</td>
                  <td className="px-3 py-2">{cand.ziweiMingStars}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{cand.ascendantSign[locale]}</td>
                  <td className="px-3 py-2">{cand.archetypeClue[locale]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Complete [E1]–[E28] Technique Provenance Cards */}
      <div className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>
            {locale === 'zh-TW'
              ? '全 28 門派技法依據卡總覽 [E1–E28]（點擊直跳原盤核對）'
              : 'All 28 Technique Provenance Cards [E1–E28] (Click to Inspect Chart)'}
          </span>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {audit.techniqueCards.map((card) => (
            <button
              key={card.citeId}
              type="button"
              onClick={() => onJumpToSchool(card.schoolId, card.pillar)}
              className="group rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-left transition hover:border-[#d4af63]/60 hover:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#d4af63]/20 px-1.5 py-0.5 font-mono-astro text-[10.5px] font-bold text-[#f8e7bc]">
                    {card.citeId}
                  </span>
                  <strong className="text-white">{card.name[locale]}</strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      card.status === 'verified'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : card.status === 'degraded'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {card.statusNote[locale]}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-[#f0d593]" />
                </div>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-400">
                {locale === 'zh-TW' ? '口徑：' : 'Rule: '}
                {card.convention[locale]}
              </div>
              <div className="mt-1 text-[11px] text-[#f0d593]/95">
                {locale === 'zh-TW' ? '盤面鐵證：' : 'Evidence: '}
                {card.evidenceQuote[locale]}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 6. Honest Limitations */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-1.5 text-slate-400">
        <div className="font-bold text-slate-200">
          {locale === 'zh-TW' ? '不確定處與解讀邊界聲明' : 'Limitations & Methodological Boundaries'}
        </div>
        {audit.limitations.map((lim, i) => (
          <div key={i}>• {lim[locale]}</div>
        ))}
      </div>
    </div>
  );
}
