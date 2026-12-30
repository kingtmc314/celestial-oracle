import { BilingualText, NumerologyResult } from '../types';
import { getMissingNumberLessons } from './deepReadings';

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function reduceNum(n: number, keepMaster = true): number {
  let cur = Math.abs(Math.floor(n));
  while (cur > 9) {
    if (keepMaster && (cur === 11 || cur === 22 || cur === 33)) return cur;
    cur = String(cur)
      .split('')
      .reduce((acc, d) => acc + parseInt(d, 10), 0);
  }
  return cur;
}

const LIFE_PATH_PROFILES: Record<number, BilingualText> = {
  1: {
    'zh-TW': '1號開創者：獨立自主、原創領導力強，人生課題在於以自信帶領而非孤軍奮戰。',
    en: 'Life Path 1 (Pioneer): Independent, original, and self-directed; mastery comes from leading with courage without isolating yourself.',
  },
  2: {
    'zh-TW': '2號協調者：高敏感與外交天賦，擅長合作與整合，課題在於建立健康界線與自我價值。',
    en: 'Life Path 2 (Diplomat): Empathic, cooperative, and perceptive; mastery comes from balancing harmony with clear personal boundaries.',
  },
  3: {
    'zh-TW': '3號表達者：創意洋溢、魅力與語言表現力出眾，課題在於聚焦深化而非分散能量。',
    en: 'Life Path 3 (Creator): Expressive, charismatic, and imaginative; mastery comes from channeling joy into disciplined creative output.',
  },
  4: {
    'zh-TW': '4號建構者：務實穩健、重視系統與秩序，能打造長久基業，課題在於保持彈性與敞開。',
    en: 'Life Path 4 (Architect): Methodical, dependable, and foundation-building; mastery comes from balancing structure with adaptability.',
  },
  5: {
    'zh-TW': '5號自由探索者：靈活多變、熱愛體驗與突破框架，課題在於在自由中建立承諾與專注。',
    en: 'Life Path 5 (Catalyst): Dynamic, curious, and change-oriented; mastery comes from pairing freedom with purposeful commitment.',
  },
  6: {
    'zh-TW': '6號守護療癒者：責任感、美感與照顧能量深厚，課題在於先滋養自己再付出，避免過度承擔。',
    en: 'Life Path 6 (Nurturer): Responsible, aesthetic, and heart-centered; mastery comes from compassionate service without over-sacrificing.',
  },
  7: {
    'zh-TW': '7號真理探索者：深邃洞察、分析與靈性覺察並重，課題在於信任直覺並與世界分享智慧。',
    en: 'Life Path 7 (Seeker): Analytical, introspective, and truth-driven; mastery comes from bridging inner wisdom with human connection.',
  },
  8: {
    'zh-TW': '8號豐盛掌權者：具備商業格局、執行力與資源顯化天賦，課題在於兼顧權力與內在平衡。',
    en: 'Life Path 8 (Executive): Strategic, ambitious, and materially capable; mastery comes from aligning authority and abundance with integrity.',
  },
  9: {
    'zh-TW': '9號大愛理想家：視野宏觀、具慈悲心與跨界整合力，課題在於學會放下過去並落地實踐理想。',
    en: 'Life Path 9 (Humanitarian): Visionary, compassionate, and globally minded; mastery comes from releasing the past to serve wisely.',
  },
  11: {
    'zh-TW': '11號大師數（靈感啟發者）：極高直覺天線與啟迪他人的使命，須穩定神經系統以將靈感落地。',
    en: 'Master Number 11 (Illuminator): Heightened intuition and inspirational vision; ground your sensitivity into practical leadership.',
  },
  22: {
    'zh-TW': '22號大師數（宏偉建築師）：結合遠見與龐大執行力，能將宏大藍圖化為造福眾人的現實。',
    en: 'Master Number 22 (Master Builder): Combines visionary scope with immense practical power to manifest lasting institutions.',
  },
  33: {
    'zh-TW': '33號大師數（無條件導師）：高階療癒與教學能量，以真誠與溫暖提升周遭集體意識。',
    en: 'Master Number 33 (Master Teacher): Uplifting, compassionate leadership expressed through healing, teaching, and creative service.',
  },
};

