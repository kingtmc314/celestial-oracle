import { Solar } from 'lunar-typescript';
import { AstrologyResult, BaZiResult, BilingualText } from '../types';
import { angularDiff, getTropicalLongitude, normDeg } from './astronomy';
import { toTrad } from './auspiciousDates';

type El = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type FortuneTier = 'peak' | 'favorable' | 'steady' | 'caution';

export interface FortuneContext {
  bazi: BaZiResult;
  astrology: AstrologyResult;
  birthMonth: number;
  birthDay: number;
}

export interface DailyFortune {
  dateStr: string;
  weekday: BilingualText;
  score: number;
  tier: FortuneTier;
  dayGanZhi: string;
  officer: string;
  personalDay: number;
  moonHouse: number;
  focus: BilingualText;
  luckyHours: string[];
  luckyColor: BilingualText;
  luckyNumber: number;
  doList: string[];
  avoidList: string[];
  tip: BilingualText;
  factors: { label: BilingualText; delta: number }[];
}

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
const BR_EL: Record<string, El> = { 子: 'Water', 丑: 'Earth', 寅: 'Wood', 卯: 'Wood', 辰: 'Earth', 巳: 'Fire', 午: 'Fire', 未: 'Earth', 申: 'Metal', 酉: 'Metal', 戌: 'Earth', 亥: 'Water' };
const STEM_EL: Record<string, El> = { 甲: 'Wood', 乙: 'Wood', 丙: 'Fire', 丁: 'Fire', 戊: 'Earth', 己: 'Earth', 庚: 'Metal', 辛: 'Metal', 壬: 'Water', 癸: 'Water' };
const HE: Record<string, string> = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
const HOURS = ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'];
const WEEKDAYS: BilingualText[] = [
  { 'zh-TW': '週日', en: 'Sun' }, { 'zh-TW': '週一', en: 'Mon' }, { 'zh-TW': '週二', en: 'Tue' },
  { 'zh-TW': '週三', en: 'Wed' }, { 'zh-TW': '週四', en: 'Thu' }, { 'zh-TW': '週五', en: 'Fri' }, { 'zh-TW': '週六', en: 'Sat' },
];

const COLORS: Record<El, BilingualText> = {
  Wood: { 'zh-TW': '青綠色', en: 'Jade green' },
  Fire: { 'zh-TW': '朱紅色', en: 'Vermilion red' },
  Earth: { 'zh-TW': '琥珀黃', en: 'Amber yellow' },
  Metal: { 'zh-TW': '銀白色', en: 'Silver white' },
  Water: { 'zh-TW': '靛藍色', en: 'Indigo blue' },
};
const NUMBERS: Record<El, number[]> = { Wood: [3, 4], Fire: [9], Earth: [2, 5, 8], Metal: [6, 7], Water: [1] };

const HOUSE_FOCUS: Record<number, BilingualText> = {
  1: { 'zh-TW': '自我行動與形象', en: 'Self & initiative' },
  2: { 'zh-TW': '財務與資源', en: 'Money & resources' },
  3: { 'zh-TW': '溝通與學習', en: 'Communication & learning' },
  4: { 'zh-TW': '家庭與內在安全感', en: 'Home & inner security' },
  5: { 'zh-TW': '創意與戀愛', en: 'Creativity & romance' },
  6: { 'zh-TW': '工作流程與健康', en: 'Work routines & health' },
  7: { 'zh-TW': '伴侶與合作', en: 'Partnership & deals' },
  8: { 'zh-TW': '深度資源與蛻變', en: 'Shared resources & change' },
  9: { 'zh-TW': '遠行與視野', en: 'Travel & perspective' },
  10: { 'zh-TW': '事業與公眾形象', en: 'Career & reputation' },
  11: { 'zh-TW': '人脈與願景', en: 'Network & vision' },
  12: { 'zh-TW': '沉澱與休息', en: 'Rest & retreat' },
};

