'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { FullPredictionReport, Locale } from '@/lib/types';
import { ELEMENT_AURA } from '@/lib/aura';
import { canvasToBlob, drawPoster } from '@/lib/poster';

export function PosterPanel({ report, locale }: { report: FullPredictionReport; locale: Locale }) {
  const zh = locale === 'zh-TW';
  const ref = useRef<HTMLCanvasElement>(null);
  const [hide, setHide] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const aura = ELEMENT_AURA[report.bazi.dayMaster.element];

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    drawPoster(c, report, {
      locale,
      hideDetails: hide,
      auraRgb: aura.rgb,
      auraHex: aura.hex,
      auraLabel: zh ? aura.zh : aura.en,
    });
  }, [report, locale, hide, aura, zh]);

  const fileBase = `Celestial-Oracle-Poster-${report.audit.runFingerprint}`;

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
      setMsg(zh ? '此裝置不支援直接分享檔案，已改為下載，請從相簿或檔案傳送。' : 'File sharing unsupported here — downloaded instead; send it from your gallery/files.');
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4 lg:col-span-5">
        <div>
          <h3 className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">{zh ? '命盤分享海報' : 'Shareable Poster'}</h3>
          <p className="text-[11px] text-slate-400">
            {zh ? '生成帶你五行光環的精美圖片（1080×1440）。預設隱藏出生資料，只分享結論，適合發限動或傳給朋友。' : 'A 1080×1440 poster with your element aura. Birth details are hidden by default — share only the conclusions.'}
          </p>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="mt-0.5 accent-[#d4af63]" />
          <span>
            <b className="text-slate-100">{zh ? '隱藏出生日期、時間與地點' : 'Hide birth date, time & place'}</b>
            <span className="block text-slate-400">{zh ? '建議保持勾選；取消後海報底部會顯示出生資料。' : 'Recommended on; unchecking prints your birth data at the bottom.'}</span>
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => download('image/png')} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2.5 text-xs font-bold text-[#060913]"><Download className="h-3.5 w-3.5" />PNG</button>
          <button type="button" onClick={() => download('image/jpeg')} className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/10 px-4 py-2.5 text-xs font-bold text-[#f8e7bc]"><Download className="h-3.5 w-3.5" />JPG</button>
          <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-100 hover:border-[#d4af63]"><Share2 className="h-3.5 w-3.5" />{zh ? '分享' : 'Share'}</button>
        </div>
        {msg && <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 text-[11px] text-emerald-200">{msg}</div>}
      </div>
      <div className="lg:col-span-7">
        <canvas ref={ref} className="mx-auto h-auto w-full max-w-md rounded-2xl border border-[#d4af63]/40 shadow-[0_0_40px_rgba(212,175,99,0.18)]" />
      </div>
    </div>
  );
}
