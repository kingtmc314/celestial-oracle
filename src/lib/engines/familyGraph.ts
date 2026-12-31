import { BilingualText, FullPredictionReport, PredictionInput } from '../types';
import { angularDiff, computeAstronomicalContext } from './astronomy';
import { calculateBaZi } from './bazi';
import { calculateAstrology } from './astrology';
import { calculateHumanDesign } from './humandesign';
import { calculateNumerology } from './numerology';
import { calculateMayan } from './mayan';

export type El = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type FamilyRole = 'self' | 'partner' | 'parent' | 'child' | 'sibling' | 'friend' | 'colleague';
export type EdgeCategory = 'soulmate' | 'supportive' | 'dynamic' | 'challenging';
export type BaziFlow = 'a_gen_b' | 'b_gen_a' | 'same' | 'a_con_b' | 'b_con_a';

export interface FamilyMemberInput {
  id: string;
  name: string;
  role: FamilyRole;
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  gender: 'male' | 'female';
}

export interface FamilyNode {
  id: string;
  name: string;
  role: FamilyRole;
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  gender: 'male' | 'female';
  dayMasterStem: string;
  dayMasterElement: El;
  dayBranch: string;
  yearBranch: string;
  favorableElements: El[];
  fiveElements: Record<El, number>;
  sunSign: BilingualText;
  moonSign: BilingualText;
  hdType: BilingualText;
  hdProfile: string;
  lifePath: number;
  mayanKin: number;
  planets: { id: string; symbol: string; lon: number }[];
}

export interface FamilyEdge {
  id: string;
  sourceId: string;
  targetId: string;
  sourceName: string;
  targetName: string;
  score: number;
  category: EdgeCategory;
  baziFlow: BaziFlow;
  baziTag: BilingualText;
  branchTag: BilingualText | null;
  topAspects: BilingualText[];
  summary: BilingualText;
  tip: BilingualText;
}

export interface FamilyGraphResult {
  nodes: FamilyNode[];
  edges: FamilyEdge[];
  elementTotals: Record<El, number>;
  elementShare: Record<El, number>;
  strongestElement: El;
  weakestElement: El;
  householdAdvice: BilingualText;
  bestPair: FamilyEdge | null;
  growthPair: FamilyEdge | null;
  averageScore: number;
}

export const ROLE_META: Record<FamilyRole, { emoji: string; zh: string; en: string }> = {
  self: { emoji: '👑', zh: '我（中心）', en: 'Me' },
  partner: { emoji: '💑', zh: '伴侶', en: 'Partner' },
  parent: { emoji: '🏡', zh: '父母', en: 'Parent' },
  child: { emoji: '🌱', zh: '子女', en: 'Child' },
  sibling: { emoji: '🤝', zh: '兄弟姊妹', en: 'Sibling' },
  friend: { emoji: '✨', zh: '摯友', en: 'Friend' },
  colleague: { emoji: '💼', zh: '合夥／同事', en: 'Partner / Peer' },
};

export const SAMPLE_FAMILY_MEMBERS: Omit<FamilyMemberInput, 'id'>[] = [
  { name: '伴侶・Ken', role: 'partner', birthDate: '1988-11-21', birthTime: '19:30', timeUnknown: false, gender: 'male' },
  { name: '媽媽', role: 'parent', birthDate: '1963-04-12', birthTime: '12:00', timeUnknown: true, gender: 'female' },
  { name: '弟弟・子豪', role: 'sibling', birthDate: '1994-09-08', birthTime: '06:45', timeUnknown: false, gender: 'male' },
];

