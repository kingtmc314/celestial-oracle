'use client';

import React, { useState } from 'react';
import { Loader2, Scale, Trophy } from 'lucide-react';
import { FocusArea, FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { DecisionOutcome, DecisionResult, simulateDecision } from '@/lib/engines/decisionSim';

const FOCUS: { id: FocusArea; zh: string; en: string }[] = [
  { id: 'career', zh: '事業', en: 'Career' },
  { id: 'wealth', zh: '財富', en: 'Wealth' },
  { id: 'love', zh: '感情', en: 'Love' },
  { id: 'health', zh: '健康', en: 'Health' },
  { id: 'decision', zh: '一般決策', en: 'General' },
];

const PRESETS: { a: string; b: string; focus: FocusArea; zh: string; en: string }[] = [
  { a: '跳槽到新公司', b: '留任並爭取升遷', focus: 'career', zh: '跳槽 vs 留任', en: 'Switch vs stay' },
  { a: '全職創業', b: '維持上班並兼職', focus: 'career', zh: '創業 vs 上班', en: 'Startup vs job' },
  { a: '現在買房', b: '再租一年觀望', focus: 'wealth', zh: '買房 vs 觀望', en: 'Buy vs wait' },
  { a: '今年結婚', b: '再交往觀察一年', focus: 'love', zh: '結婚 vs 觀察', en: 'Marry vs wait' },
];

function OutcomeCard({ o, tag, win, locale }: { o: DecisionOutcome; tag: 'A' | 'B'; win: boolean; locale: Locale }) {
  const zh = locale === 'zh-TW';
  return (
    <div className={`rounded-2xl border p-4 space-y-3 text-xs ${win ? 'border-[#d4af63]/70 bg-gradient-to-br from-[#1b2240] to-[#0a1022] shadow-[0_0_28px_rgba(212,175,99,0.18)]' : 'border-slate-800 bg-slate-950/75'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#d4af63]/25 px-2 py-0.5 font-mono-astro text-[11px] font-bold text-[#f8e7bc]">{tag}</span>
            {win && <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300"><Trophy className="h-3 w-3" />{zh ? '命盤較偏向' : 'Favored'}</span>}
          </div>
          <div className="mt-1 font-serif-celestial text-base font-bold text-white">{o.label}</div>
        </div>
        <div className="text-center">
          <div className="font-mono-astro text-3xl font-bold" style={{ color: o.score >= 75 ? '#34d399' : o.score >= 60 ? '#f0d593' : '#fb7185' }}>{o.score}</div>
          <div className="text-[10px] text-slate-400">{zh ? '綜合分' : 'score'}</div>
        </div>
      </div>
      <div className="h-2 rounded bg-slate-800"><div className="h-2 rounded bg-gradient-to-r from-[#b88c3a] to-[#f0d593] transition-all duration-700" style={{ width: `${o.score}%` }} /></div>
      <div className="rounded-lg bg-slate-900/80 px-3 py-2 font-semibold text-[#f8e7bc]">{o.stanceLabel[locale]}（{zh ? `共識 ${o.confidence}%` : `${o.confidence}% consensus`}）</div>
      <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 space-y-0.5">
        <div className="font-semibold text-[#f0d593]">{zh ? '本選項的起局依據' : 'Cast evidence for this option'}</div>
        {o.castLines.map((l, i) => <div key={i} className="text-slate-300">· {l[locale]}</div>)}
      </div>
      <p className="leading-relaxed text-slate-200">{o.directAnswer[locale]}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-900/70 p-2.5"><div className="mb-0.5 font-semibold text-[#f0d593]">{zh ? '最佳起手日' : 'Best start date'}</div><div className="font-mono-astro text-slate-200">{o.topDate}</div><div className="text-slate-400">{o.bestHours.join('、')}</div></div>
        <div className="rounded-lg bg-slate-900/70 p-2.5"><div className="mb-0.5 font-semibold text-[#f0d593]">{zh ? '高峰月／守成月' : 'Peak / caution months'}</div><div className="text-emerald-300">{o.peakMonths.map((m) => m[locale]).join('、')}</div><div className="text-rose-300">{o.cautionMonths.map((m) => m[locale]).join('、')}</div></div>
      </div>
      <div className="space-y-1">
        <div className="font-semibold text-emerald-300">{zh ? '機會' : 'Opportunities'}</div>
        {o.opportunities.slice(0, 2).map((t, i) => <p key={i} className="text-slate-300">• {t[locale]}</p>)}
        <div className="pt-1 font-semibold text-rose-300">{zh ? '風險' : 'Risks'}</div>
        {o.risks.slice(0, 2).map((t, i) => <p key={i} className="text-slate-300">• {t[locale]}</p>)}
      </div>
    </div>
  );
}

export function DecisionPanel({ input, locale }: { report: FullPredictionReport; input: PredictionInput; locale: Locale }) {
  const zh = locale === 'zh-TW';
  const [a, setA] = useState('跳槽到新公司');
  const [b, setB] = useState('留任並爭取升遷');
  const [focus, setFocus] = useState<FocusArea>('career');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<DecisionResult | null>(null);

  const run = () => {
    if (!a.trim() || !b.trim()) return;
    setBusy(true);
    setTimeout(() => {
      try {
        setRes(simulateDecision(input, { label: a.trim(), focus }, { label: b.trim(), focus }));
      } finally {
        setBusy(false);
      }
    }, 40);
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]"><Scale className="h-4 w-4 text-[#f0d593]" />{zh ? '重大決策模擬器：兩個選項各自起局，並排比較' : 'Decision Simulator: cast each option, compare side by side'}</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.zh} type="button" onClick={() => { setA(p.a); setB(p.b); setFocus(p.focus); setRes(null); }} className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-[11px] text-slate-200 transition hover:border-[#d4af63]">{zh ? p.zh : p.en}</button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-12">
          <label className="text-[11px] text-slate-400 sm:col-span-5">{zh ? '選項 A' : 'Option A'}<input value={a} onChange={(e) => setA(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-[#d4af63]" /></label>
          <label className="text-[11px] text-slate-400 sm:col-span-5">{zh ? '選項 B' : 'Option B'}<input value={b} onChange={(e) => setB(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-[#d4af63]" /></label>
          <label className="text-[11px] text-slate-400 sm:col-span-2">{zh ? '領域' : 'Domain'}
            <select value={focus} onChange={(e) => setFocus(e.target.value as FocusArea)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2.5 text-xs text-white">
              {FOCUS.map((f) => <option key={f.id} value={f.id}>{zh ? f.zh : f.en}</option>)}
            </select>
          </label>
        </div>
        <button type="button" onClick={run} disabled={busy} className="btn-shine inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-5 py-2.5 text-xs font-bold text-[#060913] disabled:opacity-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scale className="h-4 w-4" />}
          {busy ? (zh ? '兩個選項起局中…' : 'Casting both options…') : zh ? '起局並比較' : 'Cast & compare'}
        </button>
        <p className="text-[11px] text-slate-500">{zh ? '每個選項以「它自己的文字」為問事起局（不亂數），所以同樣輸入永遠得到同樣結果；你的本命盤與現況不變。這是時機與風險的參考，不是保證。' : 'Each option is cast deterministically from its own wording, so identical input always gives identical output; your natal chart is unchanged. A timing/risk aid, not a guarantee.'}</p>
      </div>

      {res && (
        <div className="space-y-4 step-enter">
          <div className="glass-panel rounded-2xl border-[#d4af63]/40 p-4 text-xs leading-relaxed text-slate-100">
            <div className="mb-1 text-sm font-bold text-[#f8e7bc]">
              {res.winner === 'tie' ? (zh ? '結果：兩者接近' : 'Result: too close to call') : zh ? `結果：選項 ${res.winner} 較佔優（差 ${res.margin} 分）` : `Result: Option ${res.winner} favored (Δ${res.margin})`}
            </div>
            {res.advice[locale]}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <OutcomeCard o={res.a} tag="A" win={res.winner === 'A'} locale={locale} />
            <OutcomeCard o={res.b} tag="B" win={res.winner === 'B'} locale={locale} />
          </div>
        </div>
      )}
    </div>
  );
}