const PERSONAL_YEAR_THEMES: Record<number, BilingualText> = {
  1: { 'zh-TW': '流年 1（開創播種年）：開啟新週期、果斷立項與重塑個人定位的關鍵年。', en: 'Personal Year 1 (New Beginnings): Launch bold initiatives, claim independence, and plant seeds for a 9-year cycle.' },
  2: { 'zh-TW': '流年 2（合作醞釀年）：耐心結盟、深化關係與細緻打磨細節，忌操之過急。', en: 'Personal Year 2 (Partnership & Patience): Cultivate alliances, refine plans quietly, and trust timing over force.' },
  3: { 'zh-TW': '流年 3（表達擴張年）：能見度提升、創意與社交活絡，善用溝通與作品擴大影響力。', en: 'Personal Year 3 (Expression & Visibility): Expand your voice, creativity, and network while guarding against scattered focus.' },
  4: { 'zh-TW': '流年 4（築基穩固年）：建立制度、財務紀律與專業護城河，腳踏實地收穫長遠穩定。', en: 'Personal Year 4 (Foundation & Discipline): Build durable systems, organize finances, and turn ideas into solid infrastructure.' },
  5: { 'zh-TW': '流年 5（轉折突破年）：變動、旅行、跨界與意外機遇頻現，主動擁抱升級與革新。', en: 'Personal Year 5 (Pivot & Expansion): Expect dynamic shifts, breakthroughs, and new horizons—stay agile and embrace growth.' },
  6: { 'zh-TW': '流年 6（責任收成與情感年）：聚焦家庭、長期承諾、品牌口碑與生活品質升級。', en: 'Personal Year 6 (Harmony & Responsibility): Deepen key relationships, elevate home/craft quality, and honor core commitments.' },
  7: { 'zh-TW': '流年 7（沉澱進修與覺醒年）：適合深度研究、策略復盤與身心校準，以靜制動。', en: 'Personal Year 7 (Strategy & Inner Mastery): Prioritize deep research, reflection, and recalibration over noisy external chasing.' },
  8: { 'zh-TW': '流年 8（豐盛顯化與權力年）：過去七年累積迎來成果驗收、財務放大與職權躍升。', en: 'Personal Year 8 (Harvest & Authority): Step into leadership, scale material results, and reap the compound return of prior effort.' },
  9: { 'zh-TW': '流年 9（圓滿斷捨離年）：完成舊階段、清理不再契合的人事物，為全新九年騰出空間。', en: 'Personal Year 9 (Completion & Release): Close out finished chapters gracefully and clear space for the next cycle.' },
};

const GRID_LINES: { nums: [number, number, number]; label: BilingualText }[] = [
  { nums: [1, 2, 3], label: { 'zh-TW': '1-2-3 藝術創意線（直覺與美感表達）', en: '1-2-3 Line of Planning & Creativity' } },
  { nums: [4, 5, 6], label: { 'zh-TW': '4-5-6 組織執行線（完美主義與落地力）', en: '4-5-6 Line of Willpower & Execution' } },
  { nums: [7, 8, 9], label: { 'zh-TW': '7-8-9 貴人權勢線（人脈資源與行動力）', en: '7-8-9 Line of Activity & Influence' } },
  { nums: [1, 4, 7], label: { 'zh-TW': '1-4-7 物質務實線（財富累積與現實感）', en: '1-4-7 Line of Practicality & Material Mastery' } },
  { nums: [2, 5, 8], label: { 'zh-TW': '2-5-8 情感表達線（感染力與情緒敏銳）', en: '2-5-8 Line of Emotional Balance & Expression' } },
  { nums: [3, 6, 9], label: { 'zh-TW': '3-6-9 智慧頭腦線（分析創意與高階思維）', en: '3-6-9 Line of Intellect & Vision' } },
  { nums: [1, 5, 9], label: { 'zh-TW': '1-5-9 事業決心線（企圖心與目標推進）', en: '1-5-9 Line of Determination & Drive' } },
  { nums: [3, 5, 7], label: { 'zh-TW': '3-5-7 人緣靈性線（好人緣與直覺幸運）', en: '3-5-7 Line of Spirituality & Charisma' } },
];

