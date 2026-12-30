import { Solar } from 'lunar-typescript';
import {
  BaZiResult,
  BilingualText,
  BoneWeightResult,
  DaLiuRenResult,
  FengShuiResult,
  Gender,
  PalmistryFaceInput,
  PalmistryFaceResult,
  TiebanResult,
} from '../types';

const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCH_EL: Record<string, string> = {
  寅: 'Wood', 卯: 'Wood', 巳: 'Fire', 午: 'Fire',
  辰: 'Earth', 戌: 'Earth', 丑: 'Earth', 未: 'Earth',
  申: 'Metal', 酉: 'Metal', 亥: 'Water', 子: 'Water',
};
const STEM_EL: Record<string, string> = {
  甲: 'Wood', 乙: 'Wood', 丙: 'Fire', 丁: 'Fire', 戊: 'Earth',
  己: 'Earth', 庚: 'Metal', 辛: 'Metal', 壬: 'Water', 癸: 'Water',
};

// =========================================================================
// 6. 大六壬神課 (Da Liu Ren — Month General, Heaven/Earth Plate, 4 Lessons, 3 Transmissions, 12 Deities)
// =========================================================================
const MONTH_GENERALS: { branch: string; name: BilingualText }[] = [
  { branch: '戌', name: { 'zh-TW': '戌・河魁（春分後月將）', en: 'Xu · He Kui (0°–30°)' } },
  { branch: '酉', name: { 'zh-TW': '酉・從魁（穀雨後月將）', en: 'You · Cong Kui (30°–60°)' } },
  { branch: '申', name: { 'zh-TW': '申・傳送（小滿後月將）', en: 'Shen · Chuan Song (60°–90°)' } },
  { branch: '未', name: { 'zh-TW': '未・小吉（夏至後月將）', en: 'Wei · Xiao Ji (90°–120°)' } },
  { branch: '午', name: { 'zh-TW': '午・勝光（大暑後月將）', en: 'Wu · Sheng Guang (120°–150°)' } },
  { branch: '巳', name: { 'zh-TW': '巳・太乙（處暑後月將）', en: 'Si · Tai Yi (150°–180°)' } },
  { branch: '辰', name: { 'zh-TW': '辰・天罡（秋分後月將）', en: 'Chen · Tian Gang (180°–210°)' } },
  { branch: '卯', name: { 'zh-TW': '卯・太沖（霜降後月將）', en: 'Mao · Tai Chong (210°–240°)' } },
  { branch: '寅', name: { 'zh-TW': '寅・功曹（小雪後月將）', en: 'Yin · Gong Cao (240°–270°)' } },
  { branch: '丑', name: { 'zh-TW': '丑・大吉（冬至後月將）', en: 'Chou · Da Ji (270°–300°)' } },
  { branch: '子', name: { 'zh-TW': '子・神后（大寒後月將）', en: 'Zi · Shen Hou (300°–330°)' } },
  { branch: '亥', name: { 'zh-TW': '亥・登明（雨水後月將）', en: 'Hai · Deng Ming (330°–360°)' } },
];

const STEM_JI_GONG: Record<string, string> = {
  甲: '寅', 乙: '辰', 丙: '巳', 戊: '巳', 丁: '未', 己: '未',
  庚: '申', 辛: '戌', 壬: '亥', 癸: '丑',
};

const TWELVE_DEITIES: { name: BilingualText; tone: string }[] = [
  { name: { 'zh-TW': '貴人（天乙吉神）', en: 'Nobleman (Gui Ren)' }, tone: '大吉・貴人扶持與高層助力' },
  { name: { 'zh-TW': '騰蛇（驚疑虛像）', en: 'Serpent (Teng She)' }, tone: '留意夢境直覺與莫名焦慮' },
  { name: { 'zh-TW': '朱雀（文書口舌）', en: 'Vermilion Bird (Zhu Que)' }, tone: '利文書宣傳、須防口舌爭執' },
  { name: { 'zh-TW': '六合（和合交易）', en: 'Six Harmony (Liu He)' }, tone: '利合作結盟、談判成交與姻緣' },
  { name: { 'zh-TW': '勾陳（遲滯田土）', en: 'Hook Array (Gou Chen)' }, tone: '進度偏緩，適合地產與深耕守成' },
  { name: { 'zh-TW': '青龍（財祿喜慶）', en: 'Azure Dragon (Qing Long)' }, tone: '大吉・財富進帳、晉升與良緣' },
  { name: { 'zh-TW': '天空（虛空創意）', en: 'Void Sky (Tian Kong)' }, tone: '宜創意發想，慎防空頭支票' },
  { name: { 'zh-TW': '白虎（威猛壓力）', en: 'White Tiger (Bai Hu)' }, tone: '強大行動與壓力，留意交通與急躁' },
  { name: { 'zh-TW': '太常（衣食慶典）', en: 'Tai Chang (Feast)' }, tone: '吉・穩定福祿、獎賞與品牌口碑' },
  { name: { 'zh-TW': '玄武（暗流隱匿）', en: 'Dark Tortoise (Xuan Wu)' }, tone: '留意隱藏細節、防資訊失真與暗耗' },
  { name: { 'zh-TW': '太陰（陰助策劃）', en: 'Tai Yin (Moon)' }, tone: '吉・幕後貴人、女性助力與精緻規劃' },
  { name: { 'zh-TW': '天后（慈愛守護）', en: 'Empress (Tian Hou)' }, tone: '吉・溫柔庇蔭、家庭和諧與暗中相助' },
];

const NOBLE_DAY: Record<string, string> = {
  甲: '未', 戊: '未', 庚: '未', 乙: '申', 己: '申',
  丙: '酉', 丁: '亥', 壬: '卯', 癸: '卯', 辛: '寅',
};
const NOBLE_NIGHT: Record<string, string> = {
  甲: '丑', 戊: '丑', 庚: '丑', 乙: '子', 己: '子',
  丙: '亥', 丁: '酉', 壬: '巳', 癸: '巳', 辛: '午',
};

const CTRL_MAP: Record<string, string> = {
  Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood',
};
const GEN_MAP: Record<string, string> = {
  Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood',
};

