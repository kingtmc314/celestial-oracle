import { BilingualText, FocusArea, FullPredictionReport, PredictionInput } from '../types';
import { runMasterPrediction } from './master';

export interface DecisionOption {
  label: string;
  focus: FocusArea;
}

export interface DecisionOutcome {
  castLines: BilingualText[];
  label: string;
  focus: FocusArea;
  score: number;
  stance: string;
  stanceLabel: BilingualText;
  confidence: number;
  directAnswer: BilingualText;
  topDate: string;
  bestHours: string[];
  peakMonths: BilingualText[];
  cautionMonths: BilingualText[];
  opportunities: BilingualText[];
  risks: BilingualText[];
  domainMomentum: number;
  report: FullPredictionReport;
}

export interface DecisionResult {
  a: DecisionOutcome;
  b: DecisionOutcome;
  winner: 'A' | 'B' | 'tie';
  margin: number;
  advice: BilingualText;
}

const STANCE_BASE: Record<string, number> = { strong_go: 86, strategic_go: 74, cautious_wait: 58, pivot_needed: 42 };
const FOCUS_DOMAIN: Record<FocusArea, 'identity' | 'career' | 'wealth' | 'love' | 'health' | 'timing'> = {
  overall: 'identity',
  career: 'career',
  wealth: 'wealth',
  love: 'love',
  health: 'health',
  decision: 'timing',
  annual: 'timing',
};

function hashText(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Six I Ching line values (6–9, classic 1:3:3:1 coin odds) derived deterministically from the option wording. */
function coinsFromText(t: string): number[] {
  let s = hashText(t) || 1;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s >>> 16;
  };
  return Array.from({ length: 6 }, () => {
    let sum = 0;
    for (let c = 0; c < 3; c++) sum += rnd() % 2 === 0 ? 2 : 3;
    return sum;
  });
}

function runOption(input: PredictionInput, opt: DecisionOption): DecisionOutcome {
  // Each option is cast from ITS OWN wording: question-seeded cards/runes/dice plus wording-derived coins.
  // Deterministic (same input => same result) yet different wording => genuinely different cast.
  const report = runMasterPrediction({
    ...input,
    userQuestion: opt.label,
    focusArea: opt.focus,
    tarotDraw: undefined,
    ichingCoins: coinsFromText(opt.label),
    runeDraw: undefined,
    lenormandDraw: undefined,
    astroDice: undefined,
  });
  const digest = report.synthesis.masterDigest;
  const da = digest.directAnswer;
  const dom = report.synthesis.domains.find((d) => d.id === FOCUS_DOMAIN[opt.focus]);
  const momentum = dom ? dom.momentumScore : 70;

  // Option-specific cast signals
  const tarotAvg = report.tarot.cards.reduce((a, c) => a + c.energyScore, 0) / Math.max(1, report.tarot.cards.length);
  const tone = report.iching.primary.fortuneTone;
  const ichingDelta = tone === 'auspicious' ? 6 : tone === 'balanced' ? 2 : tone === 'transformative' ? 1 : -5;
  const rel = report.heluoMeihua.meihua.tiYongRelation['zh-TW'];
  const meihuaDelta = rel.includes('用生體') ? 7 : rel.includes('比和') ? 5 : rel.includes('體克用') ? 2 : rel.includes('體生用') ? -2 : -6;
  const lenPos = report.lenormand.cards.filter((c) => c.tone === 'positive').length;
  const lenNeg = report.lenormand.cards.filter((c) => c.tone === 'challenge').length;
  const lenDelta = (lenPos - lenNeg) * 2;
  const cast = tarotAvg * 6 + ichingDelta + meihuaDelta + lenDelta;

  const score = Math.round(
    Math.max(
      20,
      Math.min(98, 55 + ((STANCE_BASE[da.stance] ?? 60) - 60) * 0.35 + (momentum - 70) * 0.2 + (da.confidencePct - 80) * 0.25 + cast)
    )
  );
  const castLines: BilingualText[] = [
    {
      'zh-TW': `塔羅：${report.tarot.cards.map((c) => `${c.name['zh-TW']}${c.reversed ? '(逆)' : ''}`).join('、')}`,
      en: `Tarot: ${report.tarot.cards.map((c) => `${c.name.en}${c.reversed ? ' (R)' : ''}`).join(', ')}`,
    },
    {
      'zh-TW': `易經：${report.iching.primary.nameZh}${report.iching.relating ? ` → ${report.iching.relating.nameZh}` : ''}`,
      en: `I Ching: ${report.iching.primary.nameEn}${report.iching.relating ? ` → ${report.iching.relating.nameEn}` : ''}`,
    },
    {
      'zh-TW': `梅花易數：${report.heluoMeihua.meihua.tiYongRelation['zh-TW']}`,
      en: `Meihua: ${report.heluoMeihua.meihua.tiYongRelation.en}`,
    },
    {
      'zh-TW': `雷諾曼：${lenPos} 張順、${lenNeg} 張挑戰`,
      en: `Lenormand: ${lenPos} positive, ${lenNeg} challenging`,
    },
  ];
  const sortedMonths = [...report.synthesis.monthlyForecast].sort((x, y) => y.score - x.score);
  const top = report.auspiciousDates.topDates[0];
  return {
    castLines,
    label: opt.label,
    focus: opt.focus,
    score,
    stance: da.stance,
    stanceLabel: da.stanceLabel,
    confidence: da.confidencePct,
    directAnswer: da.directAnswer,
    topDate: top ? `${top.dateStr}（${top.score}）` : '—',
    bestHours: top?.bestHours.slice(0, 2) ?? [],
    peakMonths: sortedMonths.slice(0, 3).map((m) => m.monthLabel),
    cautionMonths: sortedMonths.slice(-2).map((m) => m.monthLabel),
    opportunities: digest.fourQuadrants.opportunities.map((o) => o.text),
    risks: digest.fourQuadrants.risks.map((r) => r.text),
    domainMomentum: Math.round(momentum),
    report,
  };
}

export function simulateDecision(input: PredictionInput, optA: DecisionOption, optB: DecisionOption): DecisionResult {
  const a = runOption(input, optA);
  const b = runOption(input, optB);
  const diff = a.score - b.score;
  const margin = Math.abs(diff);
  const winner: DecisionResult['winner'] = margin < 3 ? 'tie' : diff > 0 ? 'A' : 'B';
  const advice: BilingualText =
    winner === 'tie'
      ? { 'zh-TW': `兩個選項分數相近（差 ${margin} 分），命盤沒有明確偏向。建議以「小規模試驗」降低風險，或依你的人類圖內在權威與現實條件（金錢、時間、家人）決定。`, en: `Scores are nearly equal (Δ${margin}). The chart doesn’t clearly favor either — run a small pilot or decide by your inner authority and real-world constraints.` }
      : margin >= 8
      ? { 'zh-TW': `選項 ${winner} 明顯占優（差 ${margin} 分）。仍請把它當作「時機與風險的參考」，並在其黃金吉日與高峰月前完成準備。`, en: `Option ${winner} is clearly favored (Δ${margin}). Treat it as timing/risk guidance and prepare ahead of its golden date and peak months.` }
      : { 'zh-TW': `選項 ${winner} 略占優（差 ${margin} 分）。差距不大，建議保留退路，並先處理另一選項中被點出的風險。`, en: `Option ${winner} is slightly favored (Δ${margin}). Keep an exit path and address the risks flagged on the other option.` };
  return { a, b, winner, margin, advice };
}
