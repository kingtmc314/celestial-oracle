'use client';

import React, { useMemo, useState } from 'react';
import { HeartHandshake, Loader2 } from 'lucide-react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import {
  buildPartnerReport,
  calculateCoupleDates,
  computeSynastryVisual,
  PartnerSpec,
  SynAspect,
  SynRadarAxis,
  SynastryVisual,
} from '@/lib/engines/synastryVisual';

const SIGNS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const EL_ORDER = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const;
const EL_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const EL_COLOR: Record<string, string> = { Wood: '#34d399', Fire: '#fb7185', Earth: '#f5b43c', Metal: '#cbd5e1', Water: '#38bdf8' };
const ASPECT_COLOR = (a: SynAspect) => (a.type === 'conj' ? '#f0d593' : a.harmonious ? '#34d399' : '#fb7185');

export function RadarChart({ axes, locale }: { axes: SynRadarAxis[]; locale: Locale }) {
  const cx = 150;
  const cy = 150;
  const R = 98;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a)] as const;
  };
  const poly = axes.map((a, i) => pt(i, a.score / 100).join(',')).join(' ');
  return (
    <svg viewBox="0 0 300 300" className="mx-auto h-auto w-full max-w-[300px]">
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon key={r} points={axes.map((_, i) => pt(i, r).join(',')).join(' ')} fill="none" stroke="rgba(148,163,184,0.22)" />
      ))}
      {axes.map((_, i) => (
        <line key={i} x1={cx} y1={cy} x2={pt(i, 1)[0]} y2={pt(i, 1)[1]} stroke="rgba(148,163,184,0.2)" />
      ))}
      <polygon points={poly} fill="rgba(212,175,99,0.28)" stroke="#f0d593" strokeWidth="2" className="anim-pop" />
      {axes.map((a, i) => {
        const [x, y] = pt(i, a.score / 100);
        const [lx, ly] = pt(i, 1.27);
        return (
          <g key={a.id}>
            <circle cx={x} cy={y} r="4" fill="#f0d593" stroke="#060913" />
            <text x={lx} y={ly - 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#e2e8f0">{a.label[locale]}</text>
            <text x={lx} y={ly + 11} textAnchor="middle" fontSize="11" className="font-mono-astro" fill="#f0d593">{a.score}</text>
          </g>
        );
      })}
    </svg>
  );
}