function sixRelation(dayEl: string, targetEl: string): BilingualText {
  if (dayEl === targetEl) return { 'zh-TW': '兄弟（同儕競爭／助力）', en: 'Peers / Siblings' };
  if (GEN_MAP[targetEl] === dayEl) return { 'zh-TW': '父母（文書・保護・長輩）', en: 'Resource / Protection' };
  if (GEN_MAP[dayEl] === targetEl) return { 'zh-TW': '子孫（解憂・創意・財源）', en: 'Offspring / Solution' };
  if (CTRL_MAP[dayEl] === targetEl) return { 'zh-TW': '妻財（財富・資源・收益）', en: 'Wealth / Resources' };
  return { 'zh-TW': '官鬼（職權・名望・考驗）', en: 'Authority / Test' };
}

export function calculateDaLiuRen(
  trueSolarDate: Date,
  solarLongitudeDeg: number,
  bazi: BaZiResult
): DaLiuRenResult {
  // 1. Month General from exact solar longitude (each 30° from Vernal Equinox 0°)
  const mgIdx = Math.floor(((solarLongitudeDeg % 360) + 360) % 360 / 30) % 12;
  const mg = MONTH_GENERALS[mgIdx];

  const hourBranch = bazi.pillars.hour.branch;
  const dayStem = bazi.pillars.day.stem;
  const dayBranch = bazi.pillars.day.branch;
  const dayEl = STEM_EL[dayStem] || 'Wood';

  // 2. Heaven Plate rotation: Month General sits on Hour Branch
  const mgBIdx = BRANCHES.indexOf(mg.branch);
  const hBIdx = BRANCHES.indexOf(hourBranch);
  const shift = ((mgBIdx - hBIdx) % 12 + 12) % 12;

  const heavenOn = (earthBranch: string): string => {
    const idx = BRANCHES.indexOf(earthBranch);
    return BRANCHES[(idx + shift) % 12];
  };

  // 3. Twelve Deities starting from Day/Night Nobleman on Heaven Plate
  const isDay = trueSolarDate.getUTCHours() >= 6 && trueSolarDate.getUTCHours() < 18;
  const nobleEarth = isDay ? NOBLE_DAY[dayStem] || '未' : NOBLE_NIGHT[dayStem] || '丑';
  // Find which Earth palace Nobleman sits on in Heaven Plate
  const nobleEarthIdx = BRANCHES.indexOf(nobleEarth);
  const nobleSeatIdx = ((nobleEarthIdx - shift) % 12 + 12) % 12;
  // Forward if nobleSeat in 亥..辰 (11,0,1,2,3,4), backward if 巳..戌 (5..10)
  const forwardDeity = nobleSeatIdx <= 4 || nobleSeatIdx === 11;

  const deityForHeaven = (heavenBr: string): { name: BilingualText; tone: string } => {
    const seatIdx = ((BRANCHES.indexOf(heavenBr) - shift) % 12 + 12) % 12;
    const dist = forwardDeity
      ? ((seatIdx - nobleSeatIdx) % 12 + 12) % 12
      : ((nobleSeatIdx - seatIdx) % 12 + 12) % 12;
    return TWELVE_DEITIES[dist % 12];
  };

  // 4. Four Lessons (四課)
  const ganJi = STEM_JI_GONG[dayStem] || '寅';
  const k1Upper = heavenOn(ganJi);
  const k2Upper = heavenOn(k1Upper);
  const k3Upper = heavenOn(dayBranch);
  const k4Upper = heavenOn(k3Upper);

  const rawLessons = [
    { label: { 'zh-TW': '一課（日干陽神）', en: 'Lesson 1 (Day Stem Yang)' }, upper: k1Upper, lower: dayStem, lowerEl: dayEl },
    { label: { 'zh-TW': '二課（日干陰神）', en: 'Lesson 2 (Day Stem Yin)' }, upper: k2Upper, lower: k1Upper, lowerEl: BRANCH_EL[k1Upper] },
    { label: { 'zh-TW': '三課（日支陽神）', en: 'Lesson 3 (Day Branch Yang)' }, upper: k3Upper, lower: dayBranch, lowerEl: BRANCH_EL[dayBranch] },
    { label: { 'zh-TW': '四課（日支陰神）', en: 'Lesson 4 (Day Branch Yin)' }, upper: k4Upper, lower: k3Upper, lowerEl: BRANCH_EL[k3Upper] },
  ];

  // 5. Three Transmissions (三傳: 初傳發用・中傳・末傳)
  let keTi: BilingualText;
  let chuChuan: string;

  if (shift === 0) {
    keTi = { 'zh-TW': '伏吟課（以靜制動・厚積蓄勢）', en: 'Fu Yin (Stillness & Consolidation)' };
    chuChuan = k1Upper;
  } else if (shift === 6) {
    keTi = { 'zh-TW': '反吟課（破局翻轉・速戰轉折）', en: 'Fan Yin (Rapid Pivot & Reversal)' };
    chuChuan = BRANCHES[(BRANCHES.indexOf(dayBranch) + 6) % 12];
  } else {
    // Check 下賊上 (Lower controls Upper) first, then 上剋下 (Upper controls Lower)
    const lowerBeatsUpper = rawLessons.filter((l) => CTRL_MAP[l.lowerEl] === BRANCH_EL[l.upper]);
    const upperBeatsLower = rawLessons.filter((l) => CTRL_MAP[BRANCH_EL[l.upper]] === l.lowerEl);
    if (lowerBeatsUpper.length === 1) {
      keTi = { 'zh-TW': '重審課（由內而外・審慎起事）', en: 'Chong Shen (Inner Catalyst)' };
      chuChuan = lowerBeatsUpper[0].upper;
    } else if (lowerBeatsUpper.length > 1) {
      keTi = { 'zh-TW': '比用／涉害課（多路並進・擇同氣而行）', en: 'Bi Yong / She Hai (Selective Focus)' };
      chuChuan = lowerBeatsUpper[0].upper;
    } else if (upperBeatsLower.length === 1) {
      keTi = { 'zh-TW': '元首課（順天應人・上智領導大吉）', en: 'Yuan Shou (Sovereign Alignment)' };
      chuChuan = upperBeatsLower[0].upper;
    } else if (upperBeatsLower.length > 1) {
      keTi = { 'zh-TW': '知一課（去繁就簡・專注唯一突破口）', en: 'Zhi Yi (Single-Point Leverage)' };
      chuChuan = upperBeatsLower[0].upper;
    } else {
      keTi = { 'zh-TW': '昴星／別責課（暗流醞釀・以智謀取勝）', en: 'Mao Xing / Bie Ze (Strategic Timing)' };
      chuChuan = heavenOn('酉');
    }
  }

  const zhongChuan = heavenOn(chuChuan);
  const moChuan = heavenOn(zhongChuan);

  const stages: { stage: BilingualText; branch: string; descZh: string; descEn: string }[] = [
    { stage: { 'zh-TW': '初傳（發用・起因）', en: 'Initial (Trigger)' }, branch: chuChuan, descZh: '事件啟動點與最先顯化的關鍵機緣。', descEn: 'Initiating spark and opening leverage.' },
    { stage: { 'zh-TW': '中傳（過程・演變）', en: 'Middle (Process)' }, branch: zhongChuan, descZh: '推進中段的資源流向與轉折考驗。', descEn: 'Mid-course transition and resource flow.' },
    { stage: { 'zh-TW': '末傳（歸宿・結局）', en: 'Final (Outcome)' }, branch: moChuan, descZh: '最終沉澱結果與長線收成形態。', descEn: 'Final culmination and lasting result.' },
  ];

  const threeTransmissions = stages.map((st) => {
    const d = deityForHeaven(st.branch);
    const rel = sixRelation(dayEl, BRANCH_EL[st.branch]);
    return {
      stage: st.stage,
      branch: st.branch,
      deity: d.name,
      sixRelation: rel,
      meaning: {
        'zh-TW': `${st.descZh} 臨「${d.name['zh-TW'].split('（')[0]}」：${d.tone}。`,
        en: `${st.descEn} Governed by ${d.name.en}.`,
      },
    };
  });

  return {
    monthGeneral: mg.name,
    hourBranch,
    keTi,
    fourLessons: rawLessons.map((l) => ({
      label: l.label,
      upper: l.upper,
      lower: l.lower,
      deity: deityForHeaven(l.upper).name,
    })),
    threeTransmissions,
    summary: {
      'zh-TW': `三式之首大六壬以月將「${mg.branch}」加占時「${hourBranch}」起課，成「${keTi['zh-TW']}」，三傳遞進為「${chuChuan}（${threeTransmissions[0].sixRelation['zh-TW'].split('（')[0]}）→ ${zhongChuan} → ${moChuan}（${threeTransmissions[2].deity['zh-TW'].split('（')[0]}）」。`,
      en: `Da Liu Ren places Month General ${mg.branch} over ${hourBranch} hour, forming ${keTi.en}. Three Transmissions progress ${chuChuan} → ${zhongChuan} → ${moChuan} (${threeTransmissions[2].deity.en}).`,
    },
  };
}

