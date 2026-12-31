import { BilingualText, FullPredictionReport, PredictionInput } from '../types';
import { angularDiff } from './astronomy';
import { calculateAuspiciousDates } from './auspiciousDates';
import { runMasterPrediction } from './master';

type El = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type AspectType = 'conj' | 'sext' | 'sq' | 'tri' | 'opp';

export interface PartnerSpec {
  label: string;
  birthDate: string;
  birthTime: string;
  timeUnknown: boolean;
  gender: 'male' | 'female';
  relation: 'romance' | 'business' | 'family';
}

export interface SynPlanet {
  id: string;
  symbol: string;
  lon: number;
  name: BilingualText;
}

export interface SynAspect {
  a: string;
  b: string;
  type: AspectType;
  angle: number;
  orb: number;
  harmonious: boolean;
  label: BilingualText;
  meaning: BilingualText;
}

export interface SynRadarAxis {
  id: 'emotion' | 'comm' | 'long' | 'passion' | 'growth';
  label: BilingualText;
  score: number;
  note: BilingualText;
}

export interface SynastryVisual {
  aLabel: string;
  bLabel: string;
  aPlanets: SynPlanet[];
  bPlanets: SynPlanet[];
  aAsc: number;
  bAsc: number;
  aspects: SynAspect[];
  topAspects: SynAspect[];
  radar: SynRadarAxis[];
  overall: number;
  verdict: BilingualText;
  elements: { a: Record<El, number>; b: Record<El, number> };
  baziRelation: BilingualText;
  baziNotes: BilingualText[];
  hd: { a: BilingualText; b: BilingualText };
  strengths: BilingualText[];
  watchouts: BilingualText[];
}

const PLANET_IDS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const KEY: Record<string, BilingualText> = {
  Sun: { 'zh-TW': '自我意志', en: 'identity & will' },
  Moon: { 'zh-TW': '情感需求', en: 'emotional needs' },
  Mercury: { 'zh-TW': '溝通思維', en: 'communication' },
  Venus: { 'zh-TW': '愛與價值觀', en: 'love & values' },
  Mars: { 'zh-TW': '行動與慾望', en: 'drive & desire' },
  Jupiter: { 'zh-TW': '成長與信念', en: 'growth & faith' },
  Saturn: { 'zh-TW': '責任與界線', en: 'duty & boundaries' },
  Uranus: { 'zh-TW': '自由與變革', en: 'freedom & change' },
  Neptune: { 'zh-TW': '理想與幻想', en: 'ideals & illusion' },
  Pluto: { 'zh-TW': '深層轉化', en: 'deep transformation' },
};
const PNAME: Record<string, BilingualText> = {
  Sun: { 'zh-TW': '太陽', en: 'Sun' }, Moon: { 'zh-TW': '月亮', en: 'Moon' }, Mercury: { 'zh-TW': '水星', en: 'Mercury' },
  Venus: { 'zh-TW': '金星', en: 'Venus' }, Mars: { 'zh-TW': '火星', en: 'Mars' }, Jupiter: { 'zh-TW': '木星', en: 'Jupiter' },
  Saturn: { 'zh-TW': '土星', en: 'Saturn' }, Uranus: { 'zh-TW': '天王星', en: 'Uranus' }, Neptune: { 'zh-TW': '海王星', en: 'Neptune' },
  Pluto: { 'zh-TW': '冥王星', en: 'Pluto' },
};
const ASPECTS: { type: AspectType; angle: number; orb: number; harmonious: boolean; zh: string; en: string }[] = [
  { type: 'conj', angle: 0, orb: 7, harmonious: true, zh: '合相', en: 'conjunction' },
  { type: 'sext', angle: 60, orb: 4, harmonious: true, zh: '六分相', en: 'sextile' },
  { type: 'sq', angle: 90, orb: 5, harmonious: false, zh: '四分相', en: 'square' },
  { type: 'tri', angle: 120, orb: 6, harmonious: true, zh: '三分相', en: 'trine' },
  { type: 'opp', angle: 180, orb: 7, harmonious: false, zh: '對分相', en: 'opposition' },
];
const HE: Record<string, string> = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
const TRIADS = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'];
const GEN: Record<El, El> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const CON: Record<El, El> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
const EL_ZH: Record<El, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function branchRelation(a: string, b: string): { zh: string; en: string; delta: number } | null {
  if (HE[a] === b) return { zh: `${a}${b}六合`, en: `${a}-${b} Six Harmony`, delta: 8 };
  const ia = BRANCHES.indexOf(a);
  const ib = BRANCHES.indexOf(b);
  if (ia >= 0 && ib >= 0 && (ia + 6) % 12 === ib) return { zh: `${a}${b}六沖`, en: `${a}-${b} Clash`, delta: -8 };
  if (a !== b && TRIADS.some((t) => t.includes(a) && t.includes(b))) return { zh: `${a}${b}三合`, en: `${a}-${b} Triple Harmony`, delta: 6 };
  if (a === b) return { zh: `${a}${b}同支`, en: `${a}-${b} same branch`, delta: 2 };
  return null;
}

