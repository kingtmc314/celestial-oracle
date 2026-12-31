'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  HeartHandshake,
  Network,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { ELEMENT_AURA } from '@/lib/aura';
import { isMotionOff } from '@/lib/hooks';
import { VaultProfile } from '@/lib/vault';
import { PartnerSpec } from '@/lib/engines/synastryVisual';
import {
  buildFamilyGraph,
  EdgeCategory,
  El,
  FamilyEdge,
  FamilyMemberInput,
  FamilyNode,
  FamilyRole,
  ROLE_META,
  SAMPLE_FAMILY_MEMBERS,
} from '@/lib/engines/familyGraph';

const W = 760;
const H = 470;
const CX = W / 2;
const CY = H / 2;

const EL_ORDER: El[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const EL_ZH: Record<El, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const EDGE_COLOR: Record<EdgeCategory, string> = {
  soulmate: '#34d399',
  supportive: '#f0d593',
  dynamic: '#f59e0b',
  challenging: '#fb7185',
};

type EdgeFilter = 'all' | 'high' | 'tension';

function defaultPositions(nodes: FamilyNode[]): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = {};
  const n = nodes.length;
  if (n === 1) {
    pos[nodes[0].id] = { x: CX, y: CY };
    return pos;
  }
  if (n <= 6) {
    // Put "self" slightly above center or as focal anchor, others in a balanced orbital ring
    pos[nodes[0].id] = { x: CX, y: CY };
    const others = nodes.slice(1);
    const rx = 250;
    const ry = 165;
    others.forEach((node, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / others.length;
      pos[node.id] = {
        x: Math.round(CX + rx * Math.cos(angle)),
        y: Math.round(CY + ry * Math.sin(angle)),
      };
    });
    return pos;
  }
  const rx = 275;
  const ry = 175;
  nodes.forEach((node, idx) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    pos[node.id] = {
      x: Math.round(CX + rx * Math.cos(angle)),
      y: Math.round(CY + ry * Math.sin(angle)),
    };
  });
  return pos;
}

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  vault: VaultProfile[];
  members: FamilyMemberInput[];
  onMembersChange: React.Dispatch<React.SetStateAction<FamilyMemberInput[]>>;
  onSaveMemberToVault: (name: string, memberInput: PredictionInput) => void;
  onInspectInSynastry: (partner: PartnerSpec) => void;
}

