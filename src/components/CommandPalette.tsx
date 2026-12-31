'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { Locale } from '@/lib/types';

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  items: PaletteItem[];
}

/** Ctrl/⌘ + K command palette: jump to any school, mode or action instantly. */
export function CommandPalette({ open, onClose, locale, items }: Props) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return items;
    return items.filter((it) => `${it.label} ${it.hint ?? ''} ${it.group}`.toLowerCase().includes(k));
  }, [q, items]);

  useEffect(() => {
    if (open) {
      setQ('');
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setIdx(0), [q]);

  if (!open) return null;

  const run = (it?: PaletteItem) => {
    if (!it) return;
    onClose();
    setTimeout(() => it.run(), 30);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(filtered[idx]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  let lastGroup = '';
  return (
    <div
      className="no-print fixed inset-0 z-[90] flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="anim-pop w-full max-w-lg overflow-hidden rounded-2xl border border-[#d4af63]/45 bg-[#0b1022] shadow-[0_0_50px_rgba(212,175,99,0.2)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-[#f0d593]" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder={locale === 'zh-TW' ? '搜尋門派、分頁或動作…（例：紫微、擇日、返照）' : 'Search schools, tabs or actions…'}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <kbd className="rounded border border-slate-700 px-1.5 py-0.5 font-mono-astro text-[10px] text-slate-400">Esc</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-slate-500">
              {locale === 'zh-TW' ? '找不到相符項目' : 'No matches'}
            </div>
          )}
          {filtered.map((it, i) => {
            const header = it.group !== lastGroup;
            lastGroup = it.group;
            return (
              <React.Fragment key={it.id}>
                {header && (
                  <div className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {it.group}
                  </div>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setIdx(i)}
                  onClick={() => run(it)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition ${
                    i === idx ? 'bg-[#d4af63]/18 text-[#f8e7bc]' : 'text-slate-300'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="font-semibold">{it.label}</span>
                    {it.hint && <span className="ml-2 text-[11px] text-slate-500">{it.hint}</span>}
                  </span>
                  {i === idx && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[#f0d593]" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
