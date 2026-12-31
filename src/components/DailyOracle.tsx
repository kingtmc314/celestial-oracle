'use client';

import React, { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { Locale } from '@/lib/types';
import { drawRandomTarotCrypto, TAROT_DECK } from '@/lib/engines/tarot';

/** One-tap daily tarot: a cryptographically random card, flipped with animation (nothing stored). */
export function DailyOracle({ locale }: { locale: Locale }) {
  const [drawn, setDrawn] = useState<{ cardId: number; reversed: boolean } | null>(null);
  const [round, setRound] = useState(0);
  const zh = locale === 'zh-TW';

  const draw = () => {
    const d = drawRandomTarotCrypto(3)[0];
    setDrawn({ cardId: d.cardId, reversed: d.reversed });
    setRound((r) => r + 1);
  };

  const card = drawn ? TAROT_DECK[drawn.cardId] : null;

  return (
    <div className="glass-panel card-lift h-full rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#f0d593]">
        <Sparkles className="h-3.5 w-3.5" />
        {zh ? '每日一牌・即抽即斷（密碼學真隨機）' : 'Daily Card · Cryptographic Draw'}
      </div>

      {!card ? (
        <button
          type="button"
          onClick={draw}
          className="group mx-auto flex h-60 w-40 flex-col items-center justify-center gap-3 rounded-2xl border border-[#d4af63]/55 bg-[radial-gradient(circle_at_50%_35%,#2a2f5c_0%,#10172e_70%)] shadow-[0_0_30px_rgba(212,175,99,0.18)] transition hover:-translate-y-1 hover:shadow-[0_0_42px_rgba(212,175,99,0.34)]"
        >
          <svg viewBox="0 0 100 100" className="h-20 w-20 float-y">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#d4af63" strokeWidth="1.4" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="#d4af63" strokeWidth="0.8" strokeDasharray="3 4" />
            <polygon points="50,10 58,42 90,50 58,58 50,90 42,58 10,50 42,42" fill="#d4af63" opacity="0.85" />
            <circle cx="50" cy="50" r="6" fill="#060913" stroke="#f8e7bc" />
          </svg>
          <span className="text-xs font-semibold text-[#f8e7bc] group-hover:text-white">
            {zh ? '點擊翻開今日指引' : 'Tap to reveal'}
          </span>
        </button>
      ) : (
        <div
          key={round}
          className={`anim-flip mx-auto w-full max-w-xs space-y-2.5 rounded-2xl border p-4 ${
            drawn!.reversed
              ? 'border-rose-500/45 bg-gradient-to-b from-rose-950/30 to-slate-950'
              : 'border-[#d4af63]/55 bg-gradient-to-b from-[#1a2244] to-slate-950'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
            <span>{card.arcana === 'Major' ? '✦ MAJOR ARCANA' : `✧ ${card.suit?.[locale] || ''}`}</span>
            <span
              className={`rounded px-1.5 py-0.5 font-semibold ${
                drawn!.reversed ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {drawn!.reversed ? (zh ? '逆位' : 'Reversed') : zh ? '正位' : 'Upright'}
            </span>
          </div>
          <div className="rounded-xl border border-[#d4af63]/25 bg-slate-900/80 py-6 text-center">
            <div className="font-serif-celestial text-2xl font-bold text-[#f8e7bc]">{card.name[locale]}</div>
            {drawn!.reversed && (
              <div className="mt-1 text-[11px] font-semibold tracking-widest text-rose-300">
                ⟲ {zh ? '逆位' : 'REVERSED'}
              </div>
            )}
          </div>
          <div className="text-xs font-medium text-[#f0d593]">
            {(drawn!.reversed ? card.reversedKw : card.uprightKw)[locale]}
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            {(drawn!.reversed ? card.reversedText : card.uprightText)[locale]}
          </p>
        </div>
      )}

      {card && (
        <div className="text-center">
          <button
            type="button"
            onClick={draw}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-[11px] text-slate-200 transition hover:border-[#d4af63]"
          >
            <RotateCcw className="h-3 w-3" />
            {zh ? '再抽一張' : 'Draw again'}
          </button>
        </div>
      )}
    </div>
  );
}