function BiWheel({ vis, hover, locale }: { vis: SynastryVisual; hover: number | null; locale: Locale }) {
  const C = 260;
  const pos = (lon: number, r: number) => {
    const rad = ((180 - (lon - vis.aAsc)) * Math.PI) / 180;
    return [C + r * Math.cos(rad), C - r * Math.sin(rad)] as const;
  };
  return (
    <svg viewBox="0 0 520 520" className="mx-auto h-auto w-full max-w-[520px]">
      <circle cx={C} cy={C} r="238" fill="rgba(10,16,34,0.8)" stroke="rgba(212,175,99,0.5)" />
      <circle cx={C} cy={C} r="206" fill="none" stroke="rgba(212,175,99,0.3)" />
      <circle cx={C} cy={C} r="168" fill="none" stroke="rgba(56,189,248,0.2)" strokeDasharray="2 5" />
      <circle cx={C} cy={C} r="126" fill="none" stroke="rgba(212,175,99,0.25)" />
      {SIGNS.map((g, k) => {
        const [x1, y1] = pos(k * 30, 206);
        const [x2, y2] = pos(k * 30, 238);
        const [tx, ty] = pos(k * 30 + 15, 222);
        return (
          <g key={k}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(212,175,99,0.4)" />
            <text x={tx} y={ty + 5} textAnchor="middle" fontSize="15" fill="#e8cc88">{g}</text>
          </g>
        );
      })}
      {/* aspect lines */}
      {vis.aspects.slice(0, 26).map((a, i) => {
        const pa = vis.aPlanets.find((p) => p.id === a.a);
        const pb = vis.bPlanets.find((p) => p.id === a.b);
        if (!pa || !pb) return null;
        const [x1, y1] = pos(pa.lon, 120);
        const [x2, y2] = pos(pb.lon, 120);
        const active = hover === i;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ASPECT_COLOR(a)} strokeWidth={active ? 3.5 : 1.3} strokeOpacity={hover === null ? 0.55 : active ? 1 : 0.1} strokeDasharray={a.harmonious ? undefined : '5 3'} />
        );
      })}
      {vis.aPlanets.map((p) => {
        const [x, y] = pos(p.lon, 146);
        const [tx, ty] = pos(p.lon, 124);
        return (
          <g key={`a${p.id}`}>
            <circle cx={tx} cy={ty} r="2.5" fill="#f0d593" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fill="#f0d593">{p.symbol}</text>
          </g>
        );
      })}
      {vis.bPlanets.map((p) => {
        const [x, y] = pos(p.lon, 186);
        const [tx, ty] = pos(p.lon, 124);
        return (
          <g key={`b${p.id}`}>
            <circle cx={tx} cy={ty} r="2.5" fill="#38bdf8" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fill="#38bdf8">{p.symbol}</text>
          </g>
        );
      })}
      <text x={C} y={C - 6} textAnchor="middle" fontSize="12" fill="#f0d593">{vis.aLabel}</text>
      <text x={C} y={C + 12} textAnchor="middle" fontSize="12" fill="#38bdf8">{vis.bLabel}</text>
      <text x={C} y={C + 30} textAnchor="middle" fontSize="10" fill="#64748b">{locale === 'zh-TW' ? '內圈＝你・外圈＝對方' : 'inner = you · outer = partner'}</text>
    </svg>
  );
}

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
}

