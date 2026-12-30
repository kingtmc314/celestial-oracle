import { Solar } from 'lunar-typescript';
import { BilingualText, QiMenPalace, QiMenResult } from '../types';

// Standard Hourly Rotating Qi Men Dun Jia (時家轉盤奇門遁甲)
// San Qi Liu Yi order: 戊 己 庚 辛 壬 癸 丁 丙 乙
const SAN_QI_LIU_YI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];

// Clockwise Luo Shu outer ring (excluding center 5 ->寄坤2): 1坎 -> 8艮 -> 3震 -> 4巽 -> 9離 -> 2坤 -> 7兌 -> 6乾
const RING_ORDER = [1, 8, 3, 4, 9, 2, 7, 6];

const PALACE_META: Record<number, { dir: BilingualText; trigram: BilingualText }> = {
  1: { dir: { 'zh-TW': '正北', en: 'North' }, trigram: { 'zh-TW': '坎一宮', en: 'Kan (1)' } },
  2: { dir: { 'zh-TW': '西南', en: 'Southwest' }, trigram: { 'zh-TW': '坤二宮', en: 'Kun (2)' } },
  3: { dir: { 'zh-TW': '正東', en: 'East' }, trigram: { 'zh-TW': '震三宮', en: 'Zhen (3)' } },
  4: { dir: { 'zh-TW': '東南', en: 'Southeast' }, trigram: { 'zh-TW': '巽四宮', en: 'Xun (4)' } },
  5: { dir: { 'zh-TW': '中宮', en: 'Center' }, trigram: { 'zh-TW': '中五宮', en: 'Center (5)' } },
  6: { dir: { 'zh-TW': '西北', en: 'Northwest' }, trigram: { 'zh-TW': '乾六宮', en: 'Qian (6)' } },
  7: { dir: { 'zh-TW': '正西', en: 'West' }, trigram: { 'zh-TW': '兌七宮', en: 'Dui (7)' } },
  8: { dir: { 'zh-TW': '東北', en: 'Northeast' }, trigram: { 'zh-TW': '艮八宮', en: 'Gen (8)' } },
  9: { dir: { 'zh-TW': '正南', en: 'South' }, trigram: { 'zh-TW': '離九宮', en: 'Li (9)' } },
};

const STARS_RING: BilingualText[] = [
  { 'zh-TW': '天蓬星', en: 'Tian Peng (Canopy)' },
  { 'zh-TW': '天任星', en: 'Tian Ren (Ambassador)' },
  { 'zh-TW': '天沖星', en: 'Tian Chong (Destructor)' },
  { 'zh-TW': '天輔星', en: 'Tian Fu (Assistant)' },
  { 'zh-TW': '天英星', en: 'Tian Ying (Hero)' },
  { 'zh-TW': '天芮星', en: 'Tian Rui (Grain)' },
  { 'zh-TW': '天柱星', en: 'Tian Zhu (Pillar)' },
  { 'zh-TW': '天心星', en: 'Tian Xin (Heart)' },
];

const DOORS_RING: { label: BilingualText; quality: 'auspicious' | 'neutral' | 'caution' }[] = [
  { label: { 'zh-TW': '休門（貴人休養）', en: 'Rest Door (Nobles)' }, quality: 'auspicious' },
  { label: { 'zh-TW': '生門（財富生機）', en: 'Life Door (Wealth)' }, quality: 'auspicious' },
  { label: { 'zh-TW': '傷門（競爭行動）', en: 'Harm Door (Drive)' }, quality: 'caution' },
  { label: { 'zh-TW': '杜門（保密技術）', en: 'Delusion Door (Stealth)' }, quality: 'neutral' },
  { label: { 'zh-TW': '景門（文書名聲）', en: 'Scenery Door (Fame)' }, quality: 'neutral' },
  { label: { 'zh-TW': '死門（阻滯止靜）', en: 'Death Door (Stillness)' }, quality: 'caution' },
  { label: { 'zh-TW': '驚門（口舌變動）', en: 'Fear Door (Alert)' }, quality: 'caution' },
  { label: { 'zh-TW': '開門（事業開拓）', en: 'Open Door (Career)' }, quality: 'auspicious' },
];