// =========================================================================
// 7. 鐵板神數 (Tieban Shenshu — Tai Xuan Numbers, Quarter-Hour Ke & Poetic Clauses)
// =========================================================================
const TAI_XUAN_STEM: Record<string, number> = {
  甲: 9, 己: 9, 乙: 8, 庚: 8, 丙: 7, 辛: 7, 丁: 6, 壬: 6, 戊: 5, 癸: 5,
};
const TAI_XUAN_BRANCH: Record<string, number> = {
  子: 9, 午: 9, 丑: 8, 未: 8, 寅: 7, 申: 7, 卯: 6, 酉: 6, 辰: 5, 戌: 5, 巳: 4, 亥: 4,
};
const BAGUA_NAMES: BilingualText[] = [
  { 'zh-TW': '乾天', en: 'Qian (Heaven)' },
  { 'zh-TW': '兌澤', en: 'Dui (Lake)' },
  { 'zh-TW': '離火', en: 'Li (Fire)' },
  { 'zh-TW': '震雷', en: 'Zhen (Thunder)' },
  { 'zh-TW': '巽風', en: 'Xun (Wind)' },
  { 'zh-TW': '坎水', en: 'Kan (Water)' },
  { 'zh-TW': '艮山', en: 'Gen (Mountain)' },
  { 'zh-TW': '坤地', en: 'Kun (Earth)' },
];