export function SynastryPanel({ report, input, locale }: Props) {
  const zh = locale === 'zh-TW';
  const [spec, setSpec] = useState<PartnerSpec>({
    label: input.partner?.label || '',
    birthDate: input.partner?.enabled && input.partner.birthDate ? input.partner.birthDate : '1988-11-21',
    birthTime: '12:00',
    timeUnknown: true,
    gender: input.gender === 'female' ? 'male' : 'female',
    relation: input.partner?.relationshipType || 'romance',
  });
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ vis: SynastryVisual; partner: FullPredictionReport } | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [purpose, setPurpose] = useState<'romance' | 'contract' | 'business' | 'moving'>('romance');

  const run = () => {
    setBusy(true);
    setTimeout(() => {
      try {
        const partner = buildPartnerReport(input, spec);
        const vis = computeSynastryVisual(report, partner, zh ? '你' : 'You', spec.label || (zh ? '對方' : 'Partner'));
        setRes({ vis, partner });
      } finally {
        setBusy(false);
      }
    }, 40);
  };

  const dates = useMemo(() => (res ? calculateCoupleDates(report, res.partner, purpose) : null), [res, report, purpose]);
  const field = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63]';

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
          <HeartHandshake className="h-4 w-4 text-[#f0d593]" />
          {zh ? '雙人合盤・互動疊圖（八字 × 星盤 × 人類圖 × 互補五行）' : 'Synastry · Interactive Bi-Wheel (BaZi × Astrology × HD × Elements)'}
        </div>
        <div className="grid gap-3 sm:grid-cols-6">
          <label className="text-[11px] text-slate-400 sm:col-span-2">{zh ? '稱呼' : 'Name'}
            <input className={`${field} mt-1`} value={spec.label} onChange={(e) => setSpec({ ...spec, label: e.target.value })} placeholder={zh ? '例：Ken' : 'e.g. Ken'} />
          </label>
          <label className="text-[11px] text-slate-400 sm:col-span-2">{zh ? '對方國曆生日' : 'Birth date'}
            <input type="date" className={`${field} mt-1 font-mono-astro`} value={spec.birthDate} onChange={(e) => setSpec({ ...spec, birthDate: e.target.value })} />
          </label>
          <label className="text-[11px] text-slate-400 sm:col-span-2">{zh ? '出生時間' : 'Birth time'}
            <input type="time" disabled={spec.timeUnknown} className={`${field} mt-1 font-mono-astro disabled:opacity-40`} value={spec.birthTime} onChange={(e) => setSpec({ ...spec, birthTime: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-[11px] text-slate-300 sm:col-span-2">
            <input type="checkbox" checked={spec.timeUnknown} onChange={(e) => setSpec({ ...spec, timeUnknown: e.target.checked })} className="accent-[#d4af63]" />
            {zh ? '不確定時辰（以正午估算，上升點會降級）' : 'Time unknown (noon estimate)'}
          </label>
          <div className="flex gap-1 sm:col-span-2">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} type="button" onClick={() => setSpec({ ...spec, gender: g })} className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${spec.gender === g ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-950 text-slate-400'}`}>
                {g === 'male' ? (zh ? '乾造・男' : 'Male') : zh ? '坤造・女' : 'Female'}
              </button>
            ))}
          </div>
          <button type="button" onClick={run} disabled={busy || !spec.birthDate} className="btn-shine inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2 text-xs font-bold text-[#060913] disabled:opacity-50 sm:col-span-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartHandshake className="h-4 w-4" />}
            {busy ? (zh ? '推算中…' : 'Computing…') : zh ? '開始合盤' : 'Compare charts'}
          </button>
        </div>
        <p className="text-[11px] text-slate-500">
          {zh ? '對方資料只在這個分頁的記憶體裡計算，不會上傳；出生地點沿用你填寫的城市。' : 'Partner data is computed in this tab’s memory only and never uploaded; your birth city is reused.'}
        </p>
      </div>

      {res && (
        <div key={res.vis.overall + spec.birthDate} className="space-y-5 step-enter">
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="font-mono-astro text-5xl font-bold gold-text-gradient">{res.vis.overall}</div>
                <div>
                  <div className="text-xs font-bold text-[#f0d593]">{zh ? '整體契合度' : 'Overall compatibility'}</div>
                  <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-slate-200">{res.vis.verdict[locale]}</p>
                </div>
              </div>
              <div className="text-[11px] text-slate-400">
                {zh ? '人類圖：' : 'Human Design: '}<span className="text-[#f0d593]">{res.vis.hd.a[locale]}</span> × <span className="text-sky-300">{res.vis.hd.b[locale]}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="glass-panel rounded-2xl p-4 sm:p-5">
              <div className="mb-2 text-xs font-bold text-[#f0d593]">{zh ? '雙人星盤疊圖（滑過下方相位列表可高亮連線）' : 'Bi-wheel (hover an aspect below to highlight its line)'}</div>
              <BiWheel vis={res.vis} hover={hover} locale={locale} />
              <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] text-slate-400">
                <span className="text-[#f0d593]">━ {zh ? '合相' : 'Conj.'}</span>
                <span className="text-emerald-300">━ {zh ? '和諧' : 'Harmonious'}</span>
                <span className="text-rose-300">┅ {zh ? '緊張' : 'Hard'}</span>
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold text-[#f0d593]">{zh ? '五維契合度雷達' : 'Five-dimension radar'}</div>
              <RadarChart axes={res.vis.radar} locale={locale} />
              <div className="space-y-1">
                {res.vis.radar.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-[11px]">
                    <div className="w-20 shrink-0 text-slate-300">{r.label[locale]}</div>
                    <div className="h-1.5 flex-1 rounded bg-slate-800"><div className="h-1.5 rounded bg-gradient-to-r from-[#b88c3a] to-[#f0d593]" style={{ width: `${r.score}%` }} /></div>
                    <div className="w-7 text-right font-mono-astro text-[#f0d593]">{r.score}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-2">
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2">
              <div className="text-xs font-bold text-[#f0d593]">{zh ? '最緊密的 8 組相位（越緊密影響越強）' : 'Tightest 8 aspects'}</div>
              {res.vis.topAspects.map((a, i) => (
                <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className={`cursor-default rounded-lg border p-2.5 text-[11.5px] transition ${hover === i ? 'border-white/60 bg-slate-800' : 'border-slate-800 bg-slate-950/70'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold" style={{ color: ASPECT_COLOR(a) }}>{a.label[locale]}</span>
                    <span className="font-mono-astro text-[10px] text-slate-500">orb {a.orb}°</span>
                  </div>
                  <p className="mt-0.5 leading-relaxed text-slate-300">{a.meaning[locale]}</p>
                </div>
              ))}
            </div>
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="text-xs font-bold text-[#f0d593]">{zh ? '八字日主與五行互補' : 'BaZi & five-element complement'}</div>
                <p className="text-xs leading-relaxed text-slate-200">{res.vis.baziRelation[locale]}</p>
                {res.vis.baziNotes.map((n, i) => <p key={i} className="text-[11.5px] text-slate-400">• {n[locale]}</p>)}
                <div className="space-y-1.5 pt-1">
                  {EL_ORDER.map((el) => {
                    const a = res.vis.elements.a[el] || 0;
                    const b = res.vis.elements.b[el] || 0;
                    const mx = Math.max(1, ...EL_ORDER.map((e) => Math.max(res.vis.elements.a[e] || 0, res.vis.elements.b[e] || 0)));
                    return (
                      <div key={el} className="flex items-center gap-2 text-[11px]">
                        <span className="w-4 font-bold" style={{ color: EL_COLOR[el] }}>{EL_ZH[el]}</span>
                        <div className="flex-1 space-y-0.5">
                          <div className="h-1.5 rounded bg-slate-800"><div className="h-1.5 rounded" style={{ width: `${(a / mx) * 100}%`, background: EL_COLOR[el] }} /></div>
                          <div className="h-1.5 rounded bg-slate-800"><div className="h-1.5 rounded opacity-60" style={{ width: `${(b / mx) * 100}%`, background: EL_COLOR[el] }} /></div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="text-[10px] text-slate-500">{zh ? '上條＝你，下條（較淡）＝對方' : 'top = you, lower (faded) = partner'}</div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1.5"><div className="font-bold text-emerald-300">{zh ? '你們的優勢' : 'Strengths'}</div>{res.vis.strengths.map((s, i) => <p key={i} className="text-slate-200">• {s[locale]}</p>)}</div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5"><div className="font-bold text-amber-300">{zh ? '需要經營' : 'Needs care'}</div>{res.vis.watchouts.map((s, i) => <p key={i} className="text-slate-200">• {s[locale]}</p>)}</div>
              </div>
            </div>
          </div>

          {dates && (
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#f8e7bc]">{zh ? '兩人都避沖的關係吉日' : 'Golden dates safe for both of you'}</div>
                <div className="flex gap-1.5">
                  {([['romance', zh ? '約會表白' : 'Romance'], ['contract', zh ? '簽約' : 'Contract'], ['business', zh ? '合作開張' : 'Launch'], ['moving', zh ? '同居搬家' : 'Moving in']] as const).map(([k, l]) => (
                    <button key={k} type="button" onClick={() => setPurpose(k)} className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${purpose === k ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {dates.topDates.slice(0, 3).map((d, i) => (
                  <div key={d.dateStr} className="rounded-xl border border-[#d4af63]/40 bg-slate-950/75 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between"><span className="font-mono-astro font-bold text-[#f8e7bc]">#{i + 1} {d.dateStr}</span><span className="font-mono-astro text-emerald-300">{d.score}</span></div>
                    <div className="text-slate-400">{d.lunarDateZh} · {d.dayGanZhi}日 · {d.zhiXing}日</div>
                    <div className="text-slate-300">{zh ? '吉時：' : 'Hours: '}{d.bestHours.slice(0, 2).join('、') || '—'}</div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">{dates.conditionEcho[dates.conditionEcho.length - 2]?.[locale]}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