const DEITIES_RING: BilingualText[] = [
  { 'zh-TW': '值符（百神之首）', en: 'Chief (Zhi Fu)' },
  { 'zh-TW': '騰蛇（靈感變數）', en: 'Serpent (Teng She)' },
  { 'zh-TW': '太陰（暗助策劃）', en: 'Moon (Tai Yin)' },
  { 'zh-TW': '六合（合作人緣）', en: 'Harmony (Liu He)' },
  { 'zh-TW': '白虎（威權壓力）', en: 'Tiger (Bai Hu)' },
  { 'zh-TW': '玄武（玄妙防盜）', en: 'Tortoise (Xuan Wu)' },
  { 'zh-TW': '九地（穩健積累）', en: 'Nine Earth (Jiu Di)' },
  { 'zh-TW': '九天（宏圖高飛）', en: 'Nine Heaven (Jiu Tian)' },
];

// Exact 24 Solar Terms Qi Men Ju table [Upper Yuan, Middle Yuan, Lower Yuan, isYang]
const JIEQI_JU: Record<string, [number, number, number, boolean]> = {
  冬至: [1, 7, 4, true], 小寒: [2, 8, 5, true], 大寒: [3, 9, 6, true],
  立春: [8, 5, 2, true], 雨水: [9, 6, 3, true], 惊蛰: [1, 7, 4, true],
  春分: [3, 9, 6, true], 清明: [4, 1, 7, true], 谷雨: [5, 2, 8, true],
  立夏: [4, 1, 7, true], 小满: [5, 2, 8, true], 芒种: [6, 3, 9, true],
  夏至: [9, 3, 6, false], 小暑: [8, 2, 5, false], 大暑: [7, 1, 4, false],
  立秋: [2, 5, 8, false], 处暑: [1, 4, 7, false], 白露: [9, 3, 6, false],
  秋分: [7, 1, 4, false], 寒露: [6, 9, 3, false], 霜降: [5, 8, 2, false],
  立冬: [6, 9, 3, false], 小雪: [5, 8, 2, false], 大雪: [4, 7, 1, false],
};

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

function getXunLeadStem(stem: string, branch: string): string {
  const sIdx = STEMS.indexOf(stem);
  const bIdx = BRANCHES.indexOf(branch);
  const diff = ((bIdx - sIdx) % 12 + 12) % 12;
  // 0:甲子戊, 10:甲戌己, 8:甲申庚, 6:甲午辛, 4:甲辰壬, 2:甲寅癸
  const map: Record<number, string> = { 0: '戊', 10: '己', 8: '庚', 6: '辛', 4: '壬', 2: '癸' };
  return map[diff] || '戊';
}