const EL_ORDER: El[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const EL_ZH: Record<El, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const GEN: Record<El, El> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const CON: Record<El, El> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
const HE: Record<string, string> = {
  子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
  辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
};
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
const TRIADS = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'];

const PLANET_IDS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const PNAME: Record<string, { zh: string; en: string }> = {
  Sun: { zh: '太陽', en: 'Sun' },
  Moon: { zh: '月亮', en: 'Moon' },
  Mercury: { zh: '水星', en: 'Mercury' },
  Venus: { zh: '金星', en: 'Venus' },
  Mars: { zh: '火星', en: 'Mars' },
  Jupiter: { zh: '木星', en: 'Jupiter' },
  Saturn: { zh: '土星', en: 'Saturn' },
};
const ASP_DEFS = [
  { angle: 0, orb: 7, sym: '☌', zh: '合', en: 'conj', weight: 5, harm: true },
  { angle: 60, orb: 4, sym: '⚹', zh: '六合', en: 'sext', weight: 5, harm: true },
  { angle: 90, orb: 5, sym: '□', zh: '刑', en: 'sq', weight: -5, harm: false },
  { angle: 120, orb: 6, sym: '△', zh: '三合', en: 'tri', weight: 7, harm: true },
  { angle: 180, orb: 6, sym: '☍', zh: '對分', en: 'opp', weight: -3, harm: false },
];

const MISSING_EL_ADVICE: Record<El, BilingualText> = {
  Wood: {
    'zh-TW': '整個家較缺「木」氣（成長與彈性）：可在客廳或書房放常綠盆栽、原木家具，並安排戶外散步或家庭學習活動來活絡生氣。',
    en: 'The household is low in Wood (growth & flexibility): add indoor greenery, natural wood accents, and regular outdoor walks together.',
  },
  Fire: {
    'zh-TW': '整個家較缺「火」氣（熱情與表達）：多用暖黃燈光、一起開伙聚餐或安排定期稱讚彼此的家庭儀式，能迅速點亮氣氛。',
    en: 'The household is low in Fire (warmth & expression): warm lighting, shared cooked meals, and open appreciation rituals lift the energy.',
  },
  Earth: {
    'zh-TW': '整個家較缺「土」氣（穩定與收納）：建立固定的每週家庭節奏、使用米色或陶土色軟裝並做好收納，會大幅提升安全感。',
    en: 'The household is low in Earth (grounding & stability): predictable weekly routines, warm earth tones, and tidy shared spaces build security.',
  },
  Metal: {
    'zh-TW': '整個家較缺「金」氣（界線與決斷）：明確分工家務與財務規則、保持空間俐落清爽（白／銀灰點綴），能減少無謂消耗。',
    en: 'The household is low in Metal (clarity & boundaries): clear household rules, defined responsibilities, and crisp decluttered spaces help everyone.',
  },
  Water: {
    'zh-TW': '整個家較缺「水」氣（傾聽與流動）：安排安靜不滑手機的深度聊天時間、以藍灰／深海色系柔和臥室氛圍，有助情感流動。',
    en: 'The household is low in Water (listening & flow): quiet screen-free check-ins and calm indigo/blue bedroom accents deepen emotional flow.',
  },
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function branchRel(a: string, b: string): { zh: string; en: string; delta: number } | null {
  if (HE[a] === b) return { zh: `${a}${b}六合`, en: `${a}-${b} Six Harmony`, delta: 8 };
  const ia = BRANCHES.indexOf(a);
  const ib = BRANCHES.indexOf(b);
  if (ia >= 0 && ib >= 0 && (ia + 6) % 12 === ib) return { zh: `${a}${b}六沖`, en: `${a}-${b} Clash`, delta: -7 };
  if (a !== b && TRIADS.some((t) => t.includes(a) && t.includes(b))) return { zh: `${a}${b}三合`, en: `${a}-${b} Triple Harmony`, delta: 6 };
  if (a === b) return { zh: `${a}${b}同支`, en: `${a}-${b} same branch`, delta: 2 };
  return null;
}

/** Converts an already-computed FullPredictionReport into a FamilyNode with zero recomputation. */
export function nodeFromReport(
  report: FullPredictionReport,
  id: string,
  name: string,
  role: FamilyRole,
  timeUnknown = false
): FamilyNode {
  const planets = report.astrology.planets
    .filter((p) => PLANET_IDS.includes(p.id))
    .map((p) => ({ id: p.id, symbol: p.symbol, lon: p.longitude }));
  return {
    id,
    name,
    role,
    birthDate: report.inputEcho.birthDate,
    birthTime: report.inputEcho.birthTime,
    timeUnknown,
    gender: report.inputEcho.gender,
    dayMasterStem: report.bazi.dayMaster.stem,
    dayMasterElement: report.bazi.dayMaster.element as El,
    dayBranch: report.bazi.pillars.day.branch,
    yearBranch: report.bazi.pillars.year.branch,
    favorableElements: report.bazi.favorableElements as El[],
    fiveElements: report.bazi.fiveElements as Record<El, number>,
    sunSign: report.astrology.planets[0].sign,
    moonSign: report.astrology.planets[1].sign,
    hdType: report.humanDesign.type,
    hdProfile: report.humanDesign.profile,
    lifePath: report.numerology.lifePath,
    mayanKin: report.mayan.kin,
    planets,
  };
}

/** Computes a lightweight family member profile (~15ms, 100% local in RAM). */
export function computeFamilyNode(member: FamilyMemberInput, baseInput: PredictionInput): FamilyNode {
  const effectiveTime = member.timeUnknown ? '12:00' : member.birthTime || '12:00';
  const targetYear = baseInput.targetYear || new Date().getFullYear();
  const astroCtx = computeAstronomicalContext(member.birthDate, effectiveTime, baseInput.city, 'solar', false);
  const bazi = calculateBaZi(astroCtx.trueSolarDate, member.gender, baseInput.ziHourRule, targetYear);
  const astrology = calculateAstrology(astroCtx, baseInput.city.lat, baseInput.houseSystem, targetYear);
  const hd = calculateHumanDesign(astroCtx);
  const num = calculateNumerology(astroCtx.precision.resolvedGregorianDate, member.name, targetYear);
  const mayan = calculateMayan(astroCtx.precision.resolvedGregorianDate);

  return {
    id: member.id,
    name: member.name,
    role: member.role,
    birthDate: member.birthDate,
    birthTime: effectiveTime,
    timeUnknown: member.timeUnknown,
    gender: member.gender,
    dayMasterStem: bazi.dayMaster.stem,
    dayMasterElement: bazi.dayMaster.element as El,
    dayBranch: bazi.pillars.day.branch,
    yearBranch: bazi.pillars.year.branch,
    favorableElements: bazi.favorableElements as El[],
    fiveElements: bazi.fiveElements as Record<El, number>,
    sunSign: astrology.planets[0].sign,
    moonSign: astrology.planets[1].sign,
    hdType: hd.type,
    hdProfile: hd.profile,
    lifePath: num.lifePath,
    mayanKin: mayan.kin,
    planets: astrology.planets
      .filter((p) => PLANET_IDS.includes(p.id))
      .map((p) => ({ id: p.id, symbol: p.symbol, lon: p.longitude })),
  };
}

function computeEdge(a: FamilyNode, b: FamilyNode): FamilyEdge {
  const dmA = a.dayMasterElement;
  const dmB = b.dayMasterElement;
  let baziFlow: BaziFlow;
  let baziDelta = 0;
  let baziTag: BilingualText;
  let tip: BilingualText;

  if (dmA === dmB) {
    baziFlow = 'same';
    baziDelta = 3;
    baziTag = { 'zh-TW': `同氣共振（雙${EL_ZH[dmA]}）`, en: `Shared element (both ${dmA})` };
    tip = {
      'zh-TW': `${a.name}與${b.name}思維同頻、很有默契；遇到意見分歧時容易各持己見，輪流做主最省力。`,
      en: `${a.name} and ${b.name} share the same wavelength; take turns leading when opinions collide.`,
    };
  } else if (GEN[dmA] === dmB) {
    baziFlow = 'a_gen_b';
    baziDelta = 6;
    baziTag = { 'zh-TW': `${a.name}(${EL_ZH[dmA]}) 生 ${b.name}(${EL_ZH[dmB]})`, en: `${a.name} (${dmA}) nourishes ${b.name} (${dmB})` };
    tip = {
      'zh-TW': `${a.name}天生容易照顧與支持${b.name}；記得讓${b.name}也有回饋表達的空間，關係會更平衡長久。`,
      en: `${a.name} naturally supports ${b.name}; invite ${b.name} to reciprocate so giving stays balanced.`,
    };
  } else if (GEN[dmB] === dmA) {
    baziFlow = 'b_gen_a';
    baziDelta = 6;
    baziTag = { 'zh-TW': `${b.name}(${EL_ZH[dmB]}) 生 ${a.name}(${EL_ZH[dmA]})`, en: `${b.name} (${dmB}) nourishes ${a.name} (${dmA})` };
    tip = {
      'zh-TW': `${b.name}對${a.name}有滋養與提攜磁場；${a.name}多表達感謝與肯定，會讓這段相生連結越走越旺。`,
      en: `${b.name} naturally uplifts ${a.name}; explicit appreciation keeps this generating flow thriving.`,
    };
  } else if (CON[dmA] === dmB) {
    baziFlow = 'a_con_b';
    baziDelta = -3;
    baziTag = { 'zh-TW': `${a.name}(${EL_ZH[dmA]}) 克 ${b.name}(${EL_ZH[dmB]})`, en: `${a.name} (${dmA}) challenges ${b.name} (${dmB})` };
    tip = {
      'zh-TW': `${a.name}的節奏對${b.name}較具主導感；溝通時先肯定再給建議，能把壓力轉化為互補推力。`,
      en: `${a.name} can feel directive to ${b.name}; lead with affirmation before advice to turn tension into growth.`,
    };
  } else {
    baziFlow = 'b_con_a';
    baziDelta = -3;
    baziTag = { 'zh-TW': `${b.name}(${EL_ZH[dmB]}) 克 ${a.name}(${EL_ZH[dmA]})`, en: `${b.name} (${dmB}) challenges ${a.name} (${dmA})` };
    tip = {
      'zh-TW': `${b.name}常無意間給${a.name}較高標準或管束感；提早說清楚彼此界線與分工，相處會輕鬆許多。`,
      en: `${b.name} may set high expectations for ${a.name}; clear boundaries and roles keep interactions relaxed.`,
    };
  }

  const dRel = branchRel(a.dayBranch, b.dayBranch);
  const yRel = branchRel(a.yearBranch, b.yearBranch);
  let branchTag: BilingualText | null = null;
  if (dRel) {
    baziDelta += dRel.delta;
    branchTag = { 'zh-TW': `日支${dRel.zh}`, en: `Day ${dRel.en}` };
  } else if (yRel) {
    baziDelta += Math.round(yRel.delta / 2);
    branchTag = { 'zh-TW': `生肖${yRel.zh}`, en: `Zodiac ${yRel.en}` };
  }

  // Five-element mutual complement
  const cover = (x: FamilyNode, y: FamilyNode) => {
    const avg = EL_ORDER.reduce((s, e) => s + (y.fiveElements[e] || 0), 0) / 5;
    return x.favorableElements.length
      ? x.favorableElements.filter((f) => (y.fiveElements[f] || 0) >= avg).length / x.favorableElements.length
      : 0.5;
  };
  const complementDelta = Math.round(((cover(a, b) + cover(b, a)) / 2 - 0.5) * 18);

  // Pairwise astrological aspects
  const hits: { orb: number; weight: number; label: BilingualText }[] = [];
  for (const pa of a.planets) {
    for (const pb of b.planets) {
      const diff = angularDiff(pa.lon, pb.lon);
      for (const asp of ASP_DEFS) {
        const orb = Math.abs(diff - asp.angle);
        const limit = pa.id === 'Sun' || pa.id === 'Moon' || pb.id === 'Sun' || pb.id === 'Moon' ? asp.orb + 1 : asp.orb;
        if (orb > limit) continue;
        hits.push({
          orb: Number(orb.toFixed(1)),
          weight: asp.weight * (1 - orb / 10),
          label: {
            'zh-TW': `${PNAME[pa.id].zh} ${asp.sym} ${PNAME[pb.id].zh} (${orb.toFixed(1)}°)`,
            en: `${PNAME[pa.id].en} ${asp.sym} ${PNAME[pb.id].en} (${orb.toFixed(1)}°)`,
          },
        });
        break;
      }
    }
  }
  hits.sort((x, y) => x.orb - y.orb);
  const astroSum = hits.slice(0, 10).reduce((s, h) => s + h.weight, 0);
  const astroDelta = clamp(Math.round(astroSum * 0.9), -16, 18);

  // Numerology bonus (same or complementary life path)
  const numDelta = a.lifePath === b.lifePath ? 3 : (a.lifePath + b.lifePath) % 9 === 0 ? 4 : 0;

  const score = clamp(Math.round(64 + baziDelta + complementDelta + astroDelta + numDelta), 28, 96);
  const category: EdgeCategory =
    score >= 80 ? 'soulmate' : score >= 68 ? 'supportive' : score >= 55 ? 'dynamic' : 'challenging';

  const summary: BilingualText =
    category === 'soulmate'
      ? {
          'zh-TW': `高度默契拍檔（${score} 分）：八字與星盤多層共鳴，日常相處自然省力、互為貴人。`,
          en: `High-synergy bond (${score}): strong multi-system resonance — easy rapport and mutual support.`,
        }
      : category === 'supportive'
      ? {
          'zh-TW': `穩健互助連結（${score} 分）：五行與星盤互補性佳，只要維持透明溝通就很穩定。`,
          en: `Supportive bond (${score}): healthy complement across charts — steady with open communication.`,
        }
      : category === 'dynamic'
      ? {
          'zh-TW': `互補磨合型（${score} 分）：節奏與視角各異，懂得欣賞差異時能激發彼此成長。`,
          en: `Dynamic pairing (${score}): different tempos and viewpoints — great for growth when differences are respected.`,
        }
      : {
          'zh-TW': `高張力學習型（${score} 分）：磁場碰撞明顯，相處宜保留空間、約定明確界線。`,
          en: `High-tension bond (${score}): strong friction — give each other space and clear agreements.`,
        };

  return {
    id: `${a.id}__${b.id}`,
    sourceId: a.id,
    targetId: b.id,
    sourceName: a.name,
    targetName: b.name,
    score,
    category,
    baziFlow,
    baziTag,
    branchTag,
    topAspects: hits.slice(0, 2).map((h) => h.label),
    summary,
    tip,
  };
}

/** Builds a complete N-person family/group relationship constellation graph (100% local). */
export function buildFamilyGraph(
  selfReport: FullPredictionReport,
  selfName: string,
  extraMembers: FamilyMemberInput[],
  baseInput: PredictionInput
): FamilyGraphResult {
  const selfNode = nodeFromReport(selfReport, 'self', selfName, 'self', Boolean(baseInput.birthTimeUnknown));
  const nodes: FamilyNode[] = [selfNode, ...extraMembers.map((m) => computeFamilyNode(m, baseInput))];

  const edges: FamilyEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      edges.push(computeEdge(nodes[i], nodes[j]));
    }
  }
  edges.sort((x, y) => y.score - x.score);

  const elementTotals: Record<El, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const n of nodes) {
    for (const el of EL_ORDER) elementTotals[el] += n.fiveElements[el] || 0;
  }
  const grandTotal = Math.max(1, EL_ORDER.reduce((s, e) => s + elementTotals[e], 0));
  const elementShare = Object.fromEntries(
    EL_ORDER.map((e) => [e, Math.round((elementTotals[e] / grandTotal) * 100)])
  ) as Record<El, number>;

  const sortedEl = [...EL_ORDER].sort((a, b) => elementTotals[b] - elementTotals[a]);
  const strongestElement = sortedEl[0];
  const weakestElement = sortedEl[sortedEl.length - 1];

  const averageScore = edges.length ? Math.round(edges.reduce((s, e) => s + e.score, 0) / edges.length) : 0;

  return {
    nodes,
    edges,
    elementTotals,
    elementShare,
    strongestElement,
    weakestElement,
    householdAdvice: MISSING_EL_ADVICE[weakestElement],
    bestPair: edges[0] ?? null,
    growthPair: edges.length > 1 ? edges[edges.length - 1] : null,
    averageScore,
  };
}
