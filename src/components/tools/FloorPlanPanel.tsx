'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { FullPredictionReport, Locale } from '@/lib/types';

const VIEW_W = 800;
const DIRS = ['正北', '東北', '正東', '東南', '正南', '西南', '正西', '西北'] as const;
const DIR_EN: Record<string, string> = { 正北: 'North', 東北: 'Northeast', 正東: 'East', 東南: 'Southeast', 正南: 'South', 西南: 'Southwest', 正西: 'West', 西北: 'Northwest', 中宮: 'Center' };
const LUOSHU_ROWS = [[6, 1, 8], [7, 5, 3], [2, 9, 4]];
const LUOSHU_DIR: Record<number, string> = { 1: '正北', 2: '西南', 3: '正東', 4: '東南', 5: '中宮', 6: '西北', 7: '正西', 8: '東北', 9: '正南' };

type ItemType = 'bed' | 'desk' | 'door' | 'stove' | 'toilet' | 'sofa';
const ITEMS: Record<ItemType, { emoji: string; zh: string; en: string }> = {
  bed: { emoji: '🛏️', zh: '床', en: 'Bed' },
  desk: { emoji: '💼', zh: '書桌', en: 'Desk' },
  door: { emoji: '🚪', zh: '大門', en: 'Main door' },
  stove: { emoji: '🔥', zh: '爐灶', en: 'Stove' },
  toilet: { emoji: '🚽', zh: '廁所', en: 'Toilet' },
  sofa: { emoji: '🛋️', zh: '沙發', en: 'Sofa' },
};

interface Marker {
  id: string;
  type: ItemType;
  x: number;
  y: number;
}

type Verdict = 'good' | 'neutral' | 'bad';