export function calculateTiebanShenshu(
  trueSolarDate: Date,
  bazi: BaZiResult,
  targetYear: number
): TiebanResult {
  const { year, month, day, hour } = bazi.pillars;
  const sumP = (s: string, b: string) => (TAI_XUAN_STEM[s] || 7) + (TAI_XUAN_BRANCH[b] || 7);
  const yNum = sumP(year.stem, year.branch);
  const mNum = sumP(month.stem, month.branch);
  const dNum = sumP(day.stem, day.branch);
  const hNum = sumP(hour.stem, hour.branch);
  const taiXuanTotal = yNum + mNum + dNum + hNum;

  // Exact quarter-hour Ke (刻: 1..8 within a 2-hour Shichen)
  const minsInShichen = ((trueSolarDate.getUTCHours() + 1) % 2) * 60 + trueSolarDate.getUTCMinutes();
  const quarterHourKe = Math.min(8, Math.floor(minsInShichen / 15) + 1);

  const preUpper = BAGUA_NAMES[(yNum + mNum) % 8];
  const preLower = BAGUA_NAMES[(dNum + hNum) % 8];
  const postUpper = BAGUA_NAMES[(yNum + dNum + quarterHourKe) % 8];
  const postLower = BAGUA_NAMES[(mNum + hNum + quarterHourKe) % 8];

  // Deterministic 1001..11999 Tieban clause codes
  const baseCode = 1000 + ((taiXuanTotal * 137 + quarterHourKe * 53) % 9000);
  const code1 = baseCode;
  const code2 = 1000 + ((baseCode + dNum * 211) % 10999);
  const code3 = 1000 + ((baseCode + targetYear * 17) % 10999);

  const elVerseMap: Record<string, { vZh: string; vEn: string; eZh: string; eEn: string }> = {
    Wood: { vZh: '青松挺拔出雲端，自帶清風不畏寒', vEn: 'Tall pine rises into clear clouds, unshaken by winter winds', eZh: '主命主根骨正直、越經歷時代變動越顯棟樑價值，中年後聲望與事業同步拔高。', eEn: 'Signifies principled growth that compounds into enduring authority by midlife.' },
    Fire: { vZh: '朝陽出海照千山，名利雙收在遠方', vEn: 'Morning sun illuminates a thousand peaks; renown blooms afar', eZh: '主才華外顯、舞台在跨界或遠方市場，以品牌光環與熱誠號召力聚財。', eEn: 'Radiant talent thrives across broad markets, attracting wealth via reputation.' },
    Earth: { vZh: '崑崙厚德載萬金，靜水深流福自深', vEn: 'Steady mountain holds ten thousand measures of gold in calm depth', eZh: '主守成承載力非凡、重信守諾，適合累積不動產、股權與長青實業。', eEn: 'Grounded stewardship excels at accumulating lasting equity and tangible assets.' },
    Metal: { vZh: '千錘百鍊出名鋒，一朝發刃震八方', vEn: 'Forged through a thousand fires, one decisive stroke resounds far', eZh: '主早年磨礪鍛造硬實力，關鍵時刻果斷破局即能躍升權威高位。', eEn: 'Early refinement forges decisive leadership that triumphs at pivotal moments.' },
    Water: { vZh: '江河奔流匯百川，智謀靈動得先機', vEn: 'Vast rivers gather a hundred streams; swift wisdom captures timing first', eZh: '主思維通達、善於把握趨勢流動與跨國資源，以智取勝而非蠻力。', eEn: 'Fluid strategic intellect thrives by uniting diverse networks and timing trends.' },
  };
  const dmV = elVerseMap[bazi.dayMaster.element] || elVerseMap.Wood;

  const clauses: TiebanResult['clauses'] = [
    {
      code: code1,
      category: { 'zh-TW': `考刻定盤條文（第 ${quarterHourKe} 刻）`, en: `Quarter-Hour Ke #${quarterHourKe} Verse` },
      verse: { 'zh-TW': `「${dmV.vZh}。」`, en: `“${dmV.vEn}.”` },
      explanation: { 'zh-TW': dmV.eZh, en: dmV.eEn },
    },
    {
      code: code2,
      category: { 'zh-TW': '事業財祿條文', en: 'Vocation & Prosperity Verse' },
      verse: {
        'zh-TW': bazi.dayMaster.strengthScore >= 52
          ? '「胸懷大略展鵬程，財官相生自顯榮。」'
          : '「得逢名主與良朋，借力乘風萬里行。」',
        en: bazi.dayMaster.strengthScore >= 52
          ? '“Grand strategy unfolds soaring wings; wealth and authority crown self-made drive.”'
          : '“Guided by noble mentors and true allies, riding fair winds across ten thousand miles.”',
      },
      explanation: {
        'zh-TW': `依皇極數 ${taiXuanTotal} 推演，你屬於「${bazi.geJu.name['zh-TW'].split('（')[0]}」之象，切忌短視近利，穩握核心專長必迎大成。`,
        en: `From Tai-Xuan sum ${taiXuanTotal}, your blueprint mirrors ${bazi.geJu.name.en}—compound specialized skill for lasting stature.`,
      },
    },
    {
      code: code3,
      category: { 'zh-TW': `${targetYear} 流年應事條文`, en: `${targetYear} Annual Oracle Verse` },
      verse: {
        'zh-TW': `「${bazi.annualPillar.stem}${bazi.annualPillar.branch}流年啟新章，先定根基後飛揚。」`,
        en: `“${bazi.annualPillar.stem}${bazi.annualPillar.branch} opens a fresh scroll—anchor foundations first, then ascend.”`,
      },
      explanation: bazi.annualPillar.interaction,
    },
  ];

  return {
    taiXuanTotal,
    quarterHourKe,
    preHeavenHexagram: { 'zh-TW': `上${preUpper['zh-TW']}・下${preLower['zh-TW']}`, en: `${preUpper.en} over ${preLower.en}` },
    postHeavenHexagram: { 'zh-TW': `上${postUpper['zh-TW']}・下${postLower['zh-TW']}`, en: `${postUpper.en} over ${postLower.en}` },
    clauses,
    summary: {
      'zh-TW': `鐵板神數以真太陽時第 ${quarterHourKe} 刻（太玄總數 ${taiXuanTotal}）定位先天命卦「${preUpper['zh-TW']}／${preLower['zh-TW']}」，主斷條文第 ${code1} 號：「${dmV.vZh}」。`,
      en: `Tieban Shenshu locks Ke #${quarterHourKe} (Tai-Xuan ${taiXuanTotal}), yielding Clause #${code1}: “${dmV.vEn}.”`,
    },
  };
}

// =========================================================================
// 8. 袁天罡稱骨算命 (Yuan Tiangang Bone Weight Divination — Official Lunar Table)
// =========================================================================
const YEAR_BONE: Record<string, number> = {
  甲子: 1.2, 丙子: 1.6, 戊子: 1.5, 庚子: 0.7, 壬子: 0.5,
  乙丑: 0.9, 丁丑: 0.8, 己丑: 0.7, 辛丑: 0.7, 癸丑: 0.7,
  丙寅: 0.6, 戊寅: 0.8, 庚寅: 0.9, 壬寅: 0.9, 甲寅: 1.2,
  丁卯: 0.7, 己卯: 1.9, 辛卯: 1.2, 癸卯: 1.2, 乙卯: 0.8,
  戊辰: 1.2, 庚辰: 1.2, 壬辰: 1.0, 甲辰: 0.8, 丙辰: 0.8,
  己巳: 0.5, 辛巳: 0.6, 癸巳: 0.7, 乙巳: 0.7, 丁巳: 0.6,
  庚午: 0.9, 壬午: 0.8, 甲午: 1.5, 丙午: 1.3, 戊午: 1.9,
  辛未: 0.8, 癸未: 0.7, 乙未: 0.6, 丁未: 0.5, 己未: 0.6,
  壬申: 0.7, 甲申: 0.5, 丙申: 0.5, 戊申: 1.4, 庚申: 0.8,
  癸酉: 0.8, 乙酉: 1.5, 丁酉: 1.4, 己酉: 0.5, 辛酉: 1.6,
  甲戌: 1.5, 丙戌: 0.6, 戊戌: 1.4, 庚戌: 0.9, 壬戌: 1.0,
  乙亥: 0.9, 丁亥: 1.6, 己亥: 0.9, 辛亥: 1.7, 癸亥: 0.7,
};
const MONTH_BONE = [0.6, 0.7, 1.8, 0.9, 0.5, 1.6, 0.9, 1.5, 1.8, 0.8, 0.9, 0.5]; // Lunar 1..12
const DAY_BONE = [
  0.5, 1.0, 0.8, 1.5, 1.6, 1.5, 0.8, 1.6, 0.8, 1.6,
  0.9, 1.7, 0.8, 1.7, 1.0, 0.8, 0.9, 1.8, 0.5, 1.5,
  1.0, 0.9, 0.8, 0.9, 1.5, 1.8, 0.7, 0.8, 1.6, 0.6,
]; // Lunar 1..30
const HOUR_BONE: Record<string, number> = {
  子: 1.6, 丑: 0.6, 寅: 0.7, 卯: 1.0, 辰: 0.9, 巳: 1.6,
  午: 1.0, 未: 0.8, 申: 0.8, 酉: 0.9, 戌: 0.6, 亥: 0.6,
};

