import { BilingualText, FullPredictionReport } from '../types';
import { angularDiff, getTropicalLongitude } from './astronomy';
import { firdariaMajorAt } from './predictiveWestern';

type El = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

const STEMS = '甲乙丙丁戊己庚辛壬癸'.split('');
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
const STEM_EL: El[] = ['Wood', 'Wood', 'Fire', 'Fire', 'Earth', 'Earth', 'Metal', 'Metal', 'Water', 'Water'];
const BR_EL: El[] = ['Water', 'Earth', 'Wood', 'Wood', 'Earth', 'Fire', 'Fire', 'Earth', 'Metal', 'Metal', 'Earth', 'Water'];
const GEN: Record<El, El> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const CON: Record<El, El> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };

export type TimelineTier = 'peak' | 'favorable' | 'steady' | 'caution';
export type UserEventCategory = 'career' | 'love' | 'wealth' | 'health' | 'family' | 'move';

export interface TimelineEvent {
  kind: 'daYun' | 'firdaria' | 'transit' | 'return';
  zh: string;
  en: string;
  weight: number;
}

export interface TimelineYear {
  year: number;
  age: number;
  ganZhi: string;
  tenGod: BilingualText;
  daYunLabel: string;
  daYunRating: 'peak' | 'favorable' | 'balanced' | 'tempering' | null;
  profectionHouse: number;
  firdariaLord: BilingualText;
  personalYear: number;
  ziweiDecade: string;
  score: number;
  tier: TimelineTier;
  events: TimelineEvent[];
  isTurning: boolean;
  parts: { label: BilingualText; delta: number }[];
}

export interface UserLifeEvent {
  id: string;
  year: number;
  label: string;
  category: UserEventCategory;
  tone: 'up' | 'down';
}

export interface CalibrationDetail {
  event: UserLifeEvent;
  timingMatch: boolean;
  toneMatch: boolean;
  nearestTurningYear: number | null;
}

export interface CalibrationResult {
  total: number;
  timingHits: number;
  toneHits: number;
  timingPct: number;
  tonePct: number;
  verdict: BilingualText;
  details: CalibrationDetail[];
}

function reduceNum(n: number): number {
  let v = n;
  while (v > 9 && v !== 11 && v !== 22 && v !== 33) {
    v = String(v)
      .split('')
      .reduce((a, b) => a + Number(b), 0);
  }
  return v;
}

function tenGodOf(dmEl: El, dmYang: boolean, el: El, yang: boolean): BilingualText {
  const same = dmYang === yang;
  if (el === dmEl) return same ? { 'zh-TW': '比肩', en: 'Friend' } : { 'zh-TW': '劫財', en: 'Rob Wealth' };
  if (GEN[el] === dmEl) return same ? { 'zh-TW': '偏印', en: 'Indirect Resource' } : { 'zh-TW': '正印', en: 'Direct Resource' };
  if (GEN[dmEl] === el) return same ? { 'zh-TW': '食神', en: 'Eating God' } : { 'zh-TW': '傷官', en: 'Hurting Officer' };
  if (CON[dmEl] === el) return same ? { 'zh-TW': '偏財', en: 'Indirect Wealth' } : { 'zh-TW': '正財', en: 'Direct Wealth' };
  return same ? { 'zh-TW': '七殺', en: 'Seven Killings' } : { 'zh-TW': '正官', en: 'Direct Officer' };
}

const PERSONAL_YEAR_DELTA: Record<number, number> = { 1: 4, 2: 1, 3: 4, 4: -2, 5: 3, 6: 2, 7: -1, 8: 5, 9: 0, 11: 3, 22: 4, 33: 3 };
const PROFECTION_DELTA: Record<number, number> = { 1: 3, 2: 3, 3: 1, 4: 0, 5: 3, 6: -2, 7: 2, 8: -3, 9: 2, 10: 4, 11: 4, 12: -3 };
const FIRDARIA_DELTA: Record<string, number> = { Jupiter: 4, Sun: 3, Venus: 3, Mercury: 1, Moon: 0, Mars: -2, Saturn: -3, NorthNode: 2, SouthNode: -2 };
const BRANCH_CLASH = (i: number) => (i + 6) % 12;
const BRANCH_HE: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };

