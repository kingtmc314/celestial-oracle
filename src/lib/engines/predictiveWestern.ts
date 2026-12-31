import { DateTime } from 'luxon';
import {
  AstrologyResult,
  BilingualText,
  CityInfo,
  HouseSystem,
  WesternPredictiveResult,
} from '../types';
import {
  angularDiff,
  computeHouses,
  computeRamcAndObliquity,
  findSolarReturnTimestamp,
  getTropicalLongitude,
  normDeg,
} from './astronomy';

const SIGNS_BI: BilingualText[] = [
  { 'zh-TW': '牡羊座 ♈', en: 'Aries ♈' },
  { 'zh-TW': '金牛座 ♉', en: 'Taurus ♉' },
  { 'zh-TW': '雙子座 ♊', en: 'Gemini ♊' },
  { 'zh-TW': '巨蟹座 ♋', en: 'Cancer ♋' },
  { 'zh-TW': '獅子座 ♌', en: 'Leo ♌' },
  { 'zh-TW': '處女座 ♍', en: 'Virgo ♍' },
  { 'zh-TW': '天秤座 ♎', en: 'Libra ♎' },
  { 'zh-TW': '天蠍座 ♏', en: 'Scorpio ♏' },
  { 'zh-TW': '射手座 ♐', en: 'Sagittarius ♐' },
  { 'zh-TW': '摩羯座 ♑', en: 'Capricorn ♑' },
  { 'zh-TW': '水瓶座 ♒', en: 'Aquarius ♒' },
  { 'zh-TW': '雙魚座 ♓', en: 'Pisces ♓' },
];

// Classical 7-planet traditional rulers for Annual Profections (Aries .. Pisces)
const TRADITIONAL_RULERS: { id: string; name: BilingualText }[] = [
  { id: 'Mars', name: { 'zh-TW': '火星 ♂', en: 'Mars ♂' } },
  { id: 'Venus', name: { 'zh-TW': '金星 ♀', en: 'Venus ♀' } },
  { id: 'Mercury', name: { 'zh-TW': '水星 ☿', en: 'Mercury ☿' } },
  { id: 'Moon', name: { 'zh-TW': '月亮 ☽', en: 'Moon ☽' } },
  { id: 'Sun', name: { 'zh-TW': '太陽 ☉', en: 'Sun ☉' } },
  { id: 'Mercury', name: { 'zh-TW': '水星 ☿', en: 'Mercury ☿' } },
  { id: 'Venus', name: { 'zh-TW': '金星 ♀', en: 'Venus ♀' } },
  { id: 'Mars', name: { 'zh-TW': '火星 ♂', en: 'Mars ♂' } },
  { id: 'Jupiter', name: { 'zh-TW': '木星 ♃', en: 'Jupiter ♃' } },
  { id: 'Saturn', name: { 'zh-TW': '土星 ♄', en: 'Saturn ♄' } },
  { id: 'Saturn', name: { 'zh-TW': '土星 ♄', en: 'Saturn ♄' } },
  { id: 'Jupiter', name: { 'zh-TW': '木星 ♃', en: 'Jupiter ♃' } },
];