/** Builds the partner's full chart with the same 28-school engine (RAM only). */
export function buildPartnerReport(base: PredictionInput, spec: PartnerSpec): FullPredictionReport {
  return runMasterPrediction({
    birthDate: spec.birthDate,
    birthTime: spec.timeUnknown ? '12:00' : spec.birthTime || '12:00',
    birthTimeUnknown: spec.timeUnknown,
    city: base.city,
    gender: spec.gender,
    ziHourRule: base.ziHourRule,
    houseSystem: base.houseSystem,
    focusArea: 'overall',
    targetYear: base.targetYear,
    calendarType: 'solar',
  });
}

export function computeSynastryVisual(
  a: FullPredictionReport,
  b: FullPredictionReport,
  aLabel: string,
  bLabel: string
): SynastryVisual {
  const toPl = (r: FullPredictionReport): SynPlanet[] =>
    r.astrology.planets
      .filter((p) => PLANET_IDS.includes(p.id))
      .map((p) => ({ id: p.id, symbol: p.symbol, lon: p.longitude, name: p.name }));
  const aPlanets = toPl(a);
  const bPlanets = toPl(b);

  const aspects: SynAspect[] = [];
  for (const pa of aPlanets) {
    for (const pb of bPlanets) {
      const diff = angularDiff(pa.lon, pb.lon);
      for (const asp of ASPECTS) {
        const orb = Math.abs(diff - asp.angle);
        const limit = pa.id === 'Sun' || pa.id === 'Moon' || pb.id === 'Sun' || pb.id === 'Moon' ? asp.orb + 1 : asp.orb;
        if (orb > limit) continue;
        const ka = KEY[pa.id];
        const kb = KEY[pb.id];
        aspects.push({
          a: pa.id,
          b: pb.id,
          type: asp.type,
          angle: asp.angle,
          orb: Number(orb.toFixed(2)),
          harmonious: asp.harmonious,
          label: {
            'zh-TW': `${aLabel}的${PNAME[pa.id]['zh-TW']} ${asp.zh} ${bLabel}的${PNAME[pb.id]['zh-TW']}`,
            en: `${aLabel}'s ${PNAME[pa.id].en} ${asp.en} ${bLabel}'s ${PNAME[pb.id].en}`,
          },
          meaning: asp.harmonious
            ? {
                'zh-TW': `「${ka['zh-TW']}」與「${kb['zh-TW']}」自然流動、互相加分，這是你們關係裡容易感到被理解的地方。`,
                en: `${ka.en} and ${kb.en} flow naturally and reinforce each other — an area where you feel understood.`,
              }
            : {
                'zh-TW': `「${ka['zh-TW']}」與「${kb['zh-TW']}」形成張力，容易拉扯；明講界線與期待，能把摩擦轉為成長。`,
                en: `${ka.en} and ${kb.en} create tension; state boundaries and expectations openly to turn friction into growth.`,
              },
        });
        break;
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  const val = (t: AspectType, opp2 = false) => (t === 'tri' ? 8 : t === 'conj' ? 5 : t === 'sext' ? 6 : t === 'sq' ? -6 : opp2 ? 2 : -3);
  const score = (pairs: [string, string][], opp2 = false, extra = 0) => {
    let sum = 0;
    for (const [pa, pb] of pairs) {
      const hit = aspects.find((x) => x.a === pa && x.b === pb);
      if (hit) sum += val(hit.type, opp2) * (1 - hit.orb / 10);
    }
    return clamp(Math.round(58 + sum * 3.2 + extra), 28, 96);
  };
  const sym = (x: string[], y: string[]): [string, string][] => {
    const out: [string, string][] = [];
    for (const p of x) for (const q of y) out.push([p, q]);
    return out;
  };

  // BaZi layer
  const dmA = a.bazi.dayMaster.element as El;
  const dmB = b.bazi.dayMaster.element as El;
  const baziNotes: BilingualText[] = [];
  let baziDelta = 0;
  let relation: BilingualText;
  if (dmA === dmB) {
    relation = { 'zh-TW': `日主同為${EL_ZH[dmA]}：同頻、易懂彼此，但也容易互相競爭或放大同一盲點。`, en: `Same Day Master element (${dmA}): easy rapport, but shared blind spots and some rivalry.` };
    baziDelta += 2;
  } else if (GEN[dmA] === dmB) {
    relation = { 'zh-TW': `你的日主${EL_ZH[dmA]}生對方${EL_ZH[dmB]}：你較常付出與滋養，要留意是否單向消耗。`, en: `Your ${dmA} nourishes their ${dmB}: you tend to give more — watch for one-way depletion.` };
    baziDelta += 4;
  } else if (GEN[dmB] === dmA) {
    relation = { 'zh-TW': `對方日主${EL_ZH[dmB]}生你的${EL_ZH[dmA]}：你容易被支持與滋養，是相生的好結構。`, en: `Their ${dmB} nourishes your ${dmA}: you feel supported — a favorable generating structure.` };
    baziDelta += 8;
  } else if (CON[dmA] === dmB) {
    relation = { 'zh-TW': `你的${EL_ZH[dmA]}克對方${EL_ZH[dmB]}：你較強勢主導，宜刻意留空間給對方。`, en: `Your ${dmA} controls their ${dmB}: you lead strongly — deliberately leave them room.` };
    baziDelta += -2;
  } else {
    relation = { 'zh-TW': `對方${EL_ZH[dmB]}克你的${EL_ZH[dmA]}：你容易感到被管束，需要清楚表達自己的底線。`, en: `Their ${dmB} controls your ${dmA}: you may feel managed — state your limits clearly.` };
    baziDelta += -4;
  }
  const dayRel = branchRelation(a.bazi.pillars.day.branch, b.bazi.pillars.day.branch);
  if (dayRel) {
    baziDelta += dayRel.delta;
    baziNotes.push({ 'zh-TW': `日支 ${dayRel.zh}（夫妻宮互動）`, en: `Day branches: ${dayRel.en} (spouse-palace interaction)` });
  }
  const yearRel = branchRelation(a.bazi.pillars.year.branch, b.bazi.pillars.year.branch);
  if (yearRel) {
    baziDelta += Math.round(yearRel.delta / 2);
    baziNotes.push({ 'zh-TW': `年支（生肖）${yearRel.zh}`, en: `Year branches (zodiac): ${yearRel.en}` });
  }
  if (baziNotes.length === 0) baziNotes.push({ 'zh-TW': '日支與年支之間沒有特別的合或沖，關係主要取決於相處方式。', en: 'No special combine or clash between branches — it depends on how you relate.' });

  // Five-element complement
  const cover = (x: FullPredictionReport, y: FullPredictionReport) => {
    const fav = x.bazi.favorableElements as El[];
    const counts = y.bazi.fiveElements as Record<El, number>;
    const avg = (Object.values(counts) as number[]).reduce((s, v) => s + v, 0) / 5;
    return fav.length ? fav.filter((f) => counts[f] >= avg).length / fav.length : 0.5;
  };
  const complement = (cover(a, b) + cover(b, a)) / 2;

  const radar: SynRadarAxis[] = [
    {
      id: 'emotion',
      label: { 'zh-TW': '情感共鳴', en: 'Emotional resonance' },
      score: score([...sym(['Moon'], ['Moon', 'Venus', 'Sun']), ...sym(['Venus'], ['Moon', 'Venus']), ['Sun', 'Moon']]),
      note: { 'zh-TW': '月亮、金星、太陽之間的相位', en: 'Moon / Venus / Sun contacts' },
    },
    {
      id: 'comm',
      label: { 'zh-TW': '溝通默契', en: 'Communication' },
      score: score([...sym(['Mercury'], ['Mercury', 'Moon', 'Sun', 'Venus']), ['Moon', 'Mercury'], ['Sun', 'Mercury'], ['Venus', 'Mercury']]),
      note: { 'zh-TW': '水星與日月金之間的相位', en: 'Mercury contacts' },
    },
    {
      id: 'long',
      label: { 'zh-TW': '長久穩定', en: 'Long-term stability' },
      score: score([...sym(['Saturn'], ['Sun', 'Moon', 'Venus']), ...sym(['Sun', 'Moon', 'Venus'], ['Saturn']), ['Jupiter', 'Sun'], ['Sun', 'Jupiter']], false, baziDelta * 1.4),
      note: { 'zh-TW': '土星／木星連結＋八字日支與日主關係', en: 'Saturn/Jupiter links + BaZi day-pillar relation' },
    },
    {
      id: 'passion',
      label: { 'zh-TW': '吸引與熱度', en: 'Attraction & passion' },
      score: score([['Venus', 'Mars'], ['Mars', 'Venus'], ['Sun', 'Mars'], ['Mars', 'Sun'], ['Mars', 'Mars'], ['Moon', 'Mars'], ['Mars', 'Moon']], true),
      note: { 'zh-TW': '金星火星互動與太陽火星', en: 'Venus–Mars & Sun–Mars' },
    },
    {
      id: 'growth',
      label: { 'zh-TW': '互補成長', en: 'Complement & growth' },
      score: clamp(Math.round(42 + complement * 50 + (aspects.filter((x) => x.a === 'Jupiter' || x.b === 'Jupiter').filter((x) => x.harmonious).length ? 5 : 0)), 30, 96),
      note: { 'zh-TW': '兩人喜用五行互補度＋木星相位', en: 'Favorable-element complement + Jupiter' },
    },
  ];

  const overall = Math.round(radar[0].score * 0.25 + radar[1].score * 0.15 + radar[2].score * 0.25 + radar[3].score * 0.15 + radar[4].score * 0.2);
  const sorted = [...radar].sort((x, y) => y.score - x.score);
  const strengths = sorted.slice(0, 2).map((r) => ({
    'zh-TW': `「${r.label['zh-TW']}」${r.score} 分：這是你們最容易發力的面向，遇到卡關時優先回到這裡。`,
    en: `${r.label.en} (${r.score}): your strongest dimension — return to it when stuck.`,
  }));
  const watchouts = sorted.slice(-2).map((r) => ({
    'zh-TW': `「${r.label['zh-TW']}」${r.score} 分：這是需要刻意經營的面向，建議提前約定規則與期待。`,
    en: `${r.label.en} (${r.score}): needs deliberate care — agree rules and expectations early.`,
  }));

  const verdict: BilingualText =
    overall >= 82
      ? { 'zh-TW': '高度契合：多個面向互相加分，重點是別把默契當理所當然，仍要定期溝通。', en: 'High compatibility — many layers reinforce each other; keep communicating, don’t take rapport for granted.' }
      : overall >= 70
      ? { 'zh-TW': '良好契合：有明確優勢也有需磨合之處，用規則與溝通即可轉為長處。', en: 'Good compatibility — clear strengths plus areas to tune; rules and conversation turn friction into strength.' }
      : overall >= 58
      ? { 'zh-TW': '需要經營：差異明顯，成敗取決於雙方是否願意調整節奏與期待。', en: 'Needs work — differences are real; success depends on both adjusting pace and expectations.' }
      : { 'zh-TW': '挑戰較大：張力集中，建議放慢步調、釐清核心價值後再做重大承諾。', en: 'Challenging — tension is concentrated; slow down and clarify core values before major commitments.' };

  return {
    aLabel,
    bLabel,
    aPlanets,
    bPlanets,
    aAsc: a.astrology.ascendant.longitude,
    bAsc: b.astrology.ascendant.longitude,
    aspects: aspects.slice(0, 40),
    topAspects: aspects.slice(0, 8),
    radar,
    overall,
    verdict,
    elements: { a: a.bazi.fiveElements as Record<El, number>, b: b.bazi.fiveElements as Record<El, number> },
    baziRelation: relation,
    baziNotes,
    hd: { a: a.humanDesign.type, b: b.humanDesign.type },
    strengths,
    watchouts,
  };
}

/** Golden dates that avoid BOTH people's natal clashes and use the overlap of both favorable elements. */
export function calculateCoupleDates(
  a: FullPredictionReport,
  b: FullPredictionReport,
  purpose: 'romance' | 'contract' | 'business' | 'moving' | 'general'
) {
  return calculateAuspiciousDates(a.bazi, a.inputEcho.targetYear, purpose, new Date(), b.bazi);
}