export function calculateNumerology(
  birthDate: string,
  englishName: string | undefined,
  targetYear: number
): NumerologyResult {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = parseInt(yStr, 10);
  const month = parseInt(mStr, 10);
  const day = parseInt(dStr, 10);

  // Standard Pythagorean vertical reduction (preserves master numbers accurately)
  const rMonth = reduceNum(month, true);
  const rDay = reduceNum(day, true);
  const rYear = reduceNum(year, true);
  const lifePath = reduceNum(rMonth + rDay + rYear, true);
  const birthdayNumber = reduceNum(day, true);
  const personalYear = reduceNum(reduceNum(month, false) + reduceNum(day, false) + reduceNum(targetYear, false), false);

  const masterNumbers: number[] = [];
  if ([11, 22, 33].includes(lifePath)) masterNumbers.push(lifePath);

  // Optional English name numbers
  let expressionNumber: number | null = null;
  let soulUrgeNumber: number | null = null;
  let personalityNumber: number | null = null;
  let maturityNumber: number | null = null;

  const cleaned = (englishName || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned.length > 0) {
    let allSum = 0;
    let vowelSum = 0;
    let consSum = 0;
    for (const ch of cleaned) {
      const val = PYTHAGOREAN_MAP[ch] || 0;
      allSum += val;
      if (VOWELS.has(ch)) vowelSum += val;
      else consSum += val;
    }
    expressionNumber = reduceNum(allSum, true);
    soulUrgeNumber = reduceNum(vowelSum, true);
    personalityNumber = reduceNum(consSum, true);
    maturityNumber = reduceNum(lifePath + expressionNumber, true);
    for (const n of [expressionNumber, soulUrgeNumber, personalityNumber]) {
      if ([11, 22, 33].includes(n) && !masterNumbers.includes(n)) masterNumbers.push(n);
    }
  }

  // Birth date 1..9 grid counts (includes innate DOB digits + Life Path)
  const gridCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const rawDigits = `${yStr}${mStr}${dStr}`.replace(/[^1-9]/g, '');
  for (const ch of rawDigits) {
    const d = parseInt(ch, 10);
    if (d >= 1 && d <= 9) gridCounts[d] += 1;
  }
  const reducedLP = reduceNum(lifePath, false);
  gridCounts[reducedLP] += 1;

  const activeLines = GRID_LINES.filter(
    (line) => gridCounts[line.nums[0]] > 0 && gridCounts[line.nums[1]] > 0 && gridCounts[line.nums[2]] > 0
  ).map((l) => l.label);

  const missingNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => gridCounts[n] === 0);

  const lifePathProfile = LIFE_PATH_PROFILES[lifePath] || LIFE_PATH_PROFILES[reducedLP];
  const personalYearTheme = PERSONAL_YEAR_THEMES[personalYear];

  return {
    lifePath,
    birthdayNumber,
    personalYear,
    expressionNumber,
    soulUrgeNumber,
    personalityNumber,
    maturityNumber,
    masterNumbers,
    gridCounts,
    activeLines,
    missingNumbers,
    missingNumberLessons: getMissingNumberLessons(missingNumbers),
    lifePathProfile,
    personalYearTheme,
    summary: {
      'zh-TW': `主命數 ${lifePath}、${targetYear} 個人流年數 ${personalYear}。${activeLines.length > 0 ? `九宮格形成 ${activeLines.length} 條天賦連線（含 ${activeLines[0]['zh-TW']}）。` : '九宮格能量分布均衡獨立。'}${missingNumbers.length > 0 ? `空缺數 ${missingNumbers.join('、')} 提示後天修煉與互補合作方向。` : '1-9 數字齊全，具備全能整合潛力。'}`,
      en: `Life Path ${lifePath} with ${targetYear} Personal Year ${personalYear}. ${activeLines.length > 0 ? `Your birth grid activates ${activeLines.length} talent line(s), led by ${activeLines[0].en}.` : 'Your birth grid carries evenly distributed independent frequencies.'} ${missingNumbers.length > 0 ? `Missing number(s) ${missingNumbers.join(', ')} highlight growth lessons and complementary partnerships.` : 'All digits 1–9 are active, reflecting broad integrative versatility.'}`,
    },
  };
}
