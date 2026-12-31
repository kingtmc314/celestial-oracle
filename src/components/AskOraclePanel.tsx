'use client';

import React, { useState } from 'react';
import { MessageCircleQuestion, Wand2 } from 'lucide-react';
import { FocusArea, Locale } from '@/lib/types';

interface Props {
  locale: Locale;
  currentQuestion?: string;
  onAsk: (question: string, focus: FocusArea) => void;
}

const QUICK: { focus: FocusArea; zh: string; en: string; qzh: string; qen: string }[] = [
  { focus: 'career', zh: '事業', en: 'Career', qzh: '今年適合跳槽或爭取升遷嗎？', qen: 'Is this the year to switch jobs or push for promotion?' },
  { focus: 'love', zh: '感情', en: 'Love', qzh: '這段關係值得繼續投入嗎？', qen: 'Is this relationship worth investing in?' },
  { focus: 'wealth', zh: '財運', en: 'Wealth', qzh: '近期適合做重大投資或理財配置嗎？', qen: 'Is now a good time for a major investment?' },
  { focus: 'decision', zh: '決策', en: 'Decision', qzh: '這個重大決定現在是該做還是該等？', qen: 'Should I act on this big decision now or wait?' },
  { focus: 'health', zh: '健康', en: 'Health', qzh: '今年身心健康最需要留意什麼？', qen: 'What should I watch for in my health this year?' },
];

/** "One question, one verdict": re-casts fresh divination (CSPRNG) around a new question, same natal chart. */
export function AskOraclePanel({ locale, currentQuestion, onAsk }: Props) {
  const zh = locale === 'zh-TW';
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState<FocusArea>('decision');

  const submit = () => {
    const text = q.trim();
    if (!text) return;
    onAsk(text, focus);
    setQ('');
  };

  return (
    <div className="no-print glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <MessageCircleQuestion className="h-4 w-4 text-[#f0d593]" />
          {zh ? '一問一斷・換個問題重新起卦（本命盤不變）' : 'Ask Another Question · Fresh Cast, Same Natal Chart'}
        </div>
        {currentQuestion && (
          <span className="max-w-xs truncate rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10.5px] text-slate-300">
            {zh ? '目前：' : 'Now: '}
            {currentQuestion}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((it) => (
          <button
            key={it.focus}
            type="button"
            onClick={() => {
              setQ(zh ? it.qzh : it.qen);
              setFocus(it.focus);
            }}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              focus === it.focus && q === (zh ? it.qzh : it.qen)
                ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-[#d4af63]/60'
            }`}
          >
            {zh ? it.zh : it.en}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={zh ? '輸入你想問的具體問題…' : 'Type your specific question…'}
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af63]"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!q.trim()}
          className="btn-shine inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-5 py-2.5 text-xs font-bold text-[#060913] shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Wand2 className="h-3.5 w-3.5" />
          {zh ? '重新起卦並直斷' : 'Cast & Answer'}
        </button>
      </div>
      <p className="text-[11px] text-slate-500">
        {zh
          ? '將以密碼學真隨機重抽塔羅、擲六爻、抽盧恩／雷諾曼／占星骰，並重算梅花易數與先直答判定。'
          : 'Re-draws Tarot, I Ching coins, Runes, Lenormand & AstroDice with CSPRNG and recomputes the direct verdict.'}
      </p>
    </div>
  );
}