export function FamilyGraphPanel({
  report,
  input,
  locale,
  vault,
  members,
  onMembersChange: setMembers,
  onSaveMemberToVault,
  onInspectInSynastry,
}: Props) {
  const zh = locale === 'zh-TW';
  const selfName = input.chineseName || input.englishName || (zh ? '我' : 'Me');

  // Add member form state
  const [fName, setFName] = useState('');
  const [fRole, setFRole] = useState<FamilyRole>('partner');
  const [fDate, setFDate] = useState('1989-07-15');
  const [fTime, setFTime] = useState('12:00');
  const [fUnknown, setFUnknown] = useState(true);
  const [fGender, setFGender] = useState<'male' | 'female'>(input.gender === 'female' ? 'male' : 'female');
  const [alsoVault, setAlsoVault] = useState(true);

  const [filter, setFilter] = useState<EdgeFilter>('all');
  const [showFlow, setShowFlow] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const graph = useMemo(
    () => buildFamilyGraph(report, selfName, members, input),
    [report, selfName, members, input]
  );

  // Node draggable positions
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ id: string; moved: boolean } | null>(null);

  useEffect(() => {
    const defaults = defaultPositions(graph.nodes);
    setPositions((prev) => {
      const next: Record<string, { x: number; y: number }> = {};
      for (const n of graph.nodes) {
        next[n.id] = prev[n.id] || defaults[n.id];
      }
      return next;
    });
    // Select best edge automatically when graph becomes multi-person
    if (graph.edges.length > 0 && !selectedEdgeId && !selectedNodeId) {
      setSelectedEdgeId(graph.edges[0].id);
    }
    if (selectedEdgeId && !graph.edges.some((e) => e.id === selectedEdgeId)) {
      setSelectedEdgeId(graph.edges[0]?.id ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph.nodes.map((n) => n.id).join('|')]);

  const toSvgPt = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: CX, y: CY };
    const r = svg.getBoundingClientRect();
    return {
      x: Math.max(66, Math.min(W - 66, ((clientX - r.left) / r.width) * W)),
      y: Math.max(60, Math.min(H - 60, ((clientY - r.top) / r.height) * H)),
    };
  };

  const loadSampleFamily = () => {
    const next: FamilyMemberInput[] = SAMPLE_FAMILY_MEMBERS.map((m, idx) => ({
      ...m,
      id: `sample-${idx}-${Date.now()}`,
      name: zh
        ? m.name
        : m.role === 'partner'
        ? 'Partner · Ken'
        : m.role === 'parent'
        ? 'Mom'
        : 'Brother · Leo',
    }));
    setMembers(next);
    setPositions({});
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const addMember = () => {
    const cleanName = fName.trim();
    if (!cleanName || !fDate || members.length >= 7) return;
    // Prevent accidental duplicate person (same name + birthdate)
    if (members.some((m) => m.name.trim() === cleanName && m.birthDate === fDate)) {
      setFName('');
      return;
    }
    const newId = `fam-${Date.now()}-${members.length}`;
    const entry: FamilyMemberInput = {
      id: newId,
      name: cleanName,
      role: fRole,
      birthDate: fDate,
      birthTime: fUnknown ? '12:00' : fTime || '12:00',
      timeUnknown: fUnknown,
      gender: fGender,
    };
    setMembers((prev) => [...prev, entry]);
    if (alsoVault && !vault.some((v) => v.name.trim() === cleanName && v.input.birthDate === fDate)) {
      onSaveMemberToVault(entry.name, {
        ...input,
        birthDate: entry.birthDate,
        birthTime: entry.birthTime,
        birthTimeUnknown: entry.timeUnknown,
        gender: entry.gender,
        chineseName: entry.name,
      });
    }
    setFName('');
    setPositions({});
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const updateRole = (id: string, role: FamilyRole) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  };

  const visibleEdges = graph.edges.filter((e) => {
    if (filter === 'high' && e.score < 75) return false;
    if (filter === 'tension' && e.score >= 62) return false;
    return true;
  });

  const activeEdge: FamilyEdge | null = selectedEdgeId
    ? graph.edges.find((e) => e.id === selectedEdgeId) ?? null
    : null;
  const activeNode: FamilyNode | null = selectedNodeId
    ? graph.nodes.find((n) => n.id === selectedNodeId) ?? null
    : null;

  const nodeConnectedEdges = activeNode
    ? graph.edges.filter((e) => e.sourceId === activeNode.id || e.targetId === activeNode.id)
    : [];

  const field =
    'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63]';

  const jumpToSynastry = (target: FamilyNode) => {
    const other = target.id === 'self' ? graph.nodes[1] : target;
    if (!other) return;
    onInspectInSynastry({
      label: other.name,
      birthDate: other.birthDate,
      birthTime: other.birthTime,
      timeUnknown: other.timeUnknown,
      gender: other.gender,
      relation: other.role === 'partner' ? 'romance' : other.role === 'colleague' ? 'business' : 'family',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Quick Add Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]">
              <Network className="h-4 w-4 text-[#f0d593]" />
              {zh
                ? '家人與人際關係星圖（多人五行生克 × 互動星座網路）'
                : 'Family & Group Relationship Constellation (Multi-Person BaZi × Astrology)'}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {zh
                ? '把伴侶、父母、子女、手足或夥伴加進同一張星圖（最多 8 人），拖曳節點、點擊連線查看兩兩生克與相處指南，全程本機記憶體運算。'
                : 'Map up to 8 family members or close allies in one interactive constellation. Drag nodes, tap any link for pairwise BaZi & astrology advice — 100% in RAM.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadSampleFamily}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af63]/55 bg-[#d4af63]/15 px-3 py-1.5 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/28"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {zh ? '載入示範家庭（4 人）' : 'Load 4-person demo'}
            </button>
            {members.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMembers([]);
                  setSelectedNodeId(null);
                  setSelectedEdgeId(null);
                  setPositions({});
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-rose-400 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {zh ? '清空成員' : 'Clear'}
              </button>
            )}
          </div>
        </div>

        {/* Inline add form */}
        <div className="grid gap-2.5 sm:grid-cols-12">
          <input
            value={fName}
            onChange={(e) => setFName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMember()}
            placeholder={zh ? '稱呼（例：媽媽、伴侶、女兒）' : 'Name (e.g. Mom, Partner)'}
            className={`${field} sm:col-span-3`}
          />
          <select
            value={fRole}
            onChange={(e) => setFRole(e.target.value as FamilyRole)}
            className={`${field} sm:col-span-2`}
          >
            {(['partner', 'parent', 'child', 'sibling', 'friend', 'colleague'] as FamilyRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_META[r].emoji} {zh ? ROLE_META[r].zh : ROLE_META[r].en}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={fDate}
            onChange={(e) => setFDate(e.target.value)}
            className={`${field} font-mono-astro sm:col-span-2`}
          />
          <div className="flex items-center gap-1.5 sm:col-span-2">
            <input
              type="time"
              disabled={fUnknown}
              value={fTime}
              onChange={(e) => setFTime(e.target.value)}
              className={`${field} font-mono-astro disabled:opacity-40`}
            />
          </div>
          <div className="flex gap-1 sm:col-span-1">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFGender(g)}
                className={`flex-1 rounded-lg border py-2 text-xs font-bold ${
                  fGender === g
                    ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                {g === 'male' ? '♂' : '♀'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={addMember}
            disabled={!fName.trim() || !fDate || members.length >= 7}
            className="btn-shine inline-flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-3 py-2 text-xs font-bold text-[#060913] disabled:opacity-40 sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            {zh ? '加入星圖' : 'Add'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={fUnknown}
              onChange={(e) => setFUnknown(e.target.checked)}
              className="accent-[#d4af63]"
            />
            {zh ? '不確定對方時辰（以正午估算）' : 'Birth time unknown (noon estimate)'}
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={alsoVault}
              onChange={(e) => setAlsoVault(e.target.checked)}
              className="accent-[#d4af63]"
            />
            {zh ? '同時存入多人檔案庫（方便加密備份）' : 'Also save into RAM Vault'}
          </label>
          <span className="ml-auto font-mono-astro text-slate-500">
            {zh ? `目前人數：${graph.nodes.length} / 8` : `Members: ${graph.nodes.length} / 8`}
          </span>
        </div>
      </div>

      {/* Main Constellation Canvas + Detail Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {(
                [
                  ['all', zh ? `全部連線 (${graph.edges.length})` : `All (${graph.edges.length})`],
                  ['high', zh ? '高默契 ≥75' : 'High ≥75'],
                  ['tension', zh ? '需磨合 <62' : 'Tension <62'],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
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
            <div className="flex items-center gap-2 text-[11px]">
              <label className="flex cursor-pointer items-center gap-1 text-slate-300">
                <input
                  type="checkbox"
                  checked={showFlow}
                  onChange={(e) => setShowFlow(e.target.checked)}
                  className="accent-[#d4af63]"
                />
                {zh ? '生克箭頭' : 'Flow arrows'}
              </label>
              <button
                type="button"
                onClick={() => setPositions(defaultPositions(graph.nodes))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] text-slate-300 hover:border-[#d4af63]"
              >
                <RotateCcw className="h-3 w-3" />
                {zh ? '重置排版' : 'Reset'}
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/85">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full select-none"
              style={{ touchAction: 'none' }}
              onPointerMove={(e) => {
                if (!dragRef.current) return;
                dragRef.current.moved = true;
                const pt = toSvgPt(e.clientX, e.clientY);
                const id = dragRef.current.id;
                setPositions((p) => ({ ...p, [id]: pt }));
              }}
              onPointerUp={() => {
                dragRef.current = null;
              }}
              onPointerLeave={() => {
                dragRef.current = null;
              }}
            >
              <defs>
                <radialGradient id="famBgGlow" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="rgba(212,175,99,0.12)" />
                  <stop offset="100%" stopColor="rgba(6,9,19,0)" />
                </radialGradient>
                <filter id="famNodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <marker id="arrowGen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                </marker>
                <marker id="arrowCon" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fb7185" />
                </marker>
              </defs>

              <rect width={W} height={H} fill="url(#famBgGlow)" />
              {/* Subtle orbital guide rings */}
              <circle cx={CX} cy={CY} r="120" fill="none" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 6" />
              <circle cx={CX} cy={CY} r="210" fill="none" stroke="rgba(212,175,99,0.1)" strokeDasharray="4 8" />

              {/* Edges */}
              {visibleEdges.map((edge, idx) => {
                const pa = positions[edge.sourceId];
                const pb = positions[edge.targetId];
                if (!pa || !pb) return null;
                const isSelected = activeEdge?.id === edge.id;
                const touchesNode =
                  activeNode !== null && (edge.sourceId === activeNode.id || edge.targetId === activeNode.id);
                const dimmed =
                  (activeEdge !== null && !isSelected) || (activeNode !== null && !touchesNode);

                // Curve direction slightly bowed so overlapping chords stay legible
                const mx = (pa.x + pb.x) / 2;
                const my = (pa.y + pb.y) / 2;
                const dx = pb.x - pa.x;
                const dy = pb.y - pa.y;
                const len = Math.max(1, Math.hypot(dx, dy));
                const bend = ((idx % 2 === 0 ? 1 : -1) * Math.min(30, len * 0.08));
                const cx = mx - (dy / len) * bend;
                const cy = my + (dx / len) * bend;

                // Trim endpoints to sit nicely on the node rim (radius ~38)
                const trim = 40;
                const sx = pa.x + ((cx - pa.x) / Math.max(1, Math.hypot(cx - pa.x, cy - pa.y))) * trim;
                const sy = pa.y + ((cy - pa.y) / Math.max(1, Math.hypot(cx - pa.x, cy - pa.y))) * trim;
                const ex = pb.x + ((cx - pb.x) / Math.max(1, Math.hypot(cx - pb.x, cy - pb.y))) * trim;
                const ey = pb.y + ((cy - pb.y) / Math.max(1, Math.hypot(cx - pb.x, cy - pb.y))) * trim;

                const forward = edge.baziFlow === 'a_gen_b' || edge.baziFlow === 'a_con_b';
                const reverse = edge.baziFlow === 'b_gen_a' || edge.baziFlow === 'b_con_a';
                const isGen = edge.baziFlow === 'a_gen_b' || edge.baziFlow === 'b_gen_a';
                const pathD = reverse
                  ? `M ${ex.toFixed(1)} ${ey.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${sx.toFixed(1)} ${sy.toFixed(1)}`
                  : `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
                const col = EDGE_COLOR[edge.category];
                const badgeX = 0.25 * sx + 0.5 * cx + 0.25 * ex;
                const badgeY = 0.25 * sy + 0.5 * cy + 0.25 * ey;

                return (
                  <g
                    key={edge.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedNodeId(null);
                      setSelectedEdgeId(edge.id);
                    }}
                  >
                    {/* Wide invisible hit target */}
                    <path d={pathD} fill="none" stroke="transparent" strokeWidth="14" />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={col}
                      strokeWidth={isSelected ? 3.4 : touchesNode ? 2.6 : 1.7 + (edge.score - 45) / 38}
                      strokeOpacity={isSelected ? 1 : dimmed ? 0.18 : 0.72}
                      strokeDasharray={edge.category === 'challenging' ? '6 4' : undefined}
                      markerEnd={
                        showFlow && (forward || reverse) ? (isGen ? 'url(#arrowGen)' : 'url(#arrowCon)') : undefined
                      }
                      className={isSelected ? 'syn-dash-flow' : 'transition-opacity duration-200'}
                    />
                    {isSelected && !isMotionOff() && (
                      <circle r="4" fill="#ffffff" stroke={col} strokeWidth="1.8" pointerEvents="none">
                        <animateMotion dur="2s" repeatCount="indefinite" path={pathD} />
                      </circle>
                    )}
                    {/* Score pill on midpoint */}
                    <g opacity={dimmed ? 0.3 : 1}>
                      <rect
                        x={badgeX - 18}
                        y={badgeY - 12}
                        width="36"
                        height="24"
                        rx="12"
                        fill="#080d1d"
                        stroke={col}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      <text
                        x={badgeX}
                        y={badgeY + 4.5}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        className="font-mono-astro"
                        fill={col}
                      >
                        {edge.score}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Member Nodes */}
              {graph.nodes.map((node) => {
                const pt = positions[node.id];
                if (!pt) return null;
                const aura = ELEMENT_AURA[node.dayMasterElement];
                const isSelected = activeNode?.id === node.id;
                const inEdge =
                  activeEdge !== null && (activeEdge.sourceId === node.id || activeEdge.targetId === node.id);
                const hot = isSelected || inEdge;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      (e.currentTarget as SVGGElement).setPointerCapture?.(e.pointerId);
                      dragRef.current = { id: node.id, moved: false };
                    }}
                    onClick={() => {
                      if (dragRef.current?.moved) return;
                      setSelectedEdgeId(null);
                      setSelectedNodeId((cur) => (cur === node.id ? null : node.id));
                    }}
                  >
                    {hot && (
                      <circle
                        r="41"
                        fill="none"
                        stroke={aura.hex}
                        strokeWidth="1.6"
                        strokeOpacity="0.65"
                        className="syn-halo-ring"
                      />
                    )}
                    <circle
                      r="36"
                      fill={`rgba(${aura.rgb}, 0.16)`}
                      stroke={aura.hex}
                      strokeWidth={hot ? 2.8 : 1.8}
                      filter={hot ? 'url(#famNodeGlow)' : undefined}
                    />
                    <circle r="29" fill="#091024" stroke={`rgba(${aura.rgb}, 0.38)`} strokeWidth="1" />
                    <text y="-4" textAnchor="middle" fontSize="18">
                      {ROLE_META[node.role].emoji}
                    </text>
                    <text y="15" textAnchor="middle" fontSize="12" fontWeight="700" fill={aura.hex}>
                      {node.dayMasterStem}
                      {EL_ZH[node.dayMasterElement]}
                    </text>
                    {/* Name pill below circle */}
                    <rect
                      x="-52"
                      y="40"
                      width="104"
                      height="24"
                      rx="12"
                      fill="rgba(6,9,19,0.92)"
                      stroke={hot ? aura.hex : 'rgba(148,163,184,0.34)'}
                      strokeWidth="1.2"
                    />
                    <text y="56" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#f8fafc">
                      {node.name.length > 7 ? `${node.name.slice(0, 6)}…` : node.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {graph.nodes.length === 1 && (
              <div className="absolute inset-x-4 bottom-4 rounded-xl border border-[#d4af63]/40 bg-slate-950/92 p-3 text-center text-xs text-slate-200 backdrop-blur">
                {zh
                  ? '目前只有你的命盤。在上方加入伴侶／家人，或點右上角「載入示範家庭（4 人）」立即體驗互動關係星圖！'
                  : 'Only your chart is on the map. Add family members above or tap "Load 4-person demo" to explore the constellation.'}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
            <span className="text-emerald-300">━ {zh ? '默契拍檔 ≥80' : 'Soulmate ≥80'}</span>
            <span className="text-[#f0d593]">━ {zh ? '穩健互助 68–79' : 'Supportive'}</span>
            <span className="text-amber-300">━ {zh ? '互補磨合 55–67' : 'Dynamic'}</span>
            <span className="text-rose-300">┅ {zh ? '張力學習 <55' : 'Challenging'}</span>
            <span className="text-slate-500">· {zh ? '可拖曳頭像調整位置' : 'drag nodes to rearrange'}</span>
          </div>
        </div>

        {/* Right Column: Live Selection Inspector */}
        <div className="space-y-4 lg:col-span-5">
          {activeEdge ? (
            <div key={activeEdge.id} className="glass-panel step-enter rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4af63]">
                    {zh ? '兩兩互動解析' : 'Pairwise Bond Analysis'}
                  </div>
                  <h4 className="mt-0.5 text-base font-bold text-[#f8e7bc]">
                    {activeEdge.sourceName} × {activeEdge.targetName}
                  </h4>
                </div>
                <div
                  className="rounded-xl border px-3 py-1 font-mono-astro text-2xl font-bold"
                  style={{
                    color: EDGE_COLOR[activeEdge.category],
                    borderColor: `${EDGE_COLOR[activeEdge.category]}66`,
                    backgroundColor: `${EDGE_COLOR[activeEdge.category]}14`,
                  }}
                >
                  {activeEdge.score}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-200">{activeEdge.summary[locale]}</p>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-full border border-[#d4af63]/35 bg-[#d4af63]/12 px-2.5 py-0.5 font-semibold text-[#f8e7bc]">
                  {activeEdge.baziTag[locale]}
                </span>
                {activeEdge.branchTag && (
                  <span className="rounded-full border border-sky-400/35 bg-sky-500/12 px-2.5 py-0.5 text-sky-200">
                    {activeEdge.branchTag[locale]}
                  </span>
                )}
                {activeEdge.topAspects.map((a, i) => (
                  <span key={i} className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-slate-200">
                    {a[locale]}
                  </span>
                ))}
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs leading-relaxed text-emerald-100">
                <div className="mb-1 font-bold text-emerald-300">{zh ? '💡 相處與溝通建議' : '💡 Harmony Tip'}</div>
                {activeEdge.tip[locale]}
              </div>

              {(activeEdge.sourceId === 'self' || activeEdge.targetId === 'self') && (
                <button
                  type="button"
                  onClick={() => {
                    const partnerId = activeEdge.sourceId === 'self' ? activeEdge.targetId : activeEdge.sourceId;
                    const node = graph.nodes.find((n) => n.id === partnerId);
                    if (node) jumpToSynastry(node);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/12 px-4 py-2 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                >
                  <HeartHandshake className="h-3.5 w-3.5" />
                  {zh ? '打開雙人合盤詳看動畫疊圖與吉日' : 'Open full animated Synastry & golden dates'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : activeNode ? (
            <div key={activeNode.id} className="glass-panel step-enter rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-base font-bold text-[#f8e7bc]">
                    <span>{ROLE_META[activeNode.role].emoji}</span>
                    <span>{activeNode.name}</span>
                  </div>
                  <div className="mt-0.5 font-mono-astro text-[11px] text-slate-400">
                    {activeNode.birthDate} {activeNode.timeUnknown ? '' : activeNode.birthTime} ·{' '}
                    {activeNode.gender === 'male' ? '♂' : '♀'}
                  </div>
                </div>
                {activeNode.id !== 'self' && (
                  <button
                    type="button"
                    onClick={() => removeMember(activeNode.id)}
                    className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-rose-400 hover:text-rose-300"
                    aria-label="remove member"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {activeNode.id !== 'self' && (
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-slate-400">{zh ? '家庭角色：' : 'Role:'}</span>
                  <select
                    value={activeNode.role}
                    onChange={(e) => updateRole(activeNode.id, e.target.value as FamilyRole)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                  >
                    {(['partner', 'parent', 'child', 'sibling', 'friend', 'colleague'] as FamilyRole[]).map((r) => (
                      <option key={r} value={r}>
                        {ROLE_META[r].emoji} {zh ? ROLE_META[r].zh : ROLE_META[r].en}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="text-[10px] text-slate-500">{zh ? '八字日主' : 'Day Master'}</div>
                  <div className="font-bold" style={{ color: ELEMENT_AURA[activeNode.dayMasterElement].hex }}>
                    {activeNode.dayMasterStem}（{EL_ZH[activeNode.dayMasterElement]}）
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="text-[10px] text-slate-500">{zh ? '太陽／月亮' : 'Sun / Moon'}</div>
                  <div className="font-semibold text-slate-100">
                    {activeNode.sunSign[locale]} / {activeNode.moonSign[locale]}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="text-[10px] text-slate-500">{zh ? '人類圖' : 'Human Design'}</div>
                  <div className="truncate font-semibold text-slate-100">{activeNode.hdType[locale]}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  <div className="text-[10px] text-slate-500">{zh ? '靈數 / 瑪雅' : 'Path / Kin'}</div>
                  <div className="font-mono-astro font-semibold text-[#f0d593]">
                    #{activeNode.lifePath} · Kin {activeNode.mayanKin}
                  </div>
                </div>
              </div>

              {nodeConnectedEdges.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-[#f0d593]">
                    {zh ? '與其他成員的契合度（點擊看詳解）' : 'Bonds with others (tap to inspect)'}
                  </div>
                  {nodeConnectedEdges.map((e) => {
                    const other = e.sourceId === activeNode.id ? e.targetName : e.sourceName;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(null);
                          setSelectedEdgeId(e.id);
                        }}
                        className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs transition hover:border-[#d4af63]/60"
                      >
                        <span className="font-semibold text-slate-100">{other}</span>
                        <span className="text-[11px] text-slate-400">{e.baziTag[locale]}</span>
                        <span className="font-mono-astro font-bold" style={{ color: EDGE_COLOR[e.category] }}>
                          {e.score}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeNode.id !== 'self' && (
                <button
                  type="button"
                  onClick={() => jumpToSynastry(activeNode)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/12 px-4 py-2 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                >
                  <HeartHandshake className="h-3.5 w-3.5" />
                  {zh ? `與 ${activeNode.name} 開啟雙人合盤疊圖` : `Compare with ${activeNode.name} in Synastry`}
                </button>
              )}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-5 text-center text-xs text-slate-400 space-y-2">
              <Users className="mx-auto h-7 w-7 text-[#d4af63]/70" />
              <div className="font-semibold text-slate-200">
                {zh ? '點擊任一條連線或成員頭像' : 'Tap any link or member node'}
              </div>
              <p>
                {zh
                  ? '即可查看兩人的五行生克、星盤相位與專屬溝通建議。'
                  : 'Inspect their Five-Element flow, astrological aspects, and practical communication advice.'}
              </p>
            </div>
          )}

          {/* Household Five-Element Balance */}
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#f0d593]">
                {zh ? `家庭整體五行能量分佈（${graph.nodes.length} 人合參）` : `Household Five-Element Balance (${graph.nodes.length})`}
              </div>
              {graph.edges.length > 0 && (
                <span className="font-mono-astro text-[11px] text-emerald-300">
                  {zh ? `平均契合 ${graph.averageScore}` : `Avg ${graph.averageScore}`}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {EL_ORDER.map((el) => {
                const pct = graph.elementShare[el];
                const aura = ELEMENT_AURA[el];
                const isStrong = el === graph.strongestElement;
                const isWeak = el === graph.weakestElement;
                return (
                  <div key={el} className="flex items-center gap-2 text-[11px]">
                    <span className="w-6 font-bold" style={{ color: aura.hex }}>
                      {EL_ZH[el]}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{ width: `${Math.max(4, pct)}%`, background: aura.hex }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono-astro text-slate-300">{pct}%</span>
                    <span className="w-12 text-right text-[10px]">
                      {isStrong ? (
                        <span className="text-emerald-300">{zh ? '最旺' : 'Peak'}</span>
                      ) : isWeak ? (
                        <span className="text-amber-300">{zh ? '最缺' : 'Low'}</span>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="rounded-xl border border-[#d4af63]/25 bg-[#d4af63]/8 p-3 text-[11.5px] leading-relaxed text-slate-200">
              {graph.householdAdvice[locale]}
            </p>
          </div>
        </div>
      </div>

      {/* Best & Growth Pair Highlights */}
      {graph.bestPair && (
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setSelectedNodeId(null);
              setSelectedEdgeId(graph.bestPair!.id);
            }}
            className="glass-panel card-lift rounded-2xl border-emerald-500/35 p-4 text-left space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-300">
                🏆 {zh ? '家庭最佳默契組合' : 'Strongest Bond in Group'}
              </span>
              <span className="font-mono-astro text-lg font-bold text-emerald-300">{graph.bestPair.score}</span>
            </div>
            <div className="text-sm font-bold text-white">
              {graph.bestPair.sourceName} × {graph.bestPair.targetName}
            </div>
            <p className="text-[11.5px] text-slate-300">{graph.bestPair.baziTag[locale]} · {graph.bestPair.tip[locale]}</p>
          </button>

          {graph.growthPair && (
            <button
              type="button"
              onClick={() => {
                setSelectedNodeId(null);
                setSelectedEdgeId(graph.growthPair!.id);
              }}
              className="glass-panel card-lift rounded-2xl border-amber-500/35 p-4 text-left space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300">
                  💬 {zh ? '最需留心溝通的組合' : 'Pair Needing Extra Care'}
                </span>
                <span className="font-mono-astro text-lg font-bold text-amber-300">{graph.growthPair.score}</span>
              </div>
              <div className="text-sm font-bold text-white">
                {graph.growthPair.sourceName} × {graph.growthPair.targetName}
              </div>
              <p className="text-[11.5px] text-slate-300">{graph.growthPair.baziTag[locale]} · {graph.growthPair.tip[locale]}</p>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
