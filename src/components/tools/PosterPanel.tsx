'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Download, Share2, Sparkles } from 'lucide-react';
import { FullPredictionReport, Locale } from '@/lib/types';
import { ELEMENT_AURA } from '@/lib/aura';
import { buildLifeTimeline, UserLifeEvent } from '@/lib/engines/lifeTimeline';
import { canvasToBlob, drawPoster, drawTimelinePoster, TimelinePosterRange } from '@/lib/poster';

export type PosterTemplate = 'overview' | 'timeline';

interface Props {
  report: FullPredictionReport;
  locale: Locale;
  template: PosterTemplate;
  onTemplateChange: (t: PosterTemplate) => void;
  lifeEvents: UserLifeEvent[];
  focusYear: number;
  onFocusYearChange: (y: number) => void;
  onJumpToTimeline: () => void;
}

export function PosterPanel({
  report,
  locale,
  template,
  onTemplateChange,
  lifeEvents,
  focusYear,
  onFocusYearChange,
  onJumpToTimeline,
}: Props) {
  const zh = locale === 'zh-TW';
  const ref = useRef<HTMLCanvasElement>(null);
  const [hide, setHide] = useState(true);
  const [range, setRange] = useState<TimelinePosterRange>('full');
  const [showUserEvents, setShowUserEvents] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const aura = ELEMENT_AURA[report.bazi.dayMaster.element];

  const timeline = useMemo(() => buildLifeTimeline(report), [report]);
  const startYear = timeline[0]?.year ?? 1990;
  const endYear = timeline[timeline.length - 1]?.year ?? 2080;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    if (template === 'timeline') {
      drawTimelinePoster(c, report, timeline, {
        locale,
        hideDetails: hide,
        auraRgb: aura.rgb,
        auraHex: aura.hex,
        auraLabel: zh ? aura.zh : aura.en,
        focusYear,
        range,
        showUserEvents,
        userEvents: lifeEvents,
      });
    } else {
      drawPoster(c, report, {
        locale,
        hideDetails: hide,
        auraRgb: aura.rgb,
        auraHex: aura.hex,
        auraLabel: zh ? aura.zh : aura.en,
      });
    }
  }, [report, locale, hide, aura, zh, template, timeline, focusYear, range, showUserEvents, lifeEvents]);

  const fileBase =
    template === 'timeline'
      ? `Celestial-Oracle-Timeline-${focusYear}-${report.audit.runFingerprint}`
      : `Celestial-Oracle-Poster-${report.audit.runFingerprint}`;

  const download = async (type: 'image/png' | 'image/jpeg') => {
    const c = ref.current;
    if (!c) return;
    const blob = await canvasToBlob(c, type);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileBase}.${type === 'image/png' ? 'png' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    setMsg(zh ? '已於本機生成並下載海報。' : 'Poster generated and downloaded locally.');
  };

  const share = async () => {
    const c = ref.current;
    if (!c) return;
    const blob = await canvasToBlob(c, 'image/jpeg');
    const file = new File([blob], `${fileBase}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Celestial Oracle' });
        setMsg(zh ? '已開啟系統分享表單。' : 'Opened the system share sheet.');
      } catch {
        setMsg(zh ? '已取消分享。' : 'Share cancelled.');
      }
    } else {
      await download('image/jpeg');
      setMsg(
        zh
          ? '此裝置不支援直接分享檔案，已改為下載，請從相簿或檔案傳送。'
          : 'File sharing unsupported here — downloaded instead; send it from your gallery/files.'
      );
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4 lg:col-span-5">
        <div>
          <h3 className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">
            {zh ? '分享海報工作室（1080×1440）' : 'Shareable Poster Studio (1080×1440)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {zh
              ? '一鍵切換「命盤總覽」或「流年大事紀」海報。全程於瀏覽器本機繪製，預設隱藏出生資料，適合發限動或傳給親友。'
              : 'Switch between Overview and Life Timeline posters. Drawn 100% locally with birth data hidden by default.'}
          </p>
        </div>

        {/* Template Switcher */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onTemplateChange('overview')}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              template === 'overview'
                ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc] shadow-[0_0_16px_rgba(212,175,99,0.2)]'
                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {zh ? '命盤總覽海報' : 'Overview Poster'}
          </button>
          <button
            type="button"
            onClick={() => onTemplateChange('timeline')}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              template === 'timeline'
                ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc] shadow-[0_0_16px_rgba(212,175,99,0.2)]'
                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            {zh ? '流年大事紀海報' : 'Timeline Poster'}
          </button>
        </div>

        {/* Timeline-specific customization controls */}
        {template === 'timeline' && (
          <div className="space-y-3 rounded-xl border border-[#d4af63]/30 bg-[#d4af63]/6 p-3.5 text-xs">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#f0d593]">{zh ? '時間曲線視野' : 'Curve range'}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['full', zh ? '全人生 0–90 歲' : 'Full 0–90 yrs'],
                    ['window30', zh ? '近 30 年焦點' : '30-Yr spotlight'],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRange(k)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      range === k
                        ? 'border-[#d4af63] bg-[#d4af63]/22 text-[#f8e7bc]'
                        : 'border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="flex items-center justify-between text-[11px] text-slate-300">
                <span>{zh ? '海報焦點流年' : 'Spotlight year'}</span>
                <span className="font-mono-astro font-bold text-[#f8e7bc]">
                  {focusYear}（{Math.max(0, focusYear - startYear)} {zh ? '歲' : 'yo'}）
                </span>
              </span>
              <input
                type="range"
                min={startYear}
                max={endYear}
                value={focusYear}
                onChange={(e) => onFocusYearChange(parseInt(e.target.value, 10))}
                className="w-full accent-[#d4af63]"
              />
            </label>

            {lifeEvents.length > 0 ? (
              <label className="flex cursor-pointer items-start gap-2 pt-0.5 text-[11.5px]">
                <input
                  type="checkbox"
                  checked={showUserEvents}
                  onChange={(e) => setShowUserEvents(e.target.checked)}
                  className="mt-0.5 accent-[#d4af63]"
                />
                <span className="text-slate-200">
                  {zh
                    ? `顯示我標記的人生大事與校準結果（${lifeEvents.length} 件）`
                    : `Show my marked life events & calibration (${lifeEvents.length})`}
                </span>
              </label>
            ) : (
              <button
                type="button"
                onClick={onJumpToTimeline}
                className="w-full rounded-lg border border-dashed border-[#d4af63]/45 bg-slate-950/60 px-3 py-2 text-[11px] font-semibold text-[#f0d593] transition hover:bg-[#d4af63]/12"
              >
                {zh
                  ? '＋ 前往「流年大事紀」標記你的人生大事，海報會自動同步繪製 →'
                  : '+ Mark your real milestones in Life Timeline to plot them here →'}
              </button>
            )}
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
          <input
            type="checkbox"
            checked={hide}
            onChange={(e) => setHide(e.target.checked)}
            className="mt-0.5 accent-[#d4af63]"
          />
          <span>
            <b className="text-slate-100">{zh ? '隱藏出生日期、時間與地點' : 'Hide birth date, time & place'}</b>
            <span className="block text-slate-400">
              {zh ? '建議保持勾選；取消後海報底部會顯示出生資料。' : 'Recommended on; unchecking prints your birth data at the bottom.'}
            </span>
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => download('image/png')}
            className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2.5 text-xs font-bold text-[#060913]"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
          <button
            type="button"
            onClick={() => download('image/jpeg')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/10 px-4 py-2.5 text-xs font-bold text-[#f8e7bc]"
          >
            <Download className="h-3.5 w-3.5" />
            JPG
          </button>
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-100 hover:border-[#d4af63]"
          >
            <Share2 className="h-3.5 w-3.5" />
            {zh ? '分享' : 'Share'}
          </button>
        </div>

        {msg && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-[11px] text-emerald-200">
            {msg}
          </div>
        )}
      </div>

      <div className="lg:col-span-7">
        <canvas
          ref={ref}
          className="mx-auto h-auto w-full max-w-md rounded-2xl border border-[#d4af63]/40 shadow-[0_0_40px_rgba(212,175,99,0.18)]"
        />
      </div>
    </div>
  );
}