function liangToZh(val: number): string {
  const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const whole = Math.floor(val + 1e-6);
  const qian = Math.round((val - whole) * 10);
  if (qian === 0) return `${digits[whole]}兩整`;
  return `${digits[whole]}兩${digits[qian]}錢`;
}

export function calculateBoneWeight(trueSolarDate: Date): BoneWeightResult {
  const solar = Solar.fromYmdHms(
    trueSolarDate.getUTCFullYear(),
    trueSolarDate.getUTCMonth() + 1,
    trueSolarDate.getUTCDate(),
    trueSolarDate.getUTCHours(),
    trueSolarDate.getUTCMinutes(),
    trueSolarDate.getUTCSeconds()
  );
  const lunar = solar.getLunar();
  const yGz = lunar.getYearInGanZhi();
  const mAbs = Math.max(1, Math.min(12, Math.abs(lunar.getMonth())));
  const dAbs = Math.max(1, Math.min(30, lunar.getDay()));
  const hBr = lunar.getTimeZhi();

  const yW = YEAR_BONE[yGz] ?? 1.0;
  const mW = MONTH_BONE[mAbs - 1] ?? 0.9;
  const dW = DAY_BONE[dAbs - 1] ?? 0.9;
  const hW = HOUR_BONE[hBr] ?? 0.9;
  const totalLiang = Number((yW + mW + dW + hW).toFixed(1));
  const weightDisplayZh = liangToZh(totalLiang);

  let tier: BilingualText;
  let poem: BilingualText;
  let interpretation: BilingualText;

  if (totalLiang >= 5.2) {
    tier = { 'zh-TW': '上上大富貴格（骨重顯達・福壽綿長）', en: 'Sovereign Prosperity Tier (High Distinction)' };
    poem = {
      'zh-TW': '「一世榮華事事通，不須勞碌自亨通；弟兄叔姪皆如意，家業成時福祿宏。」',
      en: '“Grace and renown align across a lifetime; prosperity matures naturally into a grand estate.”',
    };
    interpretation = {
      'zh-TW': `骨重 ${weightDisplayZh} 屬於罕見上格，天生自帶資源磁場與長遠厚福，適合擔綱大局、經營長期事業與資產傳承，晚運尤為豐盛安穩。`,
      en: `Bone Weight ${totalLiang} Liang sits in the upper auspicious tier—carrying enduring resource magnetism, leadership stature, and abundant later years.`,
    };
  } else if (totalLiang >= 4.2) {
    tier = { 'zh-TW': '中上福祿格（白手興家・越老越豐）', en: 'Upper-Favorable Tier (Self-Made Ascent)' };
    poem = {
      'zh-TW': '「東南西北盡皆通，出姓移居更覺隆；衣祿無窮無數定，中年晚景更昌榮。」',
      en: '“All four directions open smoothly; branching outward multiplies fortune, with midlife and later years shining brightest.”',
    };
    interpretation = {
      'zh-TW': `骨重 ${weightDisplayZh} 為極佳的實幹興家格，早年憑才華與跨界歷練打底，35歲後財祿與地位節節攀升，異地或跨界發展收穫最大。`,
      en: `Bone Weight ${totalLiang} Liang reflects strong self-made ascent—broad horizons and post-35 compounding bring steady prosperity.`,
    };
  } else if (totalLiang >= 3.4) {
    tier = { 'zh-TW': '中平穩進格（先苦後甘・技藝立身）', en: 'Steady Growth Tier (Skill-Driven Success)' };
    poem = {
      'zh-TW': '「生平福量不周全，祖業根基覺少傳；營事生涯宜守舊，時來衣食勝從前。」',
      en: '“Self-reliant roots forge resilient mastery; once timing ripens, sustenance and respect far surpass early beginnings.”',
    };
    interpretation = {
      'zh-TW': `骨重 ${weightDisplayZh} 主靠一技之長與穩健積累致富，不靠祖蔭而靠自身實力翻轉，重視理財紀律與貴人合作即可由平轉旺。`,
      en: `Bone Weight ${totalLiang} Liang rewards specialized craft and steady discipline—turning modest early backing into self-earned security.`,
    };
  } else {
    tier = { 'zh-TW': '淬鍊破局格（大器晚成・逆風翻盤）', en: 'Forged Resilience Tier (Late-Blooming Mastery)' };
    poem = {
      'zh-TW': '「勞勞碌碌苦中求，東奔西走何日休；若使終身勤與儉，老來稍可免憂愁。」',
      en: '“Through early winds and effort, steadfast craft and wisdom transform challenge into peaceful harvest.”',
    };
    interpretation = {
      'zh-TW': `骨重 ${weightDisplayZh} 在古法上提醒早年須防孤軍奮戰與精力透支，現代解讀核心在於「選對高槓桿專業平台＋借力貴人團隊」，切勿單打獨鬥即能改寫格局。`,
      en: `Bone Weight ${totalLiang} Liang advises avoiding lone-wolf burnout—plugging into elite platforms and high-leverage skills transforms early friction into lasting stability.`,
    };
  }

  return {
    totalLiang,
    weightDisplayZh,
    breakdown: { year: yW, month: mW, day: dW, hour: hW },
    tier,
    poem,
    interpretation,
    summary: {
      'zh-TW': `袁天罡稱骨總重「${weightDisplayZh}」（年${yW}＋月${mW}＋日${dW}＋時${hW}），屬「${tier['zh-TW']}」。`,
      en: `Yuan Tiangang Bone Weight totals ${totalLiang} Liang (${tier.en}).`,
    },
  };
}

// =========================================================================
// 9. 風水八宅明鏡 ＋ 玄空流年九宮飛星 (BaZhai Ming Gua + Annual Flying Stars)
// =========================================================================
const MING_GUA_TABLE: Record<
  number,
  {
    name: BilingualText;
    group: 'East' | 'West';
    good: [string, string, string, string]; // 生氣, 天醫, 延年, 伏位
    bad: [string, string, string, string]; // 絕命, 五鬼, 六煞, 禍害
  }