const HOUSE_THEMES: Record<number, BilingualText> = {
  1: { 'zh-TW': '第 1 宮（自我重塑、個人形象、獨立啟航）', en: '1st House (Identity Reboot, Vitality, New Chapter)' },
  2: { 'zh-TW': '第 2 宮（現金流、資產定價、核心賺錢力）', en: '2nd House (Cash Flow, Assets, Personal Earning Power)' },
  3: { 'zh-TW': '第 3 宮（溝通表達、學習考試、短途移動與內容輸出）', en: '3rd House (Communication, Skills, Media & Mobility)' },
  4: { 'zh-TW': '第 4 宮（根基房產、家庭結構、內在安全感重整）', en: '4th House (Home, Real Estate, Roots & Foundation)' },
  5: { 'zh-TW': '第 5 宮（創意作品、浪漫戀愛、個人舞台與投資眼光）', en: '5th House (Creativity, Romance, Visibility & Ventures)' },
  6: { 'zh-TW': '第 6 宮（工作流程、專業打磨、作息與身心健康治理）', en: '6th House (Systems, Craftsmanship, Daily Routine & Health)' },
  7: { 'zh-TW': '第 7 宮（伴侶關係、核心合夥、大客戶簽約與公開對等合作）', en: '7th House (Marriage, Key Partnerships & High-Stakes Contracts)' },
  8: { 'zh-TW': '第 8 宮（深度資源整合、共同財務、股權融資與蛻變重生）', en: '8th House (Shared Resources, Equity, Transformation & Depth)' },
  9: { 'zh-TW': '第 9 宮（遠行海外、高階進修、出版擴張與世界觀升級）', en: '9th House (International Expansion, Higher Study & Publishing)' },
  10: { 'zh-TW': '第 10 宮（事業巔峰、公眾名譽、掌權升遷與代表作定型）', en: '10th House (Career Peak, Authority, Reputation & Mastery)' },
  11: { 'zh-TW': '第 11 宮（貴人社群、跨界人脈、長期願景與規模化收益）', en: '11th House (Networks, Patrons, Community & Scalable Gains)' },
  12: { 'zh-TW': '第 12 宮（幕後沉澱、斷捨離、靈性修復與下一輪十年佈局）', en: '12th House (Incubation, Closure, Healing & Quiet Preparation)' },
};

const FIRDARIA_PLANET_MEANINGS: Record<string, BilingualText> = {
  Sun: {
    'zh-TW': '太陽大限主「曝光掌權、名譽擴張、核心角色顯化」，適合站上主舞台建立個人權威與代表作。',
    en: 'Sun Firdaria activates visibility, leadership, authority, and centerpiece accomplishments.',
  },
  Venus: {
    'zh-TW': '金星大限主「人緣貴人、感情美滿、財富與審美變現」，適合以合作共贏與品牌質感取勝。',
    en: 'Venus Firdaria favors diplomacy, harmonious alliances, aesthetics, romance, and effortless attraction.',
  },
  Mercury: {
    'zh-TW': '水星大限主「知識商業、跨界溝通、交易簽約與技能迭代」，思維敏捷但須防專案分散過多。',
    en: 'Mercury Firdaria accelerates trade, writing, negotiations, learning, and multi-channel agility.',
  },
  Moon: {
    'zh-TW': '月亮大限主「環境變動、人脈流動、家庭與大眾市場」，直覺敏銳，宜順應週期節奏而非硬碰硬。',
    en: 'Moon Firdaria spotlights public resonance, relocation/home shifts, and intuitive emotional timing.',
  },
  Saturn: {
    'zh-TW': '土星大限主「結構鍛造、長線護城河、紀律與責任承擔」，前期考驗紮實度，熬過即成不可替代之基石。',
    en: 'Saturn Firdaria demands disciplined structure, long-term foundations, and durable mastery under pressure.',
  },
  Jupiter: {
    'zh-TW': '木星大限主「大吉擴張、遠方機遇、貴人提攜與財富增長」，為 75 年週期中極佳的放大紅利窗口。',
    en: 'Jupiter Firdaria is a premier expansion cycle of abundance, mentors, wisdom, and upward mobility.',
  },
  Mars: {
    'zh-TW': '火星大限主「開疆闢土、果斷破局、執行爆發力」，宜主動爭取主導權，但切忌衝動爭執與過度消耗體力。',
    en: 'Mars Firdaria brings decisive action, pioneering breakthroughs, and fierce drive—channel without burnout.',
  },
  NorthNode: {
    'zh-TW': '北交點限主「命運轉折與跨出舒適圈的跳躍成長」，常出現意料之外的新賽道契機。',
    en: 'North Node period brings fated acceleration and breakthroughs beyond familiar territory.',
  },
  SouthNode: {
    'zh-TW': '南交點限主「去蕪存菁、舊業清算與極簡聚焦」，放下低效包袱反而迎來輕裝高飛。',
    en: 'South Node period calls for release, pruning outdated obligations, and distillation of hard-won wisdom.',
  },
};