const DAY_NUM_DELTA: Record<number, number> = { 1: 3, 2: 1, 3: 3, 4: -1, 5: 2, 6: 2, 7: -1, 8: 4, 9: 0, 11: 3, 22: 4, 33: 3 };
const GOOD_OFFICERS = ['成', '開', '定', '滿', '除', '收'];
const BAD_OFFICERS = ['破', '危', '閉', '劫'];

function reduceNum(n: number): number {
  let v = n;
  while (v > 9 && v !== 11 && v !== 22 && v !== 33) {
    v = String(v).split('').reduce((a, b) => a + Number(b), 0);
  }
  return v;
}

function houseOf(lon: number, cusps: number[]): number {
  const L = normDeg(lon);
  for (let i = 0; i < 12; i++) {
    const span = normDeg(cusps[(i + 1) % 12] - cusps[i]);
    if (normDeg(L - cusps[i]) < span) return i + 1;
  }
  return 1;
}

export function tierOfScore(score: number): FortuneTier {
  return score >= 82 ? 'peak' : score >= 70 ? 'favorable' : score >= 55 ? 'steady' : 'caution';
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Personal daily score from BaZi day pillar, 12 officers, natal clashes, Moon transit and numerology (all local). */
export function calculateDailyFortune(ctx: FortuneContext, y: number, m: number, d: number): DailyFortune {
  const { bazi, astrology } = ctx;
  const lunar = Solar.fromYmd(y, m, d).getLunar();
  const dayGan = lunar.getDayGan();
  const dayZhi = lunar.getDayZhi();
  const officer = toTrad(lunar.getZhiXing());
  const fav = bazi.favorableElements as El[];
  const unfav = bazi.unfavorableElements as El[];
  const factors: DailyFortune['factors'] = [];
  let s = 60;
  const add = (zh: string, en: string, delta: number) => {
    if (!delta) return;
    s += delta;
    factors.push({ label: { 'zh-TW': zh, en }, delta });
  };

  const gEl = STEM_EL[dayGan];
  const zEl = BR_EL[dayZhi];
  add(`日干 ${dayGan}（${gEl === 'Wood' ? '木' : gEl === 'Fire' ? '火' : gEl === 'Earth' ? '土' : gEl === 'Metal' ? '金' : '水'}）`, `Day stem ${dayGan}`, fav.includes(gEl) ? 7 : unfav.includes(gEl) ? -6 : 0);
  add(`日支 ${dayZhi}`, `Day branch ${dayZhi}`, fav.includes(zEl) ? 4 : unfav.includes(zEl) ? -3 : 0);

  const yBr = bazi.pillars.year.branch;
  const dBr = bazi.pillars.day.branch;
  const idx = BRANCHES.indexOf(dayZhi);
  if (idx >= 0) {
    const clash = BRANCHES[(idx + 6) % 12];
    if (clash === dBr) add('日沖本命日支', 'Day clashes your Day branch', -9);
    if (clash === yBr) add('日沖本命年支（歲破）', 'Day clashes your Year branch', -7);
    if (HE[dayZhi] === dBr) add('日合本命日支', 'Day combines with your Day branch', 5);
    if (HE[dayZhi] === yBr) add('日合本命年支', 'Day combines with your Year branch', 3);
  }
  add(`建除「${officer}」日`, `Officer: ${officer}`, GOOD_OFFICERS.includes(officer) ? 6 : BAD_OFFICERS.includes(officer) ? -7 : 0);

  const moonLon = getTropicalLongitude('Moon', new Date(Date.UTC(y, m - 1, d, 4, 0, 0)));
  const mh = houseOf(moonLon, astrology.houseCusps);
  add(`月亮行經第 ${mh} 宮`, `Moon in House ${mh}`, [1, 2, 5, 9, 10, 11].includes(mh) ? 4 : [6, 8, 12].includes(mh) ? -3 : 0);

  let moonAsp = 0;
  for (const pl of astrology.planets) {
    const benefic = ['Sun', 'Moon', 'Venus', 'Jupiter'].includes(pl.id);
    const malefic = ['Saturn', 'Mars', 'Pluto'].includes(pl.id);
    if (!benefic && !malefic) continue;
    const diff = angularDiff(moonLon, pl.longitude);
    if (Math.abs(diff) <= 4) moonAsp += benefic ? 3 : -2;
    else if (Math.abs(diff - 120) <= 3 || Math.abs(diff - 60) <= 3) moonAsp += benefic ? 2 : 1;
    else if (Math.abs(diff - 90) <= 4 || Math.abs(diff - 180) <= 4) moonAsp += malefic ? -3 : -1;
  }
  moonAsp = Math.max(-6, Math.min(6, moonAsp));
  add('月亮與本命行星相位', 'Moon aspects to natal planets', moonAsp);

  const personalDay = reduceNum(reduceNum(reduceNum(ctx.birthMonth + ctx.birthDay) + reduceNum(y)) + m + d);
  add(`個人日數 ${personalDay}`, `Personal Day ${personalDay}`, DAY_NUM_DELTA[personalDay] ?? 0);

  const score = Math.max(30, Math.min(97, Math.round(s)));
  const tier = tierOfScore(score);

  const luckyHours: string[] = [];
  const seen = new Set<string>();
  for (const t of lunar.getTimes()) {
    const z = t.getZhi();
    if (seen.has(z)) continue;
    seen.add(z);
    if (t.getTianShenLuck() === '吉' && luckyHours.length < 3) {
      luckyHours.push(`${z}時 ${HOURS[BRANCHES.indexOf(z)]}`);
    }
  }

  const favEl = fav[0] ?? 'Earth';
  const nums = NUMBERS[favEl];
  const yi = lunar.getDayYi().map(toTrad).filter((x) => !['諸事不宜', '餘事勿取'].includes(x));
  const ji = lunar.getDayJi().map(toTrad).filter((x) => x !== '諸事不忌');
  const focus = HOUSE_FOCUS[mh];

  const tip: BilingualText =
    tier === 'peak'
      ? { 'zh-TW': `氣場順風，適合主動出擊：把最重要的一件「${focus['zh-TW']}」相關事項排在吉時完成。`, en: `Strong tailwind — schedule your single most important ${focus.en.toLowerCase()} task inside a lucky hour.` }
      : tier === 'favorable'
      ? { 'zh-TW': `整體順暢，適合推進「${focus['zh-TW']}」；重要決定仍以人類圖內在權威把關。`, en: `Smooth day for ${focus.en.toLowerCase()}; still run key decisions through your inner authority.` }
      : tier === 'steady'
      ? { 'zh-TW': `平穩日，適合整理與維持節奏；避免臨時加碼承諾。`, en: `Steady day — tidy up and maintain rhythm; avoid last-minute commitments.` }
      : { 'zh-TW': `能量偏低或有沖犯：延後簽約與衝動消費，多休息、少爭辯，把重點放在「${focus['zh-TW']}」的小事。`, en: `Low-energy or clash day: postpone contracts & impulse buys, rest more, argue less.` };

  const dt = new Date(y, m - 1, d);
  return {
    dateStr: `${y}-${pad(m)}-${pad(d)}`,
    weekday: WEEKDAYS[dt.getDay()],
    score,
    tier,
    dayGanZhi: `${dayGan}${dayZhi}`,
    officer,
    personalDay,
    moonHouse: mh,
    focus,
    luckyHours,
    luckyColor: COLORS[favEl],
    luckyNumber: nums[(personalDay + d) % nums.length],
    doList: yi.slice(0, 4),
    avoidList: ji.slice(0, 3),
    tip,
    factors: [...factors].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)),
  };
}

export function buildFortuneRange(ctx: FortuneContext, start: Date, days: number): DailyFortune[] {
  const out: DailyFortune[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    out.push(calculateDailyFortune(ctx, d.getFullYear(), d.getMonth() + 1, d.getDate()));
  }
  return out;
}