export function calculateQiMen(trueSolarDate: Date): QiMenResult {
  const solar = Solar.fromYmdHms(
    trueSolarDate.getUTCFullYear(),
    trueSolarDate.getUTCMonth() + 1,
    trueSolarDate.getUTCDate(),
    trueSolarDate.getUTCHours(),
    trueSolarDate.getUTCMinutes(),
    trueSolarDate.getUTCSeconds()
  );
  const lunar = solar.getLunar();
  const prevJQ = lunar.getPrevJieQi(true);
  const jqNameRaw = prevJQ.getName();
  const jqConfig = JIEQI_JU[jqNameRaw] || [1, 7, 4, true];

  // Determine Yuan (上中下元) from 60-JiaZi day cycle index % 15
  const dayStemIdx = STEMS.indexOf(lunar.getDayGanExact());
  const dayBranchIdx = BRANCHES.indexOf(lunar.getDayZhiExact());
  let jiaZiIdx = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === dayStemIdx && i % 12 === dayBranchIdx) {
      jiaZiIdx = i;
      break;
    }
  }
  const yuanIdx = Math.floor((jiaZiIdx % 15) / 5); // 0=Upper, 1=Middle, 2=Lower
  const juOptions: [number, number, number] = [jqConfig[0], jqConfig[1], jqConfig[2]];
  const juNumber: number = juOptions[yuanIdx] ?? jqConfig[0];
  const isYang: boolean = jqConfig[3];

  // 1. Lay Earth Plate stems (地盤三奇六儀)
  const earthPlate: Record<number, string> = {};
  for (let i = 0; i < 9; i++) {
    const palace = isYang
      ? ((juNumber - 1 + i) % 9) + 1
      : (((juNumber - 1 - i) % 9) + 9) % 9 + 1;
    earthPlate[palace] = SAN_QI_LIU_YI[i];
  }

  // 2. Find Hour Xun lead stem -> Duty Star (值符) & Duty Door (值使)
  const hourStem = lunar.getTimeGan();
  const hourBranch = lunar.getTimeZhi();
  const xunLead = getXunLeadStem(hourStem, hourBranch);
  const leadPalaceRaw = Number(Object.keys(earthPlate).find((k) => earthPlate[Number(k)] === xunLead) || 1);
  const leadPalaceRing = leadPalaceRaw === 5 ? 2 : leadPalaceRaw;
  const leadRingIdx = RING_ORDER.indexOf(leadPalaceRing);

  const dutyStar = STARS_RING[leadRingIdx];
  const dutyDoor = DOORS_RING[leadRingIdx].label;

  // 3. Rotate Heaven Plate (天盤), Stars (九星), and Deities (八神) so Duty Star lands on Hour Stem palace
  const targetStem = hourStem === '甲' ? xunLead : hourStem;
  const targetPalaceRaw = Number(Object.keys(earthPlate).find((k) => earthPlate[Number(k)] === targetStem) || 1);
  const targetPalaceRing = targetPalaceRaw === 5 ? 2 : targetPalaceRaw;
  const targetRingIdx = RING_ORDER.indexOf(targetPalaceRing);
  const starShift = ((targetRingIdx - leadRingIdx) % 8 + 8) % 8;

  // 4. Rotate Doors (八門) by steps elapsed from Xun head along Luo Shu 1..9
  const stepsFromXun = STEMS.indexOf(hourStem);
  const doorTargetPalaceRaw = isYang
    ? ((leadPalaceRaw - 1 + stepsFromXun) % 9) + 1
    : (((leadPalaceRaw - 1 - stepsFromXun) % 9) + 9) % 9 + 1;
  const doorTargetRing = doorTargetPalaceRaw === 5 ? 2 : doorTargetPalaceRaw;
  const doorTargetRingIdx = RING_ORDER.indexOf(doorTargetRing);
  const doorShift = ((doorTargetRingIdx - leadRingIdx) % 8 + 8) % 8;

  const palaces: QiMenPalace[] = [];
  for (let p = 1; p <= 9; p++) {
    if (p === 5) {
      palaces.push({
        palaceNum: 5,
        direction: PALACE_META[5].dir,
        trigram: PALACE_META[5].trigram,
        heavenStem: earthPlate[5],
        earthStem: earthPlate[5],
        star: { 'zh-TW': '天禽星（寄坤二）', en: 'Tian Qin (Center)' },
        door: { 'zh-TW': '中宮樞紐', en: 'Central Pivot' },
        deity: { 'zh-TW': '太極中樞', en: 'Central Axis' },
        auspiciousness: 'neutral',
      });
      continue;
    }
    const rIdx = RING_ORDER.indexOf(p);
    const origStarIdx = ((rIdx - starShift) % 8 + 8) % 8;
    const origDoorIdx = ((rIdx - doorShift) % 8 + 8) % 8;
    const deityIdx = isYang
      ? ((rIdx - targetRingIdx) % 8 + 8) % 8
      : ((targetRingIdx - rIdx) % 8 + 8) % 8;

    const origPalaceForHeaven = RING_ORDER[origStarIdx];
    const doorObj = DOORS_RING[origDoorIdx];

    palaces.push({
      palaceNum: p,
      direction: PALACE_META[p].dir,
      trigram: PALACE_META[p].trigram,
      heavenStem: earthPlate[origPalaceForHeaven],
      earthStem: earthPlate[p],
      star: STARS_RING[origStarIdx],
      door: doorObj.label,
      deity: DEITIES_RING[deityIdx],
      auspiciousness: doorObj.quality,
    });
  }

  const bestPalace =
    palaces.find((p) => p.door['zh-TW'].startsWith('生門')) ||
    palaces.find((p) => p.door['zh-TW'].startsWith('開門')) ||
    palaces[0];
  const cautionPalace =
    palaces.find((p) => p.door['zh-TW'].startsWith('死門')) ||
    palaces.find((p) => p.door['zh-TW'].startsWith('驚門')) ||
    palaces[5];

  const findByDoor = (prefix: string) => palaces.find((p) => p.door['zh-TW'].startsWith(prefix)) || palaces[0];
  const findByDeity = (prefix: string) => palaces.find((p) => p.deity['zh-TW'].startsWith(prefix)) || palaces[0];
  const openP = findByDoor('開門');
  const lifeP = findByDoor('生門');
  const restP = findByDoor('休門');
  const harmonyP = findByDeity('六合');

  const domainVectors: QiMenResult['domainVectors'] = [
    {
      domain: { 'zh-TW': '事業開拓・面試升遷（開門用神）', en: 'Career & Expansion (Open Door)' },
      direction: openP.direction,
      reading: {
        'zh-TW': `落${openP.trigram['zh-TW']}（${openP.direction['zh-TW']}），配${openP.star['zh-TW']}與${openP.deity['zh-TW'].split('（')[0]}，利於主動提案、求職與開拓事業舞台。`,
        en: `In ${openP.direction.en} (${openP.star.en} + ${openP.deity.en.split('(')[0].trim()}): favorable vector for launches, pitches, and career moves.`,
      },
    },
    {
      domain: { 'zh-TW': '財富商機・投資獲利（生門用神）', en: 'Wealth & Profit (Life Door)' },
      direction: lifeP.direction,
      reading: {
        'zh-TW': `落${lifeP.trigram['zh-TW']}（${lifeP.direction['zh-TW']}），天盤「${lifeP.heavenStem}」臨地盤「${lifeP.earthStem}」，為本次奇門局之核心生財旺方。`,
        en: `In ${lifeP.direction.en} (Heaven ${lifeP.heavenStem} / Earth ${lifeP.earthStem}): prime commercial and profit-generating direction.`,
      },
    },
    {
      domain: { 'zh-TW': '貴人調養・和緩佈局（休門用神）', en: 'Mentors & Recovery (Rest Door)' },
      direction: restP.direction,
      reading: {
        'zh-TW': `落${restP.trigram['zh-TW']}（${restP.direction['zh-TW']}），適合洽談合作、尋求長輩貴人支持與身心休整。`,
        en: `In ${restP.direction.en}: optimal direction for diplomatic alignment, mentors, and restorative planning.`,
      },
    },
    {
      domain: { 'zh-TW': '感情合夥・仲介簽約（六合用神）', en: 'Love & Deals (Six Harmony)' },
      direction: harmonyP.direction,
      reading: {
        'zh-TW': `六合神落${harmonyP.trigram['zh-TW']}（${harmonyP.direction['zh-TW']}・${harmonyP.door['zh-TW'].split('（')[0]}），有助促成雙向共識與情感人脈連結。`,
        en: `Liu He sits in ${harmonyP.direction.en} (${harmonyP.door.en.split('(')[0].trim()}), supporting mutual agreements and relationship warmth.`,
      },
    },
  ];

  return {
    dunType: isYang ? 'Yang' : 'Yin',
    juNumber,
    solarTerm: { 'zh-TW': jqNameRaw, en: jqNameRaw },
    dutyStar,
    dutyDoor,
    bestDirection: {
      'zh-TW': `${bestPalace.direction['zh-TW']}（${bestPalace.trigram['zh-TW']}・${bestPalace.door['zh-TW']}）`,
      en: `${bestPalace.direction.en} (${bestPalace.door.en})`,
    },
    cautionDirection: {
      'zh-TW': `${cautionPalace.direction['zh-TW']}（${cautionPalace.trigram['zh-TW']}・${cautionPalace.door['zh-TW']}）`,
      en: `${cautionPalace.direction.en} (${cautionPalace.door.en})`,
    },
    palaces,
    domainVectors,
    summary: {
      'zh-TW': `奇門遁甲起局為「${isYang ? '陽遁' : '陰遁'}${juNumber}局」，值符「${dutyStar['zh-TW']}」、值使「${dutyDoor['zh-TW']}」。最吉行動方位在「${bestPalace.direction['zh-TW']}（${bestPalace.door['zh-TW']}＋${bestPalace.deity['zh-TW']}）」，宜避開「${cautionPalace.direction['zh-TW']}」衝動決策。`,
      en: `Qi Men Dun Jia ${isYang ? 'Yang' : 'Yin'} Dun Ju ${juNumber}: Duty Star ${dutyStar.en}, Duty Door ${dutyDoor.en}. Prime strategic direction is ${bestPalace.direction.en} (${bestPalace.door.en} + ${bestPalace.deity.en}); avoid impulsive moves toward ${cautionPalace.direction.en}.`,
    },
  };
}