const CHALDEAN_ORDER: { id: string; name: BilingualText }[] = [
  { id: 'Saturn', name: { 'zh-TW': '土星 ♄', en: 'Saturn ♄' } },
  { id: 'Jupiter', name: { 'zh-TW': '木星 ♃', en: 'Jupiter ♃' } },
  { id: 'Mars', name: { 'zh-TW': '火星 ♂', en: 'Mars ♂' } },
  { id: 'Sun', name: { 'zh-TW': '太陽 ☉', en: 'Sun ☉' } },
  { id: 'Venus', name: { 'zh-TW': '金星 ♀', en: 'Venus ♀' } },
  { id: 'Mercury', name: { 'zh-TW': '水星 ☿', en: 'Mercury ☿' } },
  { id: 'Moon', name: { 'zh-TW': '月亮 ☽', en: 'Moon ☽' } },
];

const FIRDARIA_DAY: { id: string; name: BilingualText; years: number }[] = [
  { id: 'Sun', name: { 'zh-TW': '太陽 ☉', en: 'Sun ☉' }, years: 10 },
  { id: 'Venus', name: { 'zh-TW': '金星 ♀', en: 'Venus ♀' }, years: 8 },
  { id: 'Mercury', name: { 'zh-TW': '水星 ☿', en: 'Mercury ☿' }, years: 13 },
  { id: 'Moon', name: { 'zh-TW': '月亮 ☽', en: 'Moon ☽' }, years: 9 },
  { id: 'Saturn', name: { 'zh-TW': '土星 ♄', en: 'Saturn ♄' }, years: 11 },
  { id: 'Jupiter', name: { 'zh-TW': '木星 ♃', en: 'Jupiter ♃' }, years: 12 },
  { id: 'Mars', name: { 'zh-TW': '火星 ♂', en: 'Mars ♂' }, years: 7 },
  { id: 'NorthNode', name: { 'zh-TW': '北交點 ☊', en: 'North Node ☊' }, years: 3 },
  { id: 'SouthNode', name: { 'zh-TW': '南交點 ☋', en: 'South Node ☋' }, years: 2 },
];

const FIRDARIA_NIGHT: { id: string; name: BilingualText; years: number }[] = [
  { id: 'Moon', name: { 'zh-TW': '月亮 ☽', en: 'Moon ☽' }, years: 9 },
  { id: 'Saturn', name: { 'zh-TW': '土星 ♄', en: 'Saturn ♄' }, years: 11 },
  { id: 'Jupiter', name: { 'zh-TW': '木星 ♃', en: 'Jupiter ♃' }, years: 12 },
  { id: 'Mars', name: { 'zh-TW': '火星 ♂', en: 'Mars ♂' }, years: 7 },
  { id: 'Sun', name: { 'zh-TW': '太陽 ☉', en: 'Sun ☉' }, years: 10 },
  { id: 'Venus', name: { 'zh-TW': '金星 ♀', en: 'Venus ♀' }, years: 8 },
  { id: 'Mercury', name: { 'zh-TW': '水星 ☿', en: 'Mercury ☿' }, years: 13 },
  { id: 'NorthNode', name: { 'zh-TW': '北交點 ☊', en: 'North Node ☊' }, years: 3 },
  { id: 'SouthNode', name: { 'zh-TW': '南交點 ☋', en: 'South Node ☋' }, years: 2 },
];

function findHouseFromCusps(lon: number, cusps: number[]): number {
  const nLon = normDeg(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = normDeg(end - start);
    const offset = normDeg(nLon - start);
    if (offset < span) return i + 1;
  }
  return 1;
}

