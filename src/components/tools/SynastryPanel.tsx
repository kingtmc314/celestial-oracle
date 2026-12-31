'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Loader2,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { isMotionOff, useCountUp } from '@/lib/hooks';
import { VaultProfile } from '@/lib/vault';
import {
  AspectType,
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
const EL_COLOR: Record<string, string> = {
  Wood: '#34d399',
  Fire: '#fb7185',
  Earth: '#f5b43c',
  Metal: '#cbd5e1',
  Water: '#38bdf8',
};
const ASPECT_COLOR = (a: SynAspect) => (a.type === 'conj' ? '#f0d593' : a.harmonious ? '#34d399' : '#fb7185');
const ASPECT_SYM: Record<AspectType, string> = {
  conj: '☌',
  sext: '⚹',
  sq: '□',
  tri: '△',
  opp: '☍',
};
const ASPECT_TAG: Record<AspectType, { zh: string; en: string }> = {
  conj: { zh: '合相 0°', en: 'Conj 0°' },
  sext: { zh: '六分 60°', en: 'Sext 60°' },
  sq: { zh: '四分 90°', en: 'Sq 90°' },
  tri: { zh: '三分 120°', en: 'Trine 120°' },
  opp: { zh: '對分 180°', en: 'Opp 180°' },
};

type AspectFilter = 'all' | 'harmonious' | 'hard';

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
        <polygon
          key={r}
          points={axes.map((_, i) => pt(i, r).join(',')).join(' ')}
          fill="none"
          stroke="rgba(148,163,184,0.22)"
        />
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
            <text x={lx} y={ly - 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#e2e8f0">
              {a.label[locale]}
            </text>
            <text x={lx} y={ly + 11} textAnchor="middle" fontSize="11" className="font-mono-astro" fill="#f0d593">
              {a.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function AnimatedScore({ score }: { score: number }) {
  const val = useCountUp(score, 1100);
  return <div className="font-mono-astro text-5xl font-bold gold-text-gradient">{val}</div>;
}

interface BiWheelProps {
  vis: SynastryVisual;
  activeAspect: SynAspect | null;
  filter: AspectFilter;
  selectedPlanet: { owner: 'a' | 'b'; id: string } | null;
  onSelectPlanet: (p: { owner: 'a' | 'b'; id: string } | null) => void;
  onSelectAspect: (a: SynAspect) => void;
  locale: Locale;
}

function spreadDisplayLons(planets: { id: string; lon: number }[], minGap = 11): Record<string, number> {
  const sorted = [...planets]
    .map((p) => ({ id: p.id, lon: ((p.lon % 360) + 360) % 360, disp: ((p.lon % 360) + 360) % 360 }))
    .sort((a, b) => a.lon - b.lon);
  const n = sorted.length;
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < n; i++) {
      const a = sorted[i];
      const b = sorted[(i + 1) % n];
      const gap = i === n - 1 ? b.disp + 360 - a.disp : b.disp - a.disp;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        a.disp = (a.disp - push + 360) % 360;
        b.disp = (b.disp + push) % 360;
      }
    }
  }
  return Object.fromEntries(sorted.map((s) => [s.id, s.disp]));
}