const SLOW_PLANETS: { id: string; zh: string; en: string; w: Record<number, number> }[] = [
  { id: 'Jupiter', zh: '木星', en: 'Jupiter', w: { 0: 3, 90: 1, 180: 1 } },
  { id: 'Saturn', zh: '土星', en: 'Saturn', w: { 0: -2, 90: -3, 180: -3 } },
  { id: 'Uranus', zh: '天王星', en: 'Uranus', w: { 0: -1, 90: -2, 180: -1 } },
  { id: 'Pluto', zh: '冥王星', en: 'Pluto', w: { 0: -2, 90: -3, 180: -2 } },
];
const ASPECT_NAME: Record<number, { zh: string; en: string }> = {
  0: { zh: '合', en: 'conjunct' },
  90: { zh: '刑', en: 'square' },
  180: { zh: '沖', en: 'opposite' },
};

function tierOf(score: number): TimelineTier {
  return score >= 82 ? 'peak' : score >= 70 ? 'favorable' : score >= 58 ? 'steady' : 'caution';
}

/**
 * Builds a 0–90 year life timeline by fusing BaZi Da Yun + annual pillars, Zi Wei decades,
 * Western Profections, Firdaria, numerology personal years and slow-planet transits (all local).
 */
export function buildLifeTimeline(report: FullPredictionReport): TimelineYear[] {
  const [by, bm, bd] = report.precision.resolvedGregorianDate.split('-').map(Number);
  const bazi = report.bazi;
  const astro = report.astrology;
  const dmEl = bazi.dayMaster.element as El;
  const dmYang = bazi.dayMaster.yinYang === 'Yang';
  const fav = bazi.favorableElements as El[];
  const unfav = bazi.unfavorableElements as El[];
  const natalDayBr = BRANCHES.indexOf(bazi.pillars.day.branch);
  const sect = report.westernPredictive.firdaria.sect;

  const lonOf = (id: string) => astro.planets.find((p) => p.id === id)?.longitude;
  const natalPts = [
    { zh: '本命太陽', en: 'natal Sun', lon: lonOf('Sun') },
    { zh: '本命月亮', en: 'natal Moon', lon: lonOf('Moon') },
    { zh: '本命上升', en: 'natal Ascendant', lon: astro.ascendant.longitude },
    { zh: '本命天頂', en: 'natal Midheaven', lon: astro.midheaven.longitude },
  ].filter((p): p is { zh: string; en: string; lon: number } => typeof p.lon === 'number');
  const natalSaturn = lonOf('Saturn');
  const natalJupiter = lonOf('Jupiter');
  const natalUranus = lonOf('Uranus');

  const out: TimelineYear[] = [];
  let prevFirdaria = '';
  let prevScore = 0;

  for (let age = 0; age <= 90; age++) {
    const year = by + age;
    const stemIdx = (((year - 4) % 10) + 10) % 10;
    const brIdx = (((year - 4) % 12) + 12) % 12;
    const yStemEl = STEM_EL[stemIdx];
    const yBrEl = BR_EL[brIdx];
    const tg = tenGodOf(dmEl, dmYang, yStemEl, stemIdx % 2 === 0);

    const dy = [...bazi.daYun].reverse().find((d) => year >= d.startYear) ?? null;
    const parts: TimelineYear['parts'] = [];
    let s = 62;
    const add = (zh: string, en: string, delta: number) => {
      if (delta === 0) return;
      s += delta;
      parts.push({ label: { 'zh-TW': zh, en }, delta });
    };

    if (dy) {
      const d = dy.rating === 'peak' ? 9 : dy.rating === 'favorable' ? 5 : dy.rating === 'tempering' ? -5 : 0;
      add(`大運 ${dy.stem}${dy.branch}（${dy.rating === 'peak' ? '雙補喜用' : dy.rating === 'favorable' ? '喜用透顯' : dy.rating === 'tempering' ? '磨練期' : '平穩'}）`, `Da Yun ${dy.stem}${dy.branch}`, d);
    }
    add(`流年天干 ${STEMS[stemIdx]}（${tg['zh-TW']}）`, `Annual stem ${STEMS[stemIdx]} (${tg.en})`, fav.includes(yStemEl) ? 5 : unfav.includes(yStemEl) ? -5 : 0);
    add(`流年地支 ${BRANCHES[brIdx]}`, `Annual branch ${BRANCHES[brIdx]}`, fav.includes(yBrEl) ? 3 : unfav.includes(yBrEl) ? -3 : 0);
    if (natalDayBr >= 0) {
      if (brIdx === BRANCH_CLASH(natalDayBr)) add('流年沖日支', 'Annual branch clashes Day branch', -4);
      else if (BRANCH_HE[brIdx] === natalDayBr) add('流年合日支', 'Annual branch combines with Day branch', 2);
    }

    const py = reduceNum(reduceNum(bm + bd) + reduceNum(year));
    add(`個人流年數 ${py}`, `Personal Year ${py}`, PERSONAL_YEAR_DELTA[py] ?? 0);

    const profHouse = (age % 12) + 1;
    add(`小限第 ${profHouse} 宮`, `Profection House ${profHouse}`, PROFECTION_DELTA[profHouse] ?? 0);

    const fr = firdariaMajorAt(sect, age);
    add(`法達 ${fr.name['zh-TW']}大限`, `Firdaria ${fr.name.en}`, FIRDARIA_DELTA[fr.id] ?? 0);

    const events: TimelineEvent[] = [];
    if (dy && year === dy.startYear && age > 0) {
      events.push({
        kind: 'daYun',
        zh: `大運交脫：進入 ${dy.stem}${dy.branch} 運（${dy.tenGodLabel['zh-TW']}）`,
        en: `Da Yun shift into ${dy.stem}${dy.branch} (${dy.tenGodLabel.en})`,
        weight: dy.rating === 'peak' ? 3 : dy.rating === 'tempering' ? -2 : 1,
      });
    }
    if (fr.id !== prevFirdaria && age > 0) {
      events.push({
        kind: 'firdaria',
        zh: `法達換限：進入${fr.name['zh-TW']}大限`,
        en: `Firdaria shift into ${fr.name.en} period`,
        weight: FIRDARIA_DELTA[fr.id] ?? 0,
      });
    }
    prevFirdaria = fr.id;

    // Slow-planet transits sampled every ~2 months (tight orbs so each hit is a real "turning" year)
    const best = new Map<string, { orb: number; ev: TimelineEvent }>();
    const samples = [0, 2, 4, 6, 8, 10].map((m) => new Date(Date.UTC(year, m, 15)));
    for (const dt of samples) {
      for (const pl of SLOW_PLANETS) {
        const lon = getTropicalLongitude(pl.id, dt);
        for (const np of natalPts) {
          const diff = angularDiff(lon, np.lon);
          for (const ang of [0, 90, 180]) {
            if (pl.id === 'Jupiter' && ang !== 0) continue; // Jupiter: conjunctions only (otherwise nearly every year hits)
            const orb = Math.abs(diff - ang);
            const limit = pl.id === 'Jupiter' ? 1.5 : 2;
            if (orb > limit) continue;
            const key = `${pl.id}-${ang}-${np.zh}`;
            const prev = best.get(key);
            if (!prev || orb < prev.orb) {
              best.set(key, {
                orb,
                ev: {
                  kind: 'transit',
                  zh: `${pl.zh}${ASPECT_NAME[ang].zh}${np.zh}`,
                  en: `${pl.en} ${ASPECT_NAME[ang].en} ${np.en}`,
                  weight: pl.w[ang] ?? 0,
                },
              });
            }
          }
        }
        const ret = (natal: number | undefined, ang: number, zh: string, en: string, w: number) => {
          if (typeof natal !== 'number') return;
          const orb = Math.abs(angularDiff(lon, natal) - ang);
          if (orb > 3) return;
          const key = `ret-${zh}`;
          const prev = best.get(key);
          if (!prev || orb < prev.orb) best.set(key, { orb, ev: { kind: 'return', zh, en, weight: w } });
        };
        if (pl.id === 'Saturn') ret(natalSaturn, 0, '土星回歸（人生成熟關卡）', 'Saturn Return (maturity threshold)', -1);
        if (pl.id === 'Jupiter') ret(natalJupiter, 0, '木星回歸（擴張新循環）', 'Jupiter Return (new expansion cycle)', 3);
        if (pl.id === 'Uranus') ret(natalUranus, 180, '天王星對分（中年轉變期）', 'Uranus Opposition (midlife shift)', -1);
      }
    }
    for (const { ev } of best.values()) events.push(ev);

    const evSum = Math.max(-6, Math.min(6, events.filter((e) => e.kind !== 'daYun').reduce((a, e) => a + e.weight, 0)));
    if (evSum !== 0) {
      s += evSum;
      parts.push({ label: { 'zh-TW': '行運／換期事件', en: 'Transit & period events' }, delta: evSum });
    }

    const score = Math.max(38, Math.min(98, Math.round(s)));
    out.push({
      year,
      age,
      ganZhi: `${STEMS[stemIdx]}${BRANCHES[brIdx]}`,
      tenGod: tg,
      daYunLabel: dy ? `${dy.stem}${dy.branch}` : '—',
      daYunRating: dy ? dy.rating : null,
      profectionHouse: profHouse,
      firdariaLord: fr.name,
      personalYear: py,
      ziweiDecade: (() => {
        const nominal = age + 1;
        const p = report.ziwei.palaces.find((pl) => nominal >= pl.decadalRange[0] && nominal <= pl.decadalRange[1]);
        return p ? `${p.nameZh}宮（${p.decadalRange[0]}–${p.decadalRange[1]}歲）` : '—';
      })(),
      score,
      tier: tierOf(score),
      events,
      isTurning: false,
      parts,
    });
    prevScore = score;
  }
  void prevScore;

  // Turning years = the ~18% most significant years (rank-based, so the calibration baseline stays meaningful)
  const significance = out.map((y, i) => {
    let s = 0;
    for (const e of y.events) {
      s += e.kind === 'daYun' || e.kind === 'return' ? 3 : e.kind === 'firdaria' ? 2.5 : Math.abs(e.weight);
    }
    const swing = i > 0 ? Math.abs(y.score - out[i - 1].score) : 0;
    if (swing >= 8) s += swing / 4;
    return s;
  });
  const keep = Math.round(out.length * 0.18);
  out
    .map((_, i) => ({ i, s: significance[i] }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, keep)
    .forEach((x) => {
      out[x.i].isTurning = true;
    });
  return out;
}

/** Compares the user's own past life events with the model's turning years (honest, transparent calibration). */
export function calibrateTimeline(timeline: TimelineYear[], events: UserLifeEvent[]): CalibrationResult {
  const byYear = new Map(timeline.map((t) => [t.year, t]));
  const details: CalibrationDetail[] = events.map((ev) => {
    let nearest: number | null = null;
    let timingMatch = false;
    for (const dy of [0, -1, 1]) {
      const t = byYear.get(ev.year + dy);
      if (t?.isTurning) {
        timingMatch = true;
        nearest = t.year;
        break;
      }
    }
    const here = byYear.get(ev.year);
    const prev = byYear.get(ev.year - 1);
    const next = byYear.get(ev.year + 1);
    let toneMatch = false;
    if (here) {
      const ref = Math.max(here.score, next?.score ?? 0);
      const low = Math.min(here.score, prev?.score ?? 99, next?.score ?? 99);
      toneMatch = ev.tone === 'up' ? ref >= 70 || (prev ? here.score > prev.score : false) : low < 62 || (prev ? here.score < prev.score : false);
    }
    return { event: ev, timingMatch, toneMatch, nearestTurningYear: nearest };
  });
  const total = details.length;
  const timingHits = details.filter((d) => d.timingMatch).length;
  const toneHits = details.filter((d) => d.toneMatch).length;
  const timingPct = total ? Math.round((timingHits / total) * 100) : 0;
  const tonePct = total ? Math.round((toneHits / total) * 100) : 0;
  const base = timeline.filter((t) => t.isTurning).length / Math.max(1, timeline.length);
  const chance = 1 - Math.pow(1 - base, 3); // probability a random year has a turning year within ±1
  const chancePct = Math.round(chance * 100);
  const verdict: BilingualText =
    total === 0
      ? { 'zh-TW': '尚未加入過往大事。加入 3 件以上，系統會比對命盤轉折年並給出校準度。', en: 'No past events yet. Add 3+ to compare against modelled turning years.' }
      : timingPct >= 70 && timingPct >= chancePct + 15
      ? { 'zh-TW': `你的 ${total} 件大事中 ${timingHits} 件落在命盤轉折年前後 ±1 年（${timingPct}%），明顯高於隨機水準（約 ${chancePct}%），代表出生時間與命盤節奏吻合度高。`, en: `${timingHits}/${total} of your events fall within ±1 year of modelled turning years (${timingPct}%), well above chance — strong birth-time fit.` }
      : timingPct >= 40
      ? { 'zh-TW': `${timingHits}/${total} 件吻合（${timingPct}%，純隨機約 ${chancePct}%），未明顯高於隨機；轉折年定義較寬鬆，建議再補充更多事件，或對照「生時校正表」微調時辰。`, en: `${timingHits}/${total} match (${timingPct}%, chance ≈ ${chancePct}%): not clearly above chance. Add more events or review the Rectification Table.` }
      : { 'zh-TW': `僅 ${timingHits}/${total} 件吻合（${timingPct}%，純隨機約 ${chancePct}%），偏低。可能是出生時間有誤差、事件年份記憶偏差，或事件屬個人選擇而非週期觸發，請謹慎看待時間軸。`, en: `Only ${timingHits}/${total} match (${timingPct}%, chance ≈ ${chancePct}%): low. Birth time may be off, or events were choice-driven; treat the timeline cautiously.` };
  return { total, timingHits, toneHits, timingPct, tonePct, verdict, details };
}