/**
 * Western Predictive Quartet Engine (100% local deterministic VSOP87/ELP2000):
 * 1. Exact Solar Return (Newton-Raphson < 0.0001° tolerance)
 * 2. Hellenistic Annual Profections & Lord of the Year
 * 3. Persian Firdaria (Day/Night sect major + sub-period lords)
 * 4. True Solar Arc Directions & Key Outer Planet Transits
 */
export function calculateWesternPredictive(
  astrology: AstrologyResult,
  birthUtcDate: Date,
  resolvedGregorianDate: string,
  city: CityInfo,
  houseSystem: HouseSystem,
  targetYear: number
): WesternPredictiveResult {
  const [birthYear, birthMonth, birthDay] = resolvedGregorianDate.split('-').map(Number);
  const ageInTargetYear = Math.max(0, targetYear - birthYear);

  const natalSun = astrology.planets.find((p) => p.id === 'Sun') || astrology.planets[0];
  const natalMoon = astrology.planets.find((p) => p.id === 'Moon') || astrology.planets[1];

  // 1. Exact Solar Return in targetYear
  const sr = findSolarReturnTimestamp(natalSun.longitude, targetYear, birthMonth, birthDay);
  const srRamc = computeRamcAndObliquity(sr.date, city.lng);
  const srHouses = computeHouses(srRamc.ramcDeg, srRamc.obliquityDeg, city.lat, houseSystem);
  const srAscSign = SIGNS_BI[Math.floor(srHouses.ascendant / 30) % 12];
  const srMcSign = SIGNS_BI[Math.floor(srHouses.midheaven / 30) % 12];
  const srSunHouse = findHouseFromCusps(natalSun.longitude, srHouses.cusps);
  const srMoonLon = getTropicalLongitude('Moon', sr.date);
  const srMoonSign = SIGNS_BI[Math.floor(srMoonLon / 30) % 12];
  const srLocalDisplay = DateTime.fromJSDate(sr.date, { zone: city.timezone }).toFormat('yyyy-MM-dd HH:mm:ss');

  const srTheme = HOUSE_THEMES[srSunHouse] || HOUSE_THEMES[1];

  // 2. Hellenistic Annual Profections (Whole-Sign Year Lord)
  const natalAscSignIdx = Math.floor(astrology.ascendant.longitude / 30) % 12;
  const profectedHouse = (ageInTargetYear % 12) + 1;
  const profectedSignIdx = (natalAscSignIdx + profectedHouse - 1) % 12;
  const profectedSign = SIGNS_BI[profectedSignIdx];
  const rulerMeta = TRADITIONAL_RULERS[profectedSignIdx];
  const natalRulerPlanet = astrology.planets.find((p) => p.id === rulerMeta.id);
  const timeLordNatalHouse = natalRulerPlanet ? natalRulerPlanet.house : profectedHouse;
  const houseTheme = HOUSE_THEMES[profectedHouse];

  const profectionVerdict: BilingualText = {
    'zh-TW': `${targetYear} 年實歲 ${ageInTargetYear} 歲，小限推進至【${houseTheme['zh-TW']}】（落${profectedSign['zh-TW']}），年度主星為 ${rulerMeta.name['zh-TW']}（本命落第 ${timeLordNatalHouse} 宮）。凡與第 ${profectedHouse} 宮及第 ${timeLordNatalHouse} 宮相連之議題，將成為今年成敗核心主戰場。`,
    en: `At age ${ageInTargetYear} in ${targetYear}, your Annual Profection activates the ${houseTheme.en} (${profectedSign.en}), appointing ${rulerMeta.name.en} (natally in House ${timeLordNatalHouse}) as Lord of the Year. Events linking Houses ${profectedHouse} and ${timeLordNatalHouse} dominate this birthday-to-birthday cycle.`,
  };

  // 3. Persian Firdaria (75-year cycle)
  const sect: 'day' | 'night' = natalSun.house >= 7 && natalSun.house <= 12 ? 'day' : 'night';
  const seq = sect === 'day' ? FIRDARIA_DAY : FIRDARIA_NIGHT;
  const cycleAge = ageInTargetYear % 75;
  const cycleBaseYear = targetYear - cycleAge;
  let accum = 0;
  let major = seq[0];
  let majorStartAge = 0;
  for (const item of seq) {
    if (cycleAge < accum + item.years) {
      major = item;
      majorStartAge = accum;
      break;
    }
    accum += item.years;
  }
  const majorStartYear = cycleBaseYear + majorStartAge;
  const majorEndYear = majorStartYear + major.years;

  let subLord: BilingualText = major.name;
  let subRange = `${majorStartYear}–${majorEndYear}`;
  if (major.id !== 'NorthNode' && major.id !== 'SouthNode') {
    const startIdx = CHALDEAN_ORDER.findIndex((c) => c.id === major.id);
    const subSpan = major.years / 7;
    const elapsedInMajor = Math.max(0, cycleAge - majorStartAge + 0.5);
    const subStep = Math.min(6, Math.floor(elapsedInMajor / subSpan));
    const subObj = CHALDEAN_ORDER[(startIdx + subStep) % 7];
    subLord = subObj.name;
    const subStartYr = Math.round(majorStartYear + subStep * subSpan);
    const subEndYr = Math.round(majorStartYear + (subStep + 1) * subSpan);
    subRange = `${subStartYr}–${Math.max(subStartYr + 1, subEndYr)}`;
  }

  // 4. Solar Arc Directions & Key Mid-Year Outer Transits
  const progressedDate = new Date(birthUtcDate.getTime() + ageInTargetYear * 86400 * 1000);
  const progressedSunLon = getTropicalLongitude('Sun', progressedDate);
  const solarArcDeg = Number(normDeg(progressedSunLon - natalSun.longitude).toFixed(2));
  const directedSunSign = SIGNS_BI[Math.floor(normDeg(natalSun.longitude + solarArcDeg) / 30) % 12];

  const transitSampleDate = new Date(Date.UTC(targetYear, 5, 15, 12, 0, 0));
  const outerList: { id: string; name: BilingualText }[] = [
    { id: 'Jupiter', name: { 'zh-TW': '行運木星 ♃', en: 'Transit Jupiter ♃' } },
    { id: 'Saturn', name: { 'zh-TW': '行運土星 ♄', en: 'Transit Saturn ♄' } },
    { id: 'Uranus', name: { 'zh-TW': '行運天王星 ♅', en: 'Transit Uranus ♅' } },
    { id: 'Neptune', name: { 'zh-TW': '行運海王星 ♆', en: 'Transit Neptune ♆' } },
    { id: 'Pluto', name: { 'zh-TW': '行運冥王星 ♇', en: 'Transit Pluto ♇' } },
  ];
  const natalTargets: { name: BilingualText; lon: number }[] = [
    { name: { 'zh-TW': '本命太陽', en: 'Natal Sun' }, lon: natalSun.longitude },
    { name: { 'zh-TW': '本命月亮', en: 'Natal Moon' }, lon: natalMoon.longitude },
    { name: { 'zh-TW': '本命上升', en: 'Natal ASC' }, lon: astrology.ascendant.longitude },
    { name: { 'zh-TW': '本命中天', en: 'Natal MC' }, lon: astrology.midheaven.longitude },
  ];
  const aspectDefs: { angle: number; name: BilingualText; tone: 'harmonious' | 'challenge' | 'intense' }[] = [
    { angle: 0, name: { 'zh-TW': '合相 0°', en: 'Conjunct 0°' }, tone: 'intense' },
    { angle: 60, name: { 'zh-TW': '六分相 60°', en: 'Sextile 60°' }, tone: 'harmonious' },
    { angle: 90, name: { 'zh-TW': '四分相 90°', en: 'Square 90°' }, tone: 'challenge' },
    { angle: 120, name: { 'zh-TW': '三分相 120°', en: 'Trine 120°' }, tone: 'harmonious' },
    { angle: 180, name: { 'zh-TW': '對分相 180°', en: 'Opposite 180°' }, tone: 'challenge' },
  ];

  const activeTransits: WesternPredictiveResult['solarArcAndTransits']['activeTransits'] = [];
  for (const op of outerList) {
    const tLon = getTropicalLongitude(op.id, transitSampleDate);
    for (const nt of natalTargets) {
      const diff = angularDiff(tLon, nt.lon);
      for (const asp of aspectDefs) {
        const orb = Math.abs(diff - asp.angle);
        if (orb <= 4.5) {
          const interpZh =
            op.id === 'Jupiter'
              ? asp.tone === 'challenge'
                ? '木星張力放大機會同時放大盲目擴張風險，宜抓大放小、審核條款。'
                : '木星流年加持帶來貴人提攜、資源放大與高勝率擴張窗。'
              : op.id === 'Saturn'
              ? asp.tone === 'harmonious'
                ? '土星吉相助力制度落地、長期承諾定型與專業權威認證。'
                : '土星考驗逼出結構短板，宜砍掉冗餘、以紀律換取長線護城河。'
              : '三王星深層行運啟動跨年級蛻變，舊模式自然退場，宜順勢升級定位。';
          const interpEn =
            op.id === 'Jupiter'
              ? asp.tone === 'challenge'
                ? 'Jupiter tension magnifies opportunities alongside overextension risk—scale selectively.'
                : 'Jupiter transit unlocks patronage, growth momentum, and high-probability expansion.'
              : op.id === 'Saturn'
              ? asp.tone === 'harmonious'
                ? 'Supportive Saturn stabilizes commitments, systems, and earned authority.'
                : 'Saturnian pressure stress-tests weak structures—prune overhead and fortify fundamentals.'
              : 'Outer-planet transit catalyzes multi-year reinvention; upgrade rather than cling to old scripts.';

          activeTransits.push({
            transitPlanet: op.name,
            aspect: asp.name,
            natalPoint: nt.name,
            orbDeg: Number(orb.toFixed(2)),
            tone: asp.tone,
            interpretation: { 'zh-TW': interpZh, en: interpEn },
          });
        }
      }
    }
  }
  activeTransits.sort((a, b) => a.orbDeg - b.orbDeg);

  // Ensure at least 2 informative transits even if outer orbs are wide in mid-year
  if (activeTransits.length === 0) {
    const jupLon = getTropicalLongitude('Jupiter', transitSampleDate);
    const satLon = getTropicalLongitude('Saturn', transitSampleDate);
    const jupSign = SIGNS_BI[Math.floor(jupLon / 30) % 12];
    const satSign = SIGNS_BI[Math.floor(satLon / 30) % 12];
    activeTransits.push(
      {
        transitPlanet: { 'zh-TW': '行運木星 ♃', en: 'Transit Jupiter ♃' },
        aspect: { 'zh-TW': `過境 ${jupSign['zh-TW']}`, en: `Transiting ${jupSign.en}` },
        natalPoint: { 'zh-TW': '全盤背景氣場', en: 'Whole Chart Climate' },
        orbDeg: 0,
        tone: 'harmonious',
        interpretation: {
          'zh-TW': `木星穩定運行於${jupSign['zh-TW']}，提供全年溫和擴張與資源積累背景，無劇烈衝擊相位。`,
          en: `Jupiter glides steadily through ${jupSign.en}, offering smooth background expansion without turbulent hits.`,
        },
      },
      {
        transitPlanet: { 'zh-TW': '行運土星 ♄', en: 'Transit Saturn ♄' },
        aspect: { 'zh-TW': `過境 ${satSign['zh-TW']}`, en: `Transiting ${satSign.en}` },
        natalPoint: { 'zh-TW': '長期結構宮位', en: 'Structural Baseline' },
        orbDeg: 0,
        tone: 'intense',
        interpretation: {
          'zh-TW': `土星坐鎮${satSign['zh-TW']}，提示今年宜穩扎穩打累積可驗證成果，遠離短期投機。`,
          en: `Saturn anchors ${satSign.en}, rewarding verifiable craft and steady compounding over speculation.`,
        },
      }
    );
  }

  return {
    targetYear,
    solarReturn: {
      exactTimestampUtc: sr.date.toISOString(),
      exactLocalDisplay: srLocalDisplay,
      longitudeErrorDeg: Number(sr.errorDeg.toFixed(6)),
      ascendantSign: srAscSign,
      midheavenSign: srMcSign,
      sunHouse: srSunHouse,
      moonSign: srMoonSign,
      annualTheme: {
        'zh-TW': `太陽返照精確發生於 ${srLocalDisplay}（黃經誤差 ${sr.errorDeg.toFixed(5)}°），返照上升落${srAscSign['zh-TW']}、太陽落返照第 ${srSunHouse} 宮，全年焦點緊扣【${srTheme['zh-TW']}】。`,
        en: `Solar Return locks precisely at ${srLocalDisplay} (error ${sr.errorDeg.toFixed(5)}°) with ${srAscSign.en} rising and SR Sun in House ${srSunHouse}, spotlighting ${srTheme.en}.`,
      },
    },
    profection: {
      ageInTargetYear,
      profectedHouse,
      profectedSign,
      timeLord: rulerMeta.name,
      timeLordNatalHouse,
      houseTheme,
      verdict: profectionVerdict,
    },
    firdaria: {
      sect,
      sectLabel: sect === 'day' ? { 'zh-TW': '晝生盤（日主領銜）', en: 'Diurnal Chart (Sun-Led)' } : { 'zh-TW': '夜生盤（月主領銜）', en: 'Nocturnal Chart (Moon-Led)' },
      majorLord: major.name,
      majorRange: `${majorStartYear}–${majorEndYear}`,
      subLord,
      subRange,
      meaning: FIRDARIA_PLANET_MEANINGS[major.id] || FIRDARIA_PLANET_MEANINGS.Jupiter,
    },
    solarArcAndTransits: {
      solarArcDeg,
      directedSunSign,
      activeTransits: activeTransits.slice(0, 5),
    },
    summary: {
      'zh-TW': `西洋深度推運四重奏交叉定位：${targetYear} 年小限落第 ${profectedHouse} 宮（流年主星 ${rulerMeta.name['zh-TW']}）、波斯法達行【${major.name['zh-TW']}大限 × ${subLord['zh-TW']}小限】，太陽返照太陽落第 ${srSunHouse} 宮、太陽弧推進 ${solarArcDeg}° 至${directedSunSign['zh-TW']}。四層時間軸共同框出今年攻守主舞台。`,
      en: `Western Predictive Quartet converges on House ${profectedHouse} Profection (Lord: ${rulerMeta.name.en}), ${major.name.en}/${subLord.en} Firdaria, Solar Return House ${srSunHouse}, and ${solarArcDeg}° Solar Arc (${directedSunSign.en}).`,
    },
  };
}

/** Firdaria major-period lord for any age (75-year cycle repeats). Used by the life timeline. */
export function firdariaMajorAt(
  sect: 'day' | 'night',
  age: number
): { id: string; name: BilingualText } {
  const seq = sect === 'day' ? FIRDARIA_DAY : FIRDARIA_NIGHT;
  const a = ((age % 75) + 75) % 75;
  let acc = 0;
  for (const it of seq) {
    if (a < acc + it.years) return { id: it.id, name: it.name };
    acc += it.years;
  }
  return { id: seq[0].id, name: seq[0].name };
}