> = {
  1: { name: { 'zh-TW': '坎命（一白水・東四命）', en: 'Kan Kua 1 (East Group)' }, group: 'East', good: ['東南', '正東', '正南', '正北'], bad: ['西南', '東北', '西北', '正西'] },
  2: { name: { 'zh-TW': '坤命（二黑土・西四命）', en: 'Kun Kua 2 (West Group)' }, group: 'West', good: ['東北', '正西', '西北', '西南'], bad: ['正北', '東南', '正南', '正東'] },
  3: { name: { 'zh-TW': '震命（三碧木・東四命）', en: 'Zhen Kua 3 (East Group)' }, group: 'East', good: ['正南', '正北', '東南', '正東'], bad: ['正西', '西北', '東北', '西南'] },
  4: { name: { 'zh-TW': '巽命（四綠木・東四命）', en: 'Xun Kua 4 (East Group)' }, group: 'East', good: ['正北', '正南', '正東', '東南'], bad: ['東北', '西南', '正西', '西北'] },
  6: { name: { 'zh-TW': '乾命（六白金・西四命）', en: 'Qian Kua 6 (West Group)' }, group: 'West', good: ['正西', '東北', '西南', '西北'], bad: ['正南', '正東', '正北', '東南'] },
  7: { name: { 'zh-TW': '兌命（七赤金・西四命）', en: 'Dui Kua 7 (West Group)' }, group: 'West', good: ['西北', '西南', '東北', '正西'], bad: ['正東', '正南', '東南', '正北'] },
  8: { name: { 'zh-TW': '艮命（八白土・西四命）', en: 'Gen Kua 8 (West Group)' }, group: 'West', good: ['西南', '西北', '正西', '東北'], bad: ['東南', '正北', '正東', '正南'] },
  9: { name: { 'zh-TW': '離命（九紫火・東四命）', en: 'Li Kua 9 (East Group)' }, group: 'East', good: ['正東', '東南', '正北', '正南'], bad: ['西北', '正西', '西南', '東北'] },
};

const DIR_EN: Record<string, string> = {
  正北: 'North', 東北: 'Northeast', 正東: 'East', 東南: 'Southeast',
  正南: 'South', 西南: 'Southwest', 正西: 'West', 西北: 'Northwest', 中宮: 'Center',
};

const FLYING_STAR_META: Record<
  number,
  { name: BilingualText; quality: 'auspicious' | 'neutral' | 'caution'; advice: BilingualText }
> = {
  1: { name: { 'zh-TW': '一白貪狼（桃花人緣星）', en: '1 White (Romance & Nobles)' }, quality: 'auspicious', advice: { 'zh-TW': '催旺人緣貴人與跨界合作，宜放清水或鮮花。', en: 'Activates charisma & allies; enhance with clean water or fresh flowers.' } },
  2: { name: { 'zh-TW': '二黑巨門（病符星）', en: '2 Black (Health Caution)' }, quality: 'caution', advice: { 'zh-TW': '宜靜不宜動土，可擺放銅葫蘆或金屬擺飾洩土氣。', en: 'Keep quiet and clutter-free; balance with metal decor.' } },
  3: { name: { 'zh-TW': '三碧祿存（是非口舌星）', en: '3 Jade (Dispute Star)' }, quality: 'caution', advice: { 'zh-TW': '防口角官非與衝動爭執，可點綴紅色暖光化解。', en: 'Guard against disputes; soften with warm red/amber lighting.' } },
  4: { name: { 'zh-TW': '四綠文曲（文昌功名星）', en: '4 Green (Academic & Creativity)' }, quality: 'auspicious', advice: { 'zh-TW': '極利讀書考試、寫作策劃與升職，宜設書桌或放富貴竹。', en: 'Prime study, writing, and career-planning zone; place desk or greenery.' } },
  5: { name: { 'zh-TW': '五黃廉貞（流年大煞星）', en: '5 Yellow (Major Caution)' }, quality: 'caution', advice: { 'zh-TW': '全年最忌動土裝修與雜物堆積，保持明亮整潔並用金屬化煞。', en: 'Avoid renovations here; keep spotless with metal chimes or bronze.' } },
  6: { name: { 'zh-TW': '六白武曲（偏財權威星）', en: '6 White (Windfall & Authority)' }, quality: 'auspicious', advice: { 'zh-TW': '利偏財、高層提攜與技術變現，宜放黃水晶或聚寶盆。', en: 'Supports executive authority and windfalls; keep bright and orderly.' } },
  7: { name: { 'zh-TW': '七赤破軍（破財口舌星）', en: '7 Red (Leakage Alert)' }, quality: 'neutral', advice: { 'zh-TW': '留意合約與防盜，以清水或藍色小物柔和金氣。', en: 'Guard contracts & valuables; soften with calm blue/water tones.' } },
  8: { name: { 'zh-TW': '八白左輔（當旺正財星）', en: '8 White (Primary Wealth)' }, quality: 'auspicious', advice: { 'zh-TW': '年度核心正財位！保持開闊光亮，宜擺放暖燈或玉石催旺現金流。', en: 'Prime annual wealth sector! Keep vibrant and illuminated to boost income.' } },
  9: { name: { 'zh-TW': '九紫右弼（九運當令喜慶星）', en: '9 Purple (Period 9 Peak Fortune)' }, quality: 'auspicious', advice: { 'zh-TW': '下元九運（2024–2043）最強當令旺星！催財、喜慶、名聲全方位大吉。', en: 'Reigning Period 9 supreme star (2024–2043)! Activates joy, fame & rapid abundance.' } },
};

const LUOSHU_DIR: Record<number, string> = {
  1: '正北', 2: '西南', 3: '正東', 4: '東南', 5: '中宮', 6: '西北', 7: '正西', 8: '東北', 9: '正南',
};