function polar(cx: number, cy: number, angleDeg: number, r: number) {
  const a = (angleDeg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
}

function wedge(cx: number, cy: number, a0: number, a1: number, r0: number, r1: number) {
  const [x0, y0] = polar(cx, cy, a0, r0);
  const [x1, y1] = polar(cx, cy, a0, r1);
  const [x2, y2] = polar(cx, cy, a1, r1);
  const [x3, y3] = polar(cx, cy, a1, r0);
  return `M ${x0} ${y0} L ${x1} ${y1} A ${r1} ${r1} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${r0} ${r0} 0 0 0 ${x0} ${y0} Z`;
}

export function FloorPlanPanel({ report, locale }: { report: FullPredictionReport; locale: Locale }) {
  const zh = locale === 'zh-TW';
  const fs = report.fengShui;
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [imgRatio, setImgRatio] = useState(0.65);
  const viewH = Math.round(VIEW_W * imgRatio);
  const [center, setCenter] = useState({ x: VIEW_W / 2, y: viewH / 2 });
  const [radius, setRadius] = useState(195);
  const [top, setTop] = useState(0);
  const [mode, setMode] = useState<'bazhai' | 'stars'>('bazhai');
  const [opacity, setOpacity] = useState(0.85);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [placing, setPlacing] = useState<ItemType | null>(null);
  const [drag, setDrag] = useState<{ kind: 'center' } | { kind: 'marker'; id: string } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lastUrl = useRef<string | null>(null);

  useEffect(() => () => { if (lastUrl.current) URL.revokeObjectURL(lastUrl.current); }, []);

  const good = useMemo(() => {
    const m = new Map<string, { label: string; labelEn: string; use: string; useEn: string }>();
    fs.auspiciousDirections.forEach((d) =>
      m.set(d.direction['zh-TW'], { label: d.star['zh-TW'].split('（')[0], labelEn: d.star.en.split('(')[0].trim(), use: d.use['zh-TW'], useEn: d.use.en })
    );
    return m;
  }, [fs]);
  const bad = useMemo(() => {
    const m = new Map<string, { label: string; labelEn: string; use: string; useEn: string }>();
    fs.inauspiciousDirections.forEach((d) =>
      m.set(d.direction['zh-TW'], { label: d.star['zh-TW'].split('（')[0], labelEn: d.star.en.split('(')[0].trim(), use: d.remedy['zh-TW'], useEn: d.remedy.en })
    );
    return m;
  }, [fs]);
  const stars = useMemo(() => {
    const m = new Map<string, (typeof fs.flyingStarsGrid)[number]>();
    fs.flyingStarsGrid.forEach((g) => m.set(g.direction['zh-TW'], g));
    return m;
  }, [fs]);

  const toSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * VIEW_W, y: ((clientY - r.top) / r.height) * viewH };
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
    const url = URL.createObjectURL(file);
    lastUrl.current = url;
    const img = new Image();
    img.onload = () => {
      const ratio = Math.max(0.35, Math.min(1.4, img.naturalHeight / img.naturalWidth));
      setImgRatio(ratio);
      setImgUrl(url);
      setCenter({ x: VIEW_W / 2, y: (VIEW_W * ratio) / 2 });
      setRadius(Math.min(220, (VIEW_W * ratio) / 2 - 36));
      setMarkers([]);
    };
    img.src = url;
  };

  const clearImage = () => {
    if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
    lastUrl.current = null;
    setImgUrl(null);
    setImgRatio(0.65);
    setCenter({ x: VIEW_W / 2, y: (VIEW_W * 0.65) / 2 });
    setRadius(195);
    setMarkers([]);
  };

  const locate = (x: number, y: number): string => {
    const dx = x - center.x;
    const dy = y - center.y;
    if (Math.hypot(dx, dy) < radius * 0.14) return '中宮';
    const sa = (Math.atan2(dx, -dy) * 180) / Math.PI;
    const az = (((sa + top) % 360) + 360) % 360;
    return DIRS[Math.round(az / 45) % 8];
  };

  const judge = (type: ItemType, dir: string): { v: Verdict; zh: string; en: string } => {
    const g = good.get(dir);
    const b = bad.get(dir);
    const star = stars.get(dir);
    let v: Verdict = 'neutral';
    let t = { zh: '位於中宮／平位，影響中性。', en: 'Neutral position.' };
    const gl = g?.label ?? '';
    if (type === 'bed') {
      if (g && /天醫|延年|伏位/.test(gl)) { v = 'good'; t = { zh: `睡在「${gl}」方位，利健康與睡眠品質。`, en: `Sleeping in a ${g.labelEn} sector supports health and rest.` }; }
      else if (g) { v = 'neutral'; t = { zh: `落在「${gl}」吉方，但生氣位偏亢奮，較適合活動區而非睡眠。`, en: `${g.labelEn} is auspicious but stimulating — better for active zones than sleep.` }; }
      else if (b) { v = 'bad'; t = { zh: `床位落「${b.label}」凶方。${b.use}`, en: `Bed sits in ${b.labelEn}. ${b.useEn}` }; }
    } else if (type === 'desk') {
      if (g && /生氣|延年|伏位/.test(gl)) { v = 'good'; t = { zh: `書桌在「${gl}」，利事業、專注與貴人。`, en: `Desk in ${g.labelEn}: supports career, focus and helpers.` }; }
      else if (g) { v = 'good'; t = { zh: `書桌在「${gl}」吉方，整體良好。`, en: `Desk in ${g.labelEn}: generally favorable.` }; }
      else if (b) { v = 'bad'; t = { zh: `書桌落「${b.label}」凶方，易分心或口舌。${b.use}`, en: `Desk in ${b.labelEn}: distraction/friction. ${b.useEn}` }; }
    } else if (type === 'door') {
      if (g && /生氣|天醫|延年/.test(gl)) { v = 'good'; t = { zh: `大門在「${gl}」，納氣佳。`, en: `Main door in ${g.labelEn}: good intake of qi.` }; }
      else if (g) { v = 'neutral'; t = { zh: `大門在「${gl}」，平穩偏靜。`, en: `Main door in ${g.labelEn}: calm, neutral.` }; }
      else if (b) { v = 'bad'; t = { zh: `大門落「${b.label}」凶方。${b.use}`, en: `Main door in ${b.labelEn}. ${b.useEn}` }; }
    } else if (type === 'stove') {
      if (b) { v = 'good'; t = { zh: `爐灶「坐凶向吉」：灶位在「${b.label}」，灶口宜朝吉方。`, en: `Stove sits on an inauspicious sector (${b.labelEn}); face the burners toward an auspicious direction.` }; }
      else if (g) { v = 'neutral'; t = { zh: `爐灶壓在「${gl}」吉方，略可惜；有空間可考慮改放凶位。`, en: `Stove occupies a ${g.labelEn} sector — a bit wasteful if you can relocate it.` }; }
    } else if (type === 'toilet') {
      if (b) { v = 'good'; t = { zh: `廁所在「${b.label}」凶方，以凶制凶，合宜。保持乾燥通風。`, en: `Toilet in ${b.labelEn}: using a weak sector for it is appropriate. Keep it dry and ventilated.` }; }
      else if (g) { v = 'bad'; t = { zh: `廁所佔了「${gl}」吉方，浪費好位置；可加強通風與乾燥。`, en: `Toilet occupies a ${g.labelEn} sector — wasteful; improve ventilation.` }; }
    } else if (type === 'sofa') {
      if (g) { v = 'good'; t = { zh: `沙發在「${gl}」，利家人互動與待客。`, en: `Sofa in ${g.labelEn}: good for family and guests.` }; }
      else if (b) { v = 'neutral'; t = { zh: `沙發落「${b.label}」，建議多留動線與柔和照明。`, en: `Sofa in ${b.labelEn}: keep pathways open and light soft.` }; }
    }
    if (star && star.quality === 'caution') {
      t = { zh: `${t.zh} ⚠ 今年「${star.starName['zh-TW']}」飛臨此方，宜靜不宜動土。`, en: `${t.en} ⚠ This year's ${star.starName.en} star visits this sector — keep it calm.` };
      if (v === 'good') v = 'neutral';
    }
    return { v, ...t };
  };

  const onPointerDownBg = (e: React.PointerEvent) => {
    if (!placing) return;
    const p = toSvg(e.clientX, e.clientY);
    setMarkers((m) => [...m, { id: `${Date.now()}-${m.length}`, type: placing, x: p.x, y: p.y }]);
    setPlacing(null);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e.clientX, e.clientY);
    const x = Math.max(0, Math.min(VIEW_W, p.x));
    const y = Math.max(0, Math.min(viewH, p.y));
    if (drag.kind === 'center') setCenter({ x, y });
    else setMarkers((ms) => ms.map((m) => (m.id === drag.id ? { ...m, x, y } : m)));
  };

  const fontS = Math.max(9, radius / 15);
  const vColor: Record<Verdict, string> = { good: '#34d399', neutral: '#f0d593', bad: '#fb7185' };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-celestial text-lg font-bold text-[#f8e7bc]">{zh ? '家居／辦公風水平面圖（八宅 × 流年飛星疊圖）' : 'Floor-plan Feng Shui overlay (BaZhai × annual Flying Stars)'}</h3>
            <p className="text-[11px] text-slate-400">
              {zh ? `你的命卦：${fs.mingGuaName['zh-TW']}。圖片只在瀏覽器內顯示，不會上傳。` : `Your Ming Gua: ${fs.mingGuaName.en}. Images stay in your browser and are never uploaded.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d4af63]/45 bg-[#d4af63]/10 px-3 py-2 text-xs font-semibold text-[#f0d593] hover:bg-[#d4af63]/20">
              <ImagePlus className="h-3.5 w-3.5" />
              {zh ? '上傳平面圖' : 'Upload plan'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            {imgUrl && (
              <button type="button" onClick={clearImage} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300 hover:border-rose-400">
                <Trash2 className="h-3.5 w-3.5" /> {zh ? '移除圖片' : 'Remove'}
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 text-[11px] text-slate-300 sm:grid-cols-4">
          <label className="space-y-1"><span>{zh ? `圖面「上方」朝向：${top}°（0=正北）` : `Plan “up” points to: ${top}° (0 = North)`}</span>
            <input type="range" min={0} max={359} value={top} onChange={(e) => setTop(parseInt(e.target.value, 10))} className="w-full accent-[#d4af63]" />
          </label>
          <label className="space-y-1"><span>{zh ? `疊圖大小：${Math.round(radius)}` : `Overlay size: ${Math.round(radius)}`}</span>
            <input type="range" min={90} max={Math.round(Math.min(VIEW_W, viewH) / 2 + 40)} value={radius} onChange={(e) => setRadius(parseInt(e.target.value, 10))} className="w-full accent-[#d4af63]" />
          </label>
          <label className="space-y-1"><span>{zh ? `疊圖透明度：${Math.round(opacity * 100)}%` : `Opacity: ${Math.round(opacity * 100)}%`}</span>
            <input type="range" min={20} max={100} value={Math.round(opacity * 100)} onChange={(e) => setOpacity(parseInt(e.target.value, 10) / 100)} className="w-full accent-[#d4af63]" />
          </label>
          <div className="flex items-end gap-1">
            {([['bazhai', zh ? '八宅吉凶' : 'BaZhai'], ['stars', zh ? '流年飛星' : 'Flying Stars']] as const).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setMode(k)} className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${mode === k ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-950 text-slate-400'}`}>{l}</button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400">{zh ? '點選後在圖上點一下放置：' : 'Pick, then click the plan to place:'}</span>
          {(Object.keys(ITEMS) as ItemType[]).map((k) => (
            <button key={k} type="button" onClick={() => setPlacing((p) => (p === k ? null : k))} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${placing === k ? 'border-[#d4af63] bg-[#d4af63]/25 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#d4af63]/60'}`}>
              {ITEMS[k].emoji} {zh ? ITEMS[k].zh : ITEMS[k].en}
            </button>
          ))}
          {placing && <span className="animate-pulse text-[11px] text-[#f0d593]">← {zh ? '現在點擊平面圖放置' : 'now click the plan'}</span>}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${viewH}`}
            className={`h-auto w-full select-none ${placing ? 'cursor-copy' : ''}`}
            style={{ touchAction: drag ? 'none' : 'pan-y' }}
            onPointerDown={onPointerDownBg}
            onPointerMove={onMove}
            onPointerUp={() => setDrag(null)}
            onPointerLeave={() => setDrag(null)}
          >
            <rect width={VIEW_W} height={viewH} fill="#0a1022" />
            {imgUrl ? (
              <image href={imgUrl} x="0" y="0" width={VIEW_W} height={viewH} preserveAspectRatio="none" opacity="0.92" />
            ) : (
              <g stroke="rgba(148,163,184,0.18)" fill="none">
                {Array.from({ length: 16 }).map((_, i) => <line key={`v${i}`} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2={viewH} />)}
                {Array.from({ length: Math.floor(viewH / 50) }).map((_, i) => <line key={`h${i}`} x1="0" y1={(i + 1) * 50} x2={VIEW_W} y2={(i + 1) * 50} />)}
                <rect x="90" y="60" width={VIEW_W - 180} height={viewH - 120} stroke="rgba(226,232,240,0.55)" strokeWidth="3" />
                <line x1="360" y1="60" x2="360" y2={viewH * 0.55} stroke="rgba(226,232,240,0.4)" strokeWidth="2" />
                <line x1="360" y1={viewH * 0.55} x2={VIEW_W - 90} y2={viewH * 0.55} stroke="rgba(226,232,240,0.4)" strokeWidth="2" />
                <text x={VIEW_W / 2} y={viewH - 26} textAnchor="middle" fontSize="15" fill="rgba(203,213,225,0.9)" stroke="none">{zh ? '範例格局：請上傳你的平面圖，或直接在此練習' : 'Sample layout — upload your plan or practice here'}</text>
              </g>
            )}

            <g opacity={opacity}>
              {mode === 'bazhai' &&
                DIRS.map((d, i) => {
                  const ang = i * 45 - top;
                  const g = good.get(d);
                  const b = bad.get(d);
                  const [lx, ly] = polar(center.x, center.y, ang, radius * 0.66);
                  return (
                    <g key={d}>
                      <path d={wedge(center.x, center.y, ang - 22.5, ang + 22.5, radius * 0.2, radius)} fill={g ? 'rgba(52,211,153,0.3)' : b ? 'rgba(251,113,133,0.3)' : 'rgba(148,163,184,0.18)'} stroke="rgba(248,231,188,0.55)" />
                      <text x={lx} y={ly - fontS * 0.2} textAnchor="middle" fontSize={fontS * 1.1} fontWeight="700" fill="#f8e7bc">{zh ? d : DIR_EN[d]}</text>
                      <text x={lx} y={ly + fontS * 1.1} textAnchor="middle" fontSize={fontS} fill={g ? '#a7f3d0' : b ? '#fecdd3' : '#cbd5e1'}>{g ? (zh ? g.label : g.labelEn) : b ? (zh ? b.label : b.labelEn) : '—'}</text>
                    </g>
                  );
                })}
              {mode === 'stars' && (
                <g transform={`rotate(${-top} ${center.x} ${center.y})`}>
                  {LUOSHU_ROWS.map((row, r) =>
                    row.map((pn, c) => {
                      const s = (radius * 2) / 3;
                      const x = center.x - s * 1.5 + c * s;
                      const y = center.y - s * 1.5 + r * s;
                      const cell = stars.get(LUOSHU_DIR[pn]) ?? fs.flyingStarsGrid.find((g) => g.palaceNum === pn);
                      const q = cell?.quality;
                      return (
                        <g key={pn}>
                          <rect x={x} y={y} width={s} height={s} fill={q === 'auspicious' ? 'rgba(52,211,153,0.3)' : q === 'caution' ? 'rgba(251,113,133,0.32)' : 'rgba(148,163,184,0.2)'} stroke="rgba(248,231,188,0.55)" />
                          <g transform={`rotate(${top} ${x + s / 2} ${y + s / 2})`}>
                            <text x={x + s / 2} y={y + s * 0.5} textAnchor="middle" fontSize={s * 0.34} fontWeight="700" fill="#f8e7bc">{cell?.starNum}</text>
                            <text x={x + s / 2} y={y + s * 0.7} textAnchor="middle" fontSize={fontS * 0.95} fill="#e2e8f0">{cell ? (zh ? cell.starName['zh-TW'].split('（')[0] : cell.starName.en) : ''}</text>
                            <text x={x + s / 2} y={y + s * 0.88} textAnchor="middle" fontSize={fontS * 0.85} fill="#94a3b8">{zh ? LUOSHU_DIR[pn] : DIR_EN[LUOSHU_DIR[pn]]}</text>
                          </g>
                        </g>
                      );
                    })
                  )}
                </g>
              )}
            </g>

            {/* North indicator */}
            {(() => {
              const [nx, ny] = polar(center.x, center.y, -top, radius + 16);
              return <text x={nx} y={ny + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill="#38bdf8">{zh ? '北' : 'N'}</text>;
            })()}

            {/* Center handle */}
            <g className="cursor-move" onPointerDown={(e) => { e.stopPropagation(); setDrag({ kind: 'center' }); }}>
              <circle cx={center.x} cy={center.y} r="13" fill="rgba(6,9,19,0.85)" stroke="#f0d593" strokeWidth="2" />
              <text x={center.x} y={center.y + 4} textAnchor="middle" fontSize="11" fill="#f0d593">✥</text>
            </g>

            {/* Markers */}
            {markers.map((m) => {
              const j = judge(m.type, locate(m.x, m.y));
              return (
                <g key={m.id} className="cursor-grab" onPointerDown={(e) => { e.stopPropagation(); setDrag({ kind: 'marker', id: m.id }); }}>
                  <circle cx={m.x} cy={m.y} r="19" fill="rgba(6,9,19,0.88)" stroke={vColor[j.v]} strokeWidth="3" />
                  <text x={m.x} y={m.y + 7} textAnchor="middle" fontSize="20">{ITEMS[m.type].emoji}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="text-[11px] text-slate-500">{zh ? '操作：拖曳中心 ✥ 對準住宅中心；用「圖面上方朝向」滑桿對齊真實羅盤方位；拖曳家具圖示即時重新判斷。八宅與飛星為傳統理氣法，請與實際使用習慣一併考量。' : 'Drag ✥ to the home’s center; use the “up” slider to match a real compass; drag furniture to re-evaluate instantly. BaZhai and Flying Stars are traditional systems — weigh them with practical use.'}</p>
      </div>

      {markers.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="text-sm font-bold text-[#f8e7bc]">{zh ? '你擺放的家具・即時判斷' : 'Your placements · live verdicts'}</div>
          {markers.map((m) => {
            const dir = locate(m.x, m.y);
            const j = judge(m.type, dir);
            return (
              <div key={m.id} className="flex items-start gap-3 rounded-xl border bg-slate-950/70 p-3 text-xs" style={{ borderColor: `${vColor[j.v]}66` }}>
                <div className="text-2xl">{ITEMS[m.type].emoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <b className="text-white">{zh ? ITEMS[m.type].zh : ITEMS[m.type].en}</b>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-slate-300">{zh ? dir : DIR_EN[dir]}</span>
                    <span className="rounded px-1.5 py-0.5 font-bold" style={{ color: vColor[j.v], background: `${vColor[j.v]}22` }}>{j.v === 'good' ? (zh ? '吉' : 'Good') : j.v === 'bad' ? (zh ? '凶' : 'Poor') : zh ? '平' : 'Neutral'}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{zh ? j.zh : j.en}</p>
                </div>
                <button type="button" onClick={() => setMarkers((ms) => ms.filter((x) => x.id !== m.id))} aria-label="remove" className="text-slate-500 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-2 text-sm font-bold text-[#f8e7bc]">{zh ? '你的理想擺位速查' : 'Your ideal placements'}</div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {fs.auspiciousDirections.map((d, i) => (
            <div key={i} className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
              <div className="font-bold text-emerald-300">{d.star[locale].split(/[（(]/)[0]}・{zh ? d.direction['zh-TW'] : d.direction.en}</div>
              <p className="mt-1 text-slate-300">{d.use[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