function BiWheel({
  vis,
  activeAspect,
  filter,
  selectedPlanet,
  onSelectPlanet,
  onSelectAspect,
  locale,
}: BiWheelProps) {
  const C = 260;
  const pos = (lon: number, r: number) => {
    const rad = ((180 - (lon - vis.aAsc)) * Math.PI) / 180;
    return [C + r * Math.cos(rad), C - r * Math.sin(rad)] as const;
  };
  const aDisp = spreadDisplayLons(vis.aPlanets, 12.5);
  const bDisp = spreadDisplayLons(vis.bPlanets, 10.5);

  const visibleAspects = vis.aspects.slice(0, 28).filter((a) => {
    if (filter === 'harmonious' && !a.harmonious) return false;
    if (filter === 'hard' && a.harmonious) return false;
    if (selectedPlanet) {
      return selectedPlanet.owner === 'a' ? a.a === selectedPlanet.id : a.b === selectedPlanet.id;
    }
    return true;
  });

  const isSameAspect = (x: SynAspect, y: SynAspect | null) =>
    y !== null && x.a === y.a && x.b === y.b && x.type === y.type;

  const activePa = activeAspect ? vis.aPlanets.find((p) => p.id === activeAspect.a) : null;
  const activePb = activeAspect ? vis.bPlanets.find((p) => p.id === activeAspect.b) : null;
  const activePathD =
    activePa && activePb
      ? (() => {
          const [x1, y1] = pos(activePa.lon, 120);
          const [x2, y2] = pos(activePb.lon, 120);
          // Subtle curve toward the center for visual elegance
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const cx = mx + (C - mx) * 0.14;
          const cy = my + (C - my) * 0.14;
          return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        })()
      : null;

  return (
    <svg viewBox="0 0 520 520" className="mx-auto h-auto w-full max-w-[520px] select-none">
      <defs>
        <filter id="synGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="synCenterGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(212,175,99,0.16)" />
          <stop offset="100%" stopColor="rgba(10,16,34,0)" />
        </radialGradient>
      </defs>

      <g className="syn-wheel-in">
        {/* Outer zodiac & ambient aura */}
        <circle cx={C} cy={C} r="244" fill="none" stroke="rgba(212,175,99,0.16)" strokeDasharray="3 6" className="spin-slow" style={{ transformOrigin: `${C}px ${C}px` }} />
        <circle cx={C} cy={C} r="238" fill="rgba(10,16,34,0.85)" stroke="rgba(212,175,99,0.52)" strokeWidth="1.4" />
        <circle cx={C} cy={C} r="206" fill="none" stroke="rgba(212,175,99,0.3)" />
        <circle cx={C} cy={C} r="168" fill="none" stroke="rgba(56,189,248,0.22)" strokeDasharray="2 5" />
        <circle cx={C} cy={C} r="126" fill="url(#synCenterGlow)" stroke="rgba(212,175,99,0.28)" />

        {SIGNS.map((g, k) => {
          const [x1, y1] = pos(k * 30, 206);
          const [x2, y2] = pos(k * 30, 238);
          const [tx, ty] = pos(k * 30 + 15, 222);
          return (
            <g key={k}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(212,175,99,0.35)" />
              <text x={tx} y={ty + 5} textAnchor="middle" fontSize="15" fill="#e8cc88">
                {g}
              </text>
            </g>
          );
        })}

        {/* Aspect chords */}
        {visibleAspects.map((a, i) => {
          const pa = vis.aPlanets.find((p) => p.id === a.a);
          const pb = vis.bPlanets.find((p) => p.id === a.b);
          if (!pa || !pb) return null;
          const [x1, y1] = pos(pa.lon, 120);
          const [x2, y2] = pos(pb.lon, 120);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const cx = mx + (C - mx) * 0.14;
          const cy = my + (C - my) * 0.14;
          const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          const isActive = isSameAspect(a, activeAspect);
          const dimmed = activeAspect !== null && !isActive;
          return (
            <path
              key={`${a.a}-${a.b}-${a.type}-${i}`}
              d={d}
              pathLength={1}
              fill="none"
              stroke={ASPECT_COLOR(a)}
              strokeWidth={isActive ? 3.2 : selectedPlanet ? 2 : 1.35}
              strokeOpacity={isActive ? 1 : dimmed ? 0.14 : 0.62}
              strokeDasharray={a.harmonious ? undefined : '5 3'}
              className="cursor-pointer transition-opacity duration-300 draw-line"
              style={{ animationDelay: `${Math.min(i * 45, 700)}ms` }}
              onClick={() => onSelectAspect(a)}
            />
          );
        })}

        {/* Highlighted active aspect chord with animated energy flow & traveling orb */}
        {activeAspect && activePathD && (
          <g pointerEvents="none" filter="url(#synGlow)">
            <path
              d={activePathD}
              fill="none"
              stroke={ASPECT_COLOR(activeAspect)}
              strokeWidth="4"
              strokeOpacity="0.35"
            />
            <path
              d={activePathD}
              fill="none"
              stroke={ASPECT_COLOR(activeAspect)}
              strokeWidth="2.4"
              className="syn-dash-flow"
            />
            {!isMotionOff() && (
              <circle r="4.5" fill="#ffffff" stroke={ASPECT_COLOR(activeAspect)} strokeWidth="2">
                <animateMotion dur="2.1s" repeatCount="indefinite" path={activePathD} />
              </circle>
            )}
          </g>
        )}

        {/* Inner ring: Your planets (clickable, de-overlapped glyphs with true-degree hairline ticks) */}
        {vis.aPlanets.map((p) => {
          const [x, y] = pos(aDisp[p.id] ?? p.lon, 146);
          const [tx, ty] = pos(p.lon, 122);
          const isHot = activeAspect?.a === p.id || (selectedPlanet?.owner === 'a' && selectedPlanet.id === p.id);
          return (
            <g
              key={`a-${p.id}`}
              className="cursor-pointer"
              onClick={() =>
                onSelectPlanet(
                  selectedPlanet?.owner === 'a' && selectedPlanet.id === p.id ? null : { owner: 'a', id: p.id }
                )
              }
            >
              <title>{`${vis.aLabel} ${p.name[locale]}`}</title>
              <line
                x1={x}
                y1={y}
                x2={tx}
                y2={ty}
                stroke="#f0d593"
                strokeWidth={isHot ? 1.5 : 0.7}
                strokeOpacity={isHot ? 0.8 : 0.28}
              />
              {isHot && (
                <circle cx={x} cy={y} r="15" fill="rgba(240,213,147,0.16)" stroke="#f0d593" strokeWidth="1.4" className="syn-halo-ring" />
              )}
              <circle cx={tx} cy={ty} r={isHot ? 4 : 2.5} fill="#f0d593" />
              <circle
                cx={x}
                cy={y}
                r="12"
                fill={isHot ? 'rgba(240,213,147,0.24)' : 'rgba(6,9,19,0.78)'}
                stroke={isHot ? '#f0d593' : 'rgba(240,213,147,0.3)'}
                strokeWidth={isHot ? 1.5 : 0.9}
              />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={isHot ? '16' : '14'} fill="#f8e7bc">
                {p.symbol}
              </text>
            </g>
          );
        })}

        {/* Outer ring: Partner planets (clickable, de-overlapped glyphs with true-degree hairline ticks) */}
        {vis.bPlanets.map((p) => {
          const [x, y] = pos(bDisp[p.id] ?? p.lon, 186);
          const [tx, ty] = pos(p.lon, 122);
          const isHot = activeAspect?.b === p.id || (selectedPlanet?.owner === 'b' && selectedPlanet.id === p.id);
          return (
            <g
              key={`b-${p.id}`}
              className="cursor-pointer"
              onClick={() =>
                onSelectPlanet(
                  selectedPlanet?.owner === 'b' && selectedPlanet.id === p.id ? null : { owner: 'b', id: p.id }
                )
              }
            >
              <title>{`${vis.bLabel} ${p.name[locale]}`}</title>
              <line
                x1={x}
                y1={y}
                x2={tx}
                y2={ty}
                stroke="#38bdf8"
                strokeWidth={isHot ? 1.5 : 0.65}
                strokeOpacity={isHot ? 0.7 : 0.22}
              />
              {isHot && (
                <circle cx={x} cy={y} r="15" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="1.4" className="syn-halo-ring" />
              )}
              <circle cx={tx} cy={ty} r={isHot ? 4 : 2.5} fill="#38bdf8" />
              <circle
                cx={x}
                cy={y}
                r="12"
                fill={isHot ? 'rgba(56,189,248,0.24)' : 'rgba(6,9,19,0.78)'}
                stroke={isHot ? '#38bdf8' : 'rgba(56,189,248,0.32)'}
                strokeWidth={isHot ? 1.5 : 0.9}
              />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={isHot ? '16' : '14'} fill="#7dd3fc">
                {p.symbol}
              </text>
            </g>
          );
        })}

        {/* Center label */}
        <circle cx={C} cy={C} r="44" fill="rgba(6,9,19,0.82)" stroke="rgba(212,175,99,0.25)" />
        {activeAspect ? (
          <>
            <text x={C} y={C - 10} textAnchor="middle" fontSize="22" fill={ASPECT_COLOR(activeAspect)}>
              {ASPECT_SYM[activeAspect.type]}
            </text>
            <text x={C} y={C + 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8e7bc">
              {ASPECT_TAG[activeAspect.type][locale === 'zh-TW' ? 'zh' : 'en']}
            </text>
            <text x={C} y={C + 25} textAnchor="middle" fontSize="10" className="font-mono-astro" fill="#94a3b8">
              orb {activeAspect.orb}°
            </text>
          </>
        ) : (
          <>
            <text x={C} y={C - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f0d593">
              {vis.aLabel}
            </text>
            <text x={C} y={C + 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#38bdf8">
              × {vis.bLabel}
            </text>
            <text x={C} y={C + 26} textAnchor="middle" fontSize="9.5" fill="#64748b">
              {locale === 'zh-TW' ? '內你・外對方' : 'in:you · out:them'}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  vault?: VaultProfile[];
  initialPartner?: PartnerSpec | null;
}

export function SynastryPanel({ report, input, locale, vault = [], initialPartner = null }: Props) {
  const zh = locale === 'zh-TW';
  const [spec, setSpec] = useState<PartnerSpec>(
    initialPartner || {
      label: input.partner?.label || '',
      birthDate: input.partner?.enabled && input.partner.birthDate ? input.partner.birthDate : '1988-11-21',
      birthTime: '12:00',
      timeUnknown: true,
      gender: input.gender === 'female' ? 'male' : 'female',
      relation: input.partner?.relationshipType || 'romance',
    }
  );
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ vis: SynastryVisual; partner: FullPredictionReport } | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [lockedIdx, setLockedIdx] = useState<number | null>(0);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [filter, setFilter] = useState<AspectFilter>('all');
  const [selectedPlanet, setSelectedPlanet] = useState<{ owner: 'a' | 'b'; id: string } | null>(null);
  const [purpose, setPurpose] = useState<'romance' | 'contract' | 'business' | 'moving'>('romance');

  const runWithSpec = (targetSpec: PartnerSpec) => {
    setBusy(true);
    setTimeout(() => {
      try {
        const partner = buildPartnerReport(input, targetSpec);
        const vis = computeSynastryVisual(
          report,
          partner,
          zh ? '你' : 'You',
          targetSpec.label || (zh ? '對方' : 'Partner')
        );
        setRes({ vis, partner });
        setLockedIdx(0);
        setHoverIdx(null);
        setSelectedPlanet(null);
        setFilter('all');
        setTourPlaying(true);
      } finally {
        setBusy(false);
      }
    }, 40);
  };

  // Auto-run if user jumped here from FamilyGraphPanel with a chosen partner
  useEffect(() => {
    if (!initialPartner) return;
    setSpec(initialPartner);
    runWithSpec(initialPartner);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPartner]);

  const filteredTop = useMemo(() => {
    if (!res) return [];
    const pool = selectedPlanet ? res.vis.aspects : res.vis.topAspects;
    return pool
      .filter((a) => {
        if (filter === 'harmonious' && !a.harmonious) return false;
        if (filter === 'hard' && a.harmonious) return false;
        if (selectedPlanet) {
          return selectedPlanet.owner === 'a' ? a.a === selectedPlanet.id : a.b === selectedPlanet.id;
        }
        return true;
      })
      .slice(0, 8);
  }, [res, filter, selectedPlanet]);

  // Interactive Aspect Tour autoplay timer
  useEffect(() => {
    if (!tourPlaying || filteredTop.length <= 1) return;
    const id = window.setInterval(() => {
      setLockedIdx((prev) => {
        const cur = prev ?? 0;
        return (cur + 1) % filteredTop.length;
      });
    }, 2800);
    return () => window.clearInterval(id);
  }, [tourPlaying, filteredTop.length]);

  const activeIdx =
    hoverIdx !== null && hoverIdx < filteredTop.length
      ? hoverIdx
      : lockedIdx !== null && lockedIdx < filteredTop.length
      ? lockedIdx
      : filteredTop.length > 0
      ? 0
      : null;
  const activeAspect = activeIdx !== null ? filteredTop[activeIdx] : null;

  const dates = useMemo(() => (res ? calculateCoupleDates(report, res.partner, purpose) : null), [res, report, purpose]);
  const field =
    'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63]';

  const pickFromVault = (v: VaultProfile) => {
    const next: PartnerSpec = {
      label: v.name,
      birthDate: v.input.birthDate,
      birthTime: v.input.birthTime || '12:00',
      timeUnknown: Boolean(v.input.birthTimeUnknown),
      gender: v.input.gender,
      relation: spec.relation,
    };
    setSpec(next);
    runWithSpec(next);
  };

  const stepTour = (dir: -1 | 1) => {
    if (filteredTop.length === 0) return;
    setTourPlaying(false);
    setHoverIdx(null);
    setLockedIdx((prev) => {
      const cur = prev ?? 0;
      return (cur + dir + filteredTop.length) % filteredTop.length;
    });
  };

  const activePlanetInfo =
    selectedPlanet && res
      ? (selectedPlanet.owner === 'a' ? res.vis.aPlanets : res.vis.bPlanets).find((p) => p.id === selectedPlanet.id)
      : null;

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
            <HeartHandshake className="h-4 w-4 text-[#f0d593]" />
            {zh
              ? '雙人合盤・互動動畫疊圖（八字 × 星盤 × 人類圖 × 互補五行）'
              : 'Synastry · Animated Bi-Wheel (BaZi × Astrology × HD × Elements)'}
          </div>
          {vault.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-400">{zh ? '從檔案庫快選：' : 'From vault:'}</span>
              {vault.slice(0, 5).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => pickFromVault(v)}
                  className="rounded-full border border-[#d4af63]/40 bg-[#d4af63]/10 px-2.5 py-0.5 font-semibold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-6">
          <label className="text-[11px] text-slate-400 sm:col-span-2">
            {zh ? '稱呼' : 'Name'}
            <input
              className={`${field} mt-1`}
              value={spec.label}
              onChange={(e) => setSpec({ ...spec, label: e.target.value })}
              placeholder={zh ? '例：Ken' : 'e.g. Ken'}
            />
          </label>
          <label className="text-[11px] text-slate-400 sm:col-span-2">
            {zh ? '對方國曆生日' : 'Birth date'}
            <input
              type="date"
              className={`${field} mt-1 font-mono-astro`}
              value={spec.birthDate}
              onChange={(e) => setSpec({ ...spec, birthDate: e.target.value })}
            />
          </label>
          <label className="text-[11px] text-slate-400 sm:col-span-2">
            {zh ? '出生時間' : 'Birth time'}
            <input
              type="time"
              disabled={spec.timeUnknown}
              className={`${field} mt-1 font-mono-astro disabled:opacity-40`}
              value={spec.birthTime}
              onChange={(e) => setSpec({ ...spec, birthTime: e.target.value })}
            />
          </label>
          <label className="flex items-center gap-2 text-[11px] text-slate-300 sm:col-span-2">
            <input
              type="checkbox"
              checked={spec.timeUnknown}
              onChange={(e) => setSpec({ ...spec, timeUnknown: e.target.checked })}
              className="accent-[#d4af63]"
            />
            {zh ? '不確定時辰（以正午估算，上升點會降級）' : 'Time unknown (noon estimate)'}
          </label>
          <div className="flex gap-1 sm:col-span-2">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSpec({ ...spec, gender: g })}
                className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold ${
                  spec.gender === g
                    ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                {g === 'male' ? (zh ? '乾造・男' : 'Male') : zh ? '坤造・女' : 'Female'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => runWithSpec(spec)}
            disabled={busy || !spec.birthDate}
            className="btn-shine inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2 text-xs font-bold text-[#060913] disabled:opacity-50 sm:col-span-2"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartHandshake className="h-4 w-4" />}
            {busy ? (zh ? '推算中…' : 'Computing…') : zh ? '開始合盤' : 'Compare charts'}
          </button>
        </div>
        <p className="text-[11px] text-slate-500">
          {zh
            ? '對方資料只在這個分頁的記憶體裡計算，不會上傳；出生地點沿用你填寫的城市。點擊星盤上的行星或按「相位動畫導覽」可互動探索每一條能量連線。'
            : 'Partner data is computed strictly in RAM. Tap any planet glyph on the bi-wheel or start the Aspect Tour to animate each energy chord.'}
        </p>
      </div>

      {res && (
        <div key={res.vis.overall + spec.birthDate + spec.label} className="space-y-5 step-enter">
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <AnimatedScore score={res.vis.overall} />
                <div>
                  <div className="text-xs font-bold text-[#f0d593]">{zh ? '整體契合度' : 'Overall compatibility'}</div>
                  <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-slate-200">{res.vis.verdict[locale]}</p>
                </div>
              </div>
              <div className="text-[11px] text-slate-400">
                {zh ? '人類圖：' : 'Human Design: '}
                <span className="text-[#f0d593]">{res.vis.hd.a[locale]}</span> ×{' '}
                <span className="text-sky-300">{res.vis.hd.b[locale]}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Interactive Animated Bi-Wheel */}
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#f0d593]">
                  {zh ? '雙人互動星盤疊圖（可點行星篩選）' : 'Interactive Bi-Wheel (tap planets to filter)'}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepTour(-1)}
                    aria-label={zh ? '上一個相位' : 'Previous aspect'}
                    className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition hover:border-[#d4af63] hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTourPlaying((p) => !p)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                      tourPlaying
                        ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#d4af63]/60'
                    }`}
                  >
                    {tourPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {tourPlaying ? (zh ? '暫停導覽' : 'Pause tour') : zh ? '相位動畫導覽' : 'Play tour'}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTour(1)}
                    aria-label={zh ? '下一個相位' : 'Next aspect'}
                    className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition hover:border-[#d4af63] hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Filter bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', zh ? '全部相位' : 'All'],
                      ['harmonious', zh ? '和諧共振' : 'Harmonious'],
                      ['hard', zh ? '張力成長' : 'Tension'],
                    ] as const
                  ).map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setFilter(k);
                        setLockedIdx(0);
                      }}
                      className={`rounded-full border px-2.5 py-0.5 font-semibold transition ${
                        filter === k
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {selectedPlanet && activePlanetInfo && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanet(null);
                      setLockedIdx(0);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-400/50 bg-sky-500/15 px-2.5 py-0.5 font-semibold text-sky-200 hover:bg-sky-500/25"
                  >
                    <span>
                      {selectedPlanet.owner === 'a' ? res.vis.aLabel : res.vis.bLabel} {activePlanetInfo.symbol}{' '}
                      {activePlanetInfo.name[locale]}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <BiWheel
                vis={res.vis}
                activeAspect={activeAspect}
                filter={filter}
                selectedPlanet={selectedPlanet}
                onSelectPlanet={(p) => {
                  setSelectedPlanet(p);
                  setLockedIdx(0);
                  setTourPlaying(false);
                }}
                onSelectAspect={(a) => {
                  const idx = filteredTop.findIndex((x) => x.a === a.a && x.b === a.b && x.type === a.type);
                  if (idx >= 0) {
                    setLockedIdx(idx);
                    setTourPlaying(false);
                  }
                }}
                locale={locale}
              />
              <div className="flex flex-wrap justify-center gap-3 text-[11px] text-slate-400">
                <span className="text-[#f0d593]">━ {zh ? '合相' : 'Conj.'}</span>
                <span className="text-emerald-300">━ {zh ? '和諧' : 'Harmonious'}</span>
                <span className="text-rose-300">┅ {zh ? '緊張' : 'Hard'}</span>
                <span className="text-slate-500">· {zh ? '光點沿弦線流動＝目前解析相位' : 'glowing orb = active chord'}</span>
              </div>
            </div>

            {/* Five-Dimension Radar */}
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold text-[#f0d593]">{zh ? '五維契合度雷達' : 'Five-dimension radar'}</div>
              <RadarChart axes={res.vis.radar} locale={locale} />
              <div className="space-y-1.5">
                {res.vis.radar.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-[11px]">
                    <div className="w-20 shrink-0 text-slate-300">{r.label[locale]}</div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-[#b88c3a] to-[#f0d593] transition-all duration-700"
                        style={{ width: `${r.score}%` }}
                      />
                    </div>
                    <div className="w-7 text-right font-mono-astro text-[#f0d593]">{r.score}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-2">
            {/* Left column: Top 8 interactive aspects */}
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#f0d593]">
                  {selectedPlanet && activePlanetInfo
                    ? zh
                      ? `${activePlanetInfo.name['zh-TW']}相關相位（共 ${filteredTop.length} 組）`
                      : `Aspects to ${activePlanetInfo.name.en} (${filteredTop.length})`
                    : zh
                    ? `最緊密的 ${filteredTop.length} 組相位（點擊鎖定／滑過高亮）`
                    : `Tightest ${filteredTop.length} aspects (click to lock)`}
                </div>
                {filteredTop.length > 0 && activeIdx !== null && (
                  <span className="font-mono-astro text-[10.5px] text-slate-400">
                    {activeIdx + 1} / {filteredTop.length}
                  </span>
                )}
              </div>
              {filteredTop.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-700 p-4 text-center text-xs text-slate-500">
                  {zh ? '目前篩選條件下沒有符合的緊密相位，請切換「全部相位」或清除行星篩選。' : 'No aspects match this filter.'}
                </div>
              )}
              {filteredTop.map((a, i) => {
                const isActive = activeIdx === i;
                return (
                  <button
                    key={`${a.a}-${a.b}-${a.type}-${i}`}
                    type="button"
                    onMouseEnter={() => {
                      setHoverIdx(i);
                      setTourPlaying(false);
                    }}
                    onMouseLeave={() => setHoverIdx(null)}
                    onClick={() => {
                      setLockedIdx(i);
                      setTourPlaying(false);
                    }}
                    className={`w-full rounded-lg border p-2.5 text-left text-[11.5px] transition ${
                      isActive
                        ? 'border-[#d4af63]/80 bg-slate-800/95 shadow-[0_0_16px_rgba(212,175,99,0.16)]'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: ASPECT_COLOR(a) }}>
                        {ASPECT_SYM[a.type]} {a.label[locale]}
                      </span>
                      <span className="font-mono-astro text-[10px] text-slate-400">orb {a.orb}°</span>
                    </div>
                    <p className="mt-0.5 leading-relaxed text-slate-300">{a.meaning[locale]}</p>
                  </button>
                );
              })}
            </div>

            {/* Right column: Active Aspect Spotlight + BaZi + Strengths/Watchouts (balanced height!) */}
            <div className="space-y-5">
              {activeAspect && (
                <div
                  key={`${activeAspect.a}-${activeAspect.b}-${activeAspect.type}`}
                  className="glass-panel step-enter rounded-2xl border-[#d4af63]/45 p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#f8e7bc]">
                      <Sparkles className="h-3.5 w-3.5 text-[#f0d593]" />
                      {tourPlaying
                        ? zh
                          ? '相位導覽動畫・正在聚焦'
                          : 'Aspect Tour · Now spotlighting'
                        : zh
                        ? '目前鎖定相位解析'
                        : 'Selected aspect spotlight'}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                        activeAspect.harmonious
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {activeAspect.harmonious ? (zh ? '和諧加分' : 'Harmonious') : zh ? '張力成長' : 'Dynamic Tension'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5">
                    <div className="text-2xl" style={{ color: ASPECT_COLOR(activeAspect) }}>
                      {ASPECT_SYM[activeAspect.type]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white">{activeAspect.label[locale]}</div>
                      <div className="font-mono-astro text-[11px] text-slate-400">
                        {ASPECT_TAG[activeAspect.type][zh ? 'zh' : 'en']} · orb {activeAspect.orb}°
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200">{activeAspect.meaning[locale]}</p>
                </div>
              )}

              <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="text-xs font-bold text-[#f0d593]">
                  {zh ? '八字日主與五行互補' : 'BaZi & five-element complement'}
                </div>
                <p className="text-xs leading-relaxed text-slate-200">{res.vis.baziRelation[locale]}</p>
                {res.vis.baziNotes.map((n, i) => (
                  <p key={i} className="text-[11.5px] text-slate-400">
                    • {n[locale]}
                  </p>
                ))}
                <div className="space-y-1.5 pt-1">
                  {EL_ORDER.map((el) => {
                    const a = res.vis.elements.a[el] || 0;
                    const b = res.vis.elements.b[el] || 0;
                    const mx = Math.max(
                      1,
                      ...EL_ORDER.map((e) => Math.max(res.vis.elements.a[e] || 0, res.vis.elements.b[e] || 0))
                    );
                    return (
                      <div key={el} className="flex items-center gap-2 text-[11px]">
                        <span className="w-4 font-bold" style={{ color: EL_COLOR[el] }}>
                          {EL_ZH[el]}
                        </span>
                        <div className="flex-1 space-y-0.5">
                          <div className="h-1.5 rounded bg-slate-800">
                            <div
                              className="h-1.5 rounded transition-all duration-700"
                              style={{ width: `${(a / mx) * 100}%`, background: EL_COLOR[el] }}
                            />
                          </div>
                          <div className="h-1.5 rounded bg-slate-800">
                            <div
                              className="h-1.5 rounded opacity-60 transition-all duration-700"
                              style={{ width: `${(b / mx) * 100}%`, background: EL_COLOR[el] }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="text-[10px] text-slate-500">
                    {zh ? '上條＝你，下條（較淡）＝對方' : 'top = you, lower (faded) = partner'}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1.5">
                  <div className="font-bold text-emerald-300">{zh ? '你們的優勢' : 'Strengths'}</div>
                  {res.vis.strengths.map((s, i) => (
                    <p key={i} className="text-slate-200">
                      • {s[locale]}
                    </p>
                  ))}
                </div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5">
                  <div className="font-bold text-amber-300">{zh ? '需要經營' : 'Needs care'}</div>
                  {res.vis.watchouts.map((s, i) => (
                    <p key={i} className="text-slate-200">
                      • {s[locale]}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {dates && (
            <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#f8e7bc]">
                  {zh ? '兩人都避沖的關係吉日' : 'Golden dates safe for both of you'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['romance', zh ? '約會表白' : 'Romance'],
                      ['contract', zh ? '簽約' : 'Contract'],
                      ['business', zh ? '合作開張' : 'Launch'],
                      ['moving', zh ? '同居搬家' : 'Moving in'],
                    ] as const
                  ).map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPurpose(k)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        purpose === k
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {dates.topDates.slice(0, 3).map((d, i) => (
                  <div
                    key={d.dateStr}
                    className="rounded-xl border border-[#d4af63]/40 bg-slate-950/75 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-astro font-bold text-[#f8e7bc]">
                        #{i + 1} {d.dateStr}
                      </span>
                      <span className="font-mono-astro text-emerald-300">{d.score}</span>
                    </div>
                    <div className="text-slate-400">
                      {d.lunarDateZh} · {d.dayGanZhi}日 · {d.zhiXing}日
                    </div>
                    <div className="text-slate-300">
                      {zh ? '吉時：' : 'Hours: '}
                      {d.bestHours.slice(0, 2).join('、') || '—'}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                {dates.conditionEcho[dates.conditionEcho.length - 2]?.[locale]}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