export function calculateFengShui(
  trueSolarDate: Date,
  gender: Gender,
  targetYear: number
): FengShuiResult {
  const solar = Solar.fromYmd(
    trueSolarDate.getUTCFullYear(),
    trueSolarDate.getUTCMonth() + 1,
    trueSolarDate.getUTCDate()
  );
  // Use exact BaZi Lichun year for Ming Gua
  const baziYear = solar.getLunar().getYear();
  let sum = String(baziYear)
    .split('')
    .reduce((a, b) => a + Number(b), 0);
  while (sum > 9) sum = String(sum).split('').reduce((a, b) => a + Number(b), 0);

  let kua = gender === 'male' ? (11 - sum) % 9 : (sum + 4) % 9;
  if (kua === 0) kua = 9;
  if (kua === 5) kua = gender === 'male' ? 2 : 8;

  const gua = MING_GUA_TABLE[kua];
  const goodStars = [
    { star: { 'zh-TW': '生氣位（第一大吉・事業財旺）', en: 'Sheng Qi (Wealth & Vitality)' }, use: { 'zh-TW': '最宜作辦公桌朝向、大門與主開運位。', en: 'Best desk facing & primary expansion direction.' } },
    { star: { 'zh-TW': '天醫位（健康貴人・逢凶化吉）', en: 'Tian Yi (Health & Mentors)' }, use: { 'zh-TW': '最宜作床頭朝向與長輩貴人會客方。', en: 'Ideal sleeping direction & wellness recovery.' } },
    { star: { 'zh-TW': '延年位（感情和合・人際長青）', en: 'Yan Nian (Love & Harmony)' }, use: { 'zh-TW': '利姻緣合夥、談判溝通與家庭和諧。', en: 'Enhances romance, deals, and lasting peace.' } },
    { star: { 'zh-TW': '伏位（平穩蓄能・思考沉澱）', en: 'Fu Wei (Clarity & Study)' }, use: { 'zh-TW': '利書房學習、靜心閱讀與穩健守成。', en: 'Great for study, meditation, and steady planning.' } },
  ];
  const badStars = [
    { star: { 'zh-TW': '絕命位（避開主臥大門）', en: 'Jue Ming (Avoid Main Bed)' }, remedy: { 'zh-TW': '宜作儲藏或洗手間，保持潔淨通風。', en: 'Best left for storage/utility; keep clean.' } },
    { star: { 'zh-TW': '五鬼位（防急躁口舌）', en: 'Wu Gui (Avoid Friction)' }, remedy: { 'zh-TW': '忌堆積雜物電器，保持整潔柔和燈光。', en: 'Clear clutter and use calm, soft lighting.' } },
    { star: { 'zh-TW': '六煞位（防爛桃花內耗）', en: 'Liu Sha (Boundary Care)' }, remedy: { 'zh-TW': '保持乾爽整齊，不放枯萎植物。', en: 'Keep tidy and dry; remove wilted plants.' } },
    { star: { 'zh-TW': '禍害位（小阻礙留意）', en: 'Huo Hai (Minor Friction)' }, remedy: { 'zh-TW': '平時作為走道或次要區域即可化解。', en: 'Use as transit/secondary space.' } },
  ];

  // Exact Xuan Kong Annual Flying Star Center: 2024->3, 2025->2, 2026->1, 2027->9
  const centerStar = ((11 - (targetYear % 9)) % 9) || 9;
  const flyingStarsGrid: FengShuiResult['flyingStarsGrid'] = [];
  for (let p = 1; p <= 9; p++) {
    const offset = ((p - 5) % 9 + 9) % 9;
    const starNum = ((centerStar - 1 + offset) % 9) + 1;
    const meta = FLYING_STAR_META[starNum];
    const dirZh = LUOSHU_DIR[p];
    flyingStarsGrid.push({
      palaceNum: p,
      direction: { 'zh-TW': dirZh, en: DIR_EN[dirZh] },
      starNum,
      starName: meta.name,
      quality: meta.quality,
      advice: meta.advice,
    });
  }

  const star9 = flyingStarsGrid.find((x) => x.starNum === 9)!;
  const star8 = flyingStarsGrid.find((x) => x.starNum === 8)!;
  const star5 = flyingStarsGrid.find((x) => x.starNum === 5)!;

  return {
    mingGuaNumber: kua,
    mingGuaName: gua.name,
    group: gua.group,
    auspiciousDirections: gua.good.map((d, i) => ({
      star: goodStars[i].star,
      direction: { 'zh-TW': d, en: DIR_EN[d] },
      use: goodStars[i].use,
    })),
    inauspiciousDirections: gua.bad.map((d, i) => ({
      star: badStars[i].star,
      direction: { 'zh-TW': d, en: DIR_EN[d] },
      remedy: badStars[i].remedy,
    })),
    targetYear,
    centerFlyingStar: centerStar,
    flyingStarsGrid,
    summary: {
      'zh-TW': `八宅本命卦為「${gua.name['zh-TW']}」，首選生氣吉方在「${gua.good[0]}」、天醫貴人方在「${gua.good[1]}」。${targetYear} 年玄空飛星「${centerStar}入中宮」，九運最強九紫喜慶財星飛臨「${star9.direction['zh-TW']}」、八白正財星落「${star8.direction['zh-TW']}」，五黃煞位落「${star5.direction['zh-TW']}」宜靜不宜動土。`,
      en: `BaZhai Ming Gua is ${gua.name.en} (prime Sheng Qi: ${DIR_EN[gua.good[0]]}, Tian Yi: ${DIR_EN[gua.good[1]]}). For ${targetYear} Xuan Kong Flying Stars (Center Star ${centerStar}), Period-9 Star 9 blesses ${star9.direction.en}, Star 8 Wealth sits in ${star8.direction.en}, and Star 5 sits in ${star5.direction.en} (keep calm).`,
    },
  };
}

// =========================================================================
// 10. 麻衣神相：手相與面相自評交叉精析 (Palmistry & Physiognomy)
// =========================================================================
export function calculatePalmistryFace(
  input: PalmistryFaceInput | undefined,
  bazi: BaZiResult
): PalmistryFaceResult {
  const provided = Boolean(
    input && (input.handShape || input.headLine || input.heartLine || input.fateLine || input.forehead || input.noseBridge || input.chinShape)
  );

  const handMap: Record<string, BilingualText> = {
    wood: { 'zh-TW': '木形手（修長靈秀）：思維敏銳、重美感創意與精神層次，擅長策劃與文化專業。', en: 'Wood Hand (Slender): Creative, perceptive, intellectually refined strategist.' },
    fire: { 'zh-TW': '火形手（掌長指尖）：熱情果敢、直覺極強、富感染力與開創舞台爆發力。', en: 'Fire Hand (Dynamic): Charismatic, intuitive pioneer driven by passion.' },
    earth: { 'zh-TW': '土形手（掌方厚實）：務實穩健、重信用與落地執行，具備累積實體資產的厚實手氣。', en: 'Earth Hand (Square & Solid): Grounded, reliable builder of enduring material value.' },
    metal: { 'zh-TW': '金形手（骨節分明）：邏輯嚴謹、原則清晰、精準高效，適合金融、法律與高階決策。', en: 'Metal Hand (Defined): Disciplined, logical executive with crisp standards.' },
    water: { 'zh-TW': '水形手（圓潤柔軟）：高情商、善交際與靈活變通，人脈與貴人流動性極強。', en: 'Water Hand (Supple): Empathic, diplomatic, fluid connector with strong allies.' },
  };

  const palmInsights: BilingualText[] = [];
  const faceInsights: BilingualText[] = [];

  if (provided && input) {
    if (input.handShape && handMap[input.handShape]) palmInsights.push(handMap[input.handShape]);
    if (input.headLine) {
      palmInsights.push(
        input.headLine === 'straight'
          ? { 'zh-TW': '智慧線平直清晰：邏輯條理與商業理性強，擅長數據決策與務實落地。', en: 'Straight Head Line: Sharp analytical logic and pragmatic business clarity.' }
          : input.headLine === 'sloped'
          ? { 'zh-TW': '智慧線微彎向下：想像力、直覺與藝術共情力極強，適合創意、顧問與身心靈領域。', en: 'Sloped Head Line: Rich imagination, intuition, and creative/advisory gifts.' }
          : { 'zh-TW': '智慧線尾端分叉（作家／軍師叉）：同時兼具理性分析與感性洞察的雙核思維！', en: 'Forked Head Line (Writer’s Fork): Rare dual-core blend of sharp logic and creative intuition!' }
      );
    }
    if (input.fateLine) {
      palmInsights.push(
        input.fateLine === 'clear'
          ? { 'zh-TW': '事業線深長清晰：人生目標明確、抗壓定力高，中年後事業格局極具延續性。', en: 'Clear Fate Line: Focused life mission and strong midlife career continuity.' }
          : input.fateLine === 'broken'
          ? { 'zh-TW': '事業線分段轉折：一生有跨界轉型或創業躍遷契機，透過換賽道實現層級跳升。', en: 'Shifting Fate Line: Marks bold career pivots that unlock higher life chapters.' }
          : { 'zh-TW': '事業線輕淺多變：自由彈性高、不被單一體制框住，適合斜槓多元收入模式。', en: 'Light/Flexible Fate Line: Independent spirit thriving in portfolio or multi-passion careers.' }
      );
    }
    if (input.forehead) {
      faceInsights.push(
        input.forehead === 'broad'
          ? { 'zh-TW': '天庭（額頭）飽滿開闊：麻衣相法主少年早慧、思維宏觀、利早年得長輩貴人提攜。', en: 'Broad Forehead (Career Palace): Early mental acuity, macro foresight, and mentor support.' }
          : input.forehead === 'rounded'
          ? { 'zh-TW': '額頭圓潤柔和：親和力佳、擅長以柔克剛與團隊協作，審美與人文氣質突出。', en: 'Rounded Forehead: Diplomatic warmth, aesthetic grace, and collaborative ease.' }
          : { 'zh-TW': '額頭緊緻務實：屬於實戰經驗累積型，越經實務磨練越顯深厚底氣。', en: 'Focused Forehead: Practical, hands-on learner who compounds mastery through action.' }
      );
    }
    if (input.noseBridge) {
      faceInsights.push(
        input.noseBridge === 'highFull'
          ? { 'zh-TW': '財帛宮（鼻樑挺拔、鼻準有肉）：中年財運底氣足、主見鮮明，具備獨當一面聚財實力。', en: 'Strong Full Nose (Wealth Palace): Robust midlife earning power and executive conviction.' }
          : input.noseBridge === 'roundedTip'
          ? { 'zh-TW': '鼻頭圓潤豐厚：人緣財與偏財磁場佳，處事圓融易得客戶與合作夥伴信任。', en: 'Rounded Nose Tip: Magnet for goodwill wealth, client trust, and generous networks.' }
          : { 'zh-TW': '鼻樑清秀挺直：重視專業品味與精神價值，適合以知識、設計或專業口碑生財。', en: 'Refined Straight Nose: Thrives on clean reputation, craft excellence, and specialist fees.' }
      );
    }
    if (input.chinShape) {
      faceInsights.push(
        input.chinShape === 'fullSquare'
          ? { 'zh-TW': '地閣（下巴）方圓厚實：晚運安穩豐厚、不動產與長期團隊承載力極佳。', en: 'Full/Square Chin (Later-Life Palace): Enduring late-life stability, property luck, and loyal backing.' }
          : input.chinShape === 'rounded'
          ? { 'zh-TW': '下巴圓潤柔和：晚年人緣福報佳、心態從容，重生活質感與家庭溫情。', en: 'Rounded Chin: Warm late-life harmony, social grace, and peaceful enjoyment.' }
          : { 'zh-TW': '下巴線條俐落敏捷：思維靈巧、美感時尚，適合靠個人魅力與專業輕資產靈活發展。', en: 'Tapered Chin: Agile aesthetics and creative speed—ideal for lean, high-skill assets.' }
      );
    }
  } else {
    // Derive predicted constitutional archetype from BaZi Five Elements
    const elKey = bazi.dayMaster.element.toLowerCase();
    palmInsights.push(handMap[elKey] || handMap.wood);
    faceInsights.push({
      'zh-TW': `未填寫手面相自評，系統已依您八字「${bazi.dayMaster.stem}日主（${bazi.geJu.name['zh-TW'].split('（')[0]}）」推演出先天骨相氣質原型；可隨時至 Step 2 勾選手面相特徵進行「相命合參」交叉驗證。`,
      en: `No manual palm/face markers selected yet—showing your innate constitutional archetype from BaZi. Select optional palm/face traits in Step 2 for live cross-verification.`,
    });
  }

  return {
    userProvided: provided,
    archetype: {
      'zh-TW': provided ? '相命合參（實測手面相 × 先天命盤）' : '先天五行骨相原型（待補充自評）',
      en: provided ? 'Live Physiognomy × Natal Cross-Check' : 'Innate Five-Element Archetype',
    },
    palmInsights,
    faceInsights,
    crossValidation: {
      'zh-TW': provided
        ? `「有心無相，相逐心生」：你的手面相現況特徵與八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」高度呼應，印證後天修養正把先天格局往高階推升。`
        : '手相紋路會隨每 3–6 個月的思維與行動微調變化，建議日後補充勾選以追蹤後天轉運跡象。',
      en: provided
        ? `Your selected palm and facial markers reinforce your BaZi ${bazi.geJu.name.en}, confirming active positive alignment.`
        : 'Palm lines evolve every 3–6 months with mindset and action—add selections in Step 2 anytime to track momentum.',
    },
    summary: {
      'zh-TW': `${palmInsights[0]?.['zh-TW'] || ''} ${faceInsights[0]?.['zh-TW'] || ''}`,
      en: `${palmInsights[0]?.en || ''} ${faceInsights[0]?.en || ''}`,
    },
  };
}
