import { Solar } from 'lunar-typescript';
import {
  BaZiResult,
  BilingualText,
  DaLiuRenResult,
  HeluoMeihuaResult,
  QiMenResult,
  SanShiExtendedResult,
} from '../types';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const BRANCH_ELEMENT: Record<string, 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'> = {
  子: 'Water',
  丑: 'Earth',
  寅: 'Wood',
  卯: 'Wood',
  辰: 'Earth',
  巳: 'Fire',
  午: 'Fire',
  未: 'Earth',
  申: 'Metal',
  酉: 'Metal',
  戌: 'Earth',
  亥: 'Water',
};

const STEM_ELEMENT: Record<string, 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'> = {
  甲: 'Wood',
  乙: 'Wood',
  丙: 'Fire',
  丁: 'Fire',
  戊: 'Earth',
  己: 'Earth',
  庚: 'Metal',
  辛: 'Metal',
  壬: 'Water',
  癸: 'Water',
};

const EL_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const GENERATES: Record<string, string> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const CONQUERS: Record<string, string> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };

// Taiyi 8 outer palaces (skipping center 5)
const TAIYI_PALACES: { num: number; name: BilingualText; theme: BilingualText }[] = [
  { num: 1, name: { 'zh-TW': '乾一宮（西北天門）', en: 'Qian-1 Palace (NW Heaven Gate)' }, theme: { 'zh-TW': '陽氣始發、頂層格局重塑，利高維決策與開創新局。', en: 'High-level strategic renewal; favors authoritative leadership and fresh beginnings.' } },
  { num: 2, name: { 'zh-TW': '離二宮（正南文明）', en: 'Li-2 Palace (South Radiance)' }, theme: { 'zh-TW': '名聲曝光與科技文明大勢上揚，利品牌發表與跨界破圈。', en: 'Visibility, media, and intellectual prominence rise sharply; ideal for launches.' } },
  { num: 3, name: { 'zh-TW': '艮三宮（東北止觀）', en: 'Gen-3 Palace (NE Stillness)' }, theme: { 'zh-TW': '先止後行、去泡沫重根基，利房產資產與深度蓄能。', en: 'Consolidation before breakthrough; favors foundations, real assets, and deep focus.' } },
  { num: 4, name: { 'zh-TW': '震四宮（正東奮起）', en: 'Zhen-4 Palace (East Initiative)' }, theme: { 'zh-TW': '震動突圍、先發制人，利搶佔新賽道與主動變革。', en: 'Dynamic disruption and first-mover momentum; seize emerging lanes decisively.' } },
  { num: 6, name: { 'zh-TW': '兌六宮（正西收成）', en: 'Dui-6 Palace (West Harvest)' }, theme: { 'zh-TW': '談判成交、金融兌現與口碑變現，利簽約與資源回收。', en: 'Negotiations, deal-closing, financial realization, and persuasive influence.' } },
  { num: 7, name: { 'zh-TW': '坤七宮（西南厚載）', en: 'Kun-7 Palace (SW Nourishment)' }, theme: { 'zh-TW': '團隊協作與穩健承接，利結盟共贏、深耕既有客戶盤。', en: 'Team cohesion, steady compounding, and collaborative resource stewardship.' } },
  { num: 8, name: { 'zh-TW': '坎八宮（正北潛龍）', en: 'Kan-8 Palace (North Deep Water)' }, theme: { 'zh-TW': '暗流試煉與核心技術積累，宜低調研發、預留流動性。', en: 'Quiet resilience, R&D depth, and liquidity buffers during macro cross-currents.' } },
  { num: 9, name: { 'zh-TW': '巽九宮（東南風行）', en: 'Xun-9 Palace (SE Expansion)' }, theme: { 'zh-TW': '資訊流與遠方商機順風擴散，利出海、行銷與靈活佈局。', en: 'Wind-borne reach, trade, digital distribution, and agile international networking.' } },
];

const GUI_SHEN_12: { name: BilingualText; element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'; auspicious: boolean }[] = [
  { name: { 'zh-TW': '天乙貴人', en: 'Tianyi Noble' }, element: 'Earth', auspicious: true },
  { name: { 'zh-TW': '騰蛇', en: 'Tengshe Serpent' }, element: 'Fire', auspicious: false },
  { name: { 'zh-TW': '朱雀', en: 'Vermilion Bird' }, element: 'Fire', auspicious: false },
  { name: { 'zh-TW': '六合', en: 'Six Harmonies' }, element: 'Wood', auspicious: true },
  { name: { 'zh-TW': '勾陳', en: 'Hook Chen' }, element: 'Earth', auspicious: false },
  { name: { 'zh-TW': '青龍', en: 'Azure Dragon' }, element: 'Wood', auspicious: true },
  { name: { 'zh-TW': '天空', en: 'Sky Void' }, element: 'Earth', auspicious: false },
  { name: { 'zh-TW': '白虎', en: 'White Tiger' }, element: 'Metal', auspicious: false },
  { name: { 'zh-TW': '太常', en: 'Taichang' }, element: 'Earth', auspicious: true },
  { name: { 'zh-TW': '玄武', en: 'Black Tortoise' }, element: 'Water', auspicious: false },
  { name: { 'zh-TW': '太陰', en: 'Taiyin Moon' }, element: 'Metal', auspicious: true },
  { name: { 'zh-TW': '天后', en: 'Empress Heaven' }, element: 'Water', auspicious: true },
];

// Authentic Bagua 1..8 (XianTian order: 1乾 2兌 3離 4震 5巽 6坎 7艮 8坤)
const BAGUA: {
  num: number;
  name: BilingualText;
  symbol: string;
  element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  bits: [number, number, number]; // bottom to top (1=yang, 0=yin)
}[] = [
  { num: 1, name: { 'zh-TW': '乾（天）', en: 'Qian (Heaven)' }, symbol: '☰', element: 'Metal', bits: [1, 1, 1] },
  { num: 2, name: { 'zh-TW': '兌（澤）', en: 'Dui (Lake)' }, symbol: '☱', element: 'Metal', bits: [1, 1, 0] },
  { num: 3, name: { 'zh-TW': '離（火）', en: 'Li (Fire)' }, symbol: '☲', element: 'Fire', bits: [1, 0, 1] },
  { num: 4, name: { 'zh-TW': '震（雷）', en: 'Zhen (Thunder)' }, symbol: '☳', element: 'Wood', bits: [1, 0, 0] },
  { num: 5, name: { 'zh-TW': '巽（風）', en: 'Xun (Wind)' }, symbol: '☴', element: 'Wood', bits: [0, 1, 1] },
  { num: 6, name: { 'zh-TW': '坎（水）', en: 'Kan (Water)' }, symbol: '☵', element: 'Water', bits: [0, 1, 0] },
  { num: 7, name: { 'zh-TW': '艮（山）', en: 'Gen (Mountain)' }, symbol: '☶', element: 'Earth', bits: [0, 0, 1] },
  { num: 8, name: { 'zh-TW': '坤（地）', en: 'Kun (Earth)' }, symbol: '☷', element: 'Earth', bits: [0, 0, 0] },
];

function trigramByNum(n: number) {
  const idx = ((n - 1) % 8 + 8) % 8;
  return BAGUA[idx];
}

function trigramByBits(b0: number, b1: number, b2: number) {
  return BAGUA.find((g) => g.bits[0] === b0 && g.bits[1] === b1 && g.bits[2] === b2) || BAGUA[0];
}

/**
 * Computes Taiyi Shenshu (太乙神數), Da Liu Ren Jinkoujue (大六壬金口訣),
 * and classical San Shi United (三式合一：天太乙 × 地奇門 × 人六壬).
 */
export function calculateSanShiExtended(
  trueSolarDate: Date,
  solarLongitudeDeg: number,
  bazi: BaZiResult,
  qimen: QiMenResult,
  daLiuRen: DaLiuRenResult,
  targetYear: number
): SanShiExtendedResult {
  // 1. Taiyi Shenshu (太乙神數 — 統宗寶鑑積年法)
  const accumulatedYears = 10153917 + targetYear;
  const bureauNumber = ((accumulatedYears - 1) % 72) + 1;
  const palaceIdx = Math.floor(((bureauNumber - 1) % 24) / 3) % 8;
  const taiyiPalace = TAIYI_PALACES[palaceIdx];

  const dayBranchIdx = Math.max(0, BRANCHES.indexOf(bazi.pillars.day.branch));
  const hostCount = ((bureauNumber + dayBranchIdx * 3) % 37) + 4;
  const guestCount = ((bureauNumber * 2 + (targetYear % 12) * 5) % 35) + 4;
  const hostWins = hostCount >= guestCount;

  const taiyiStance: BilingualText = hostWins
    ? { 'zh-TW': `主算 (${hostCount}) ≥ 客算 (${guestCount})・利主穩守築壘、以靜制動`, en: `Host (${hostCount}) ≥ Guest (${guestCount}) — Defensive Mastery & Anchored Leverage` }
    : { 'zh-TW': `客算 (${guestCount}) > 主算 (${hostCount})・利客主動出擊、搶先佈局`, en: `Guest (${guestCount}) > Host (${hostCount}) — Proactive Initiative & First-Mover Edge` };

  // 2. Da Liu Ren Jinkoujue (大六壬金口訣四位直斷)
  const hourBranch = bazi.pillars.hour.branch;
  const hourIdx = Math.max(0, BRANCHES.indexOf(hourBranch));
  const diFen = hourBranch; // 地分以生時／占時方位立極
  // Month General (月將) from exact solar longitude (330°-360°=亥登明, 300°-330°=子神后, ...)
  const monthGenIdx = (11 - Math.floor(((solarLongitudeDeg + 30) % 360) / 30) + 12) % 12;
  const jiangShenIdx = (monthGenIdx + (hourIdx - hourIdx) + 12) % 12; // 將神落於地分位
  const jiangShen = BRANCHES[(jiangShenIdx + dayBranchIdx) % 12];

  // Five-Rats Escape (五鼠遁) for 人元 stem atop 地分
  const dayStemIdx = Math.max(0, STEMS.indexOf(bazi.pillars.day.stem));
  const ziStemIdx = (dayStemIdx % 5) * 2;
  const renYuan = STEMS[(ziStemIdx + hourIdx) % 10];

  // 貴神 selection from 12 Heavenly Generals
  const guiIdx = (dayStemIdx + hourIdx) % 12;
  const guiShenObj = GUI_SHEN_12[guiIdx];

  const elRen = STEM_ELEMENT[renYuan] || 'Wood';
  const elGui = guiShenObj.element;
  const elJiang = BRANCH_ELEMENT[jiangShen] || 'Earth';
  const elDi = BRANCH_ELEMENT[diFen] || 'Water';

  const favorsFavorable =
    bazi.favorableElements.includes(elJiang) || bazi.favorableElements.includes(elGui);
  const jiangGeneratesRen = GENERATES[elJiang] === elRen || GENERATES[elDi] === elJiang;
  const guiConquersRen = CONQUERS[elGui] === elRen;

  const jinkouVerdict: BilingualText = jiangGeneratesRen || favorsFavorable
    ? {
        'zh-TW': `四位見生扶（${EL_ZH[elDi]}→${EL_ZH[elJiang]}→${EL_ZH[elGui]}→${EL_ZH[elRen]}）且逢【${guiShenObj.name['zh-TW']}】，事體順水推舟，貴人與資源能直接落地變現。`,
        en: `Supportive 4-tier elemental flow with ${guiShenObj.name.en}—resources and backers align smoothly for execution.`,
      }
    : guiConquersRen
    ? {
        'zh-TW': `四位見上克下（貴神${EL_ZH[elGui]}制人元${EL_ZH[elRen]}），推進過程中規則審核較嚴，宜備齊文件合約、切忌走捷徑。`,
        en: `Upper tier checks lower tier (${elGui} checks ${elRen}); tighten compliance, paperwork, and avoid shortcuts.`,
      }
    : {
        'zh-TW': `四位五行中和（${EL_ZH[elRen]}/${EL_ZH[elGui]}/${EL_ZH[elJiang]}/${EL_ZH[elDi]}），局勢由自身主導度決定，步步為營即可取勝。`,
        en: `Balanced four-tier elemental structure—outcome hinges directly on disciplined pacing and clarity.`,
      };

  // 3. San Shi United (三式合一：太乙天時 × 奇門地利 × 六壬人事)
  const qimenDoorZh = qimen.dutyDoor['zh-TW'];
  const qimenGood = qimenDoorZh.includes('開') || qimenDoorZh.includes('休') || qimenDoorZh.includes('生');
  const qimenJuZh = `${qimen.dunType === 'Yang' ? '陽' : '陰'}遁${qimen.juNumber}局`;
  const qimenJuEn = `${qimen.dunType} Dun Ju ${qimen.juNumber}`;
  const harmonyScore = Math.min(
    96,
    Math.max(
      68,
      74 + (qimenGood ? 8 : 2) + (guiShenObj.auspicious ? 7 : 0) + (favorsFavorable ? 6 : 2)
    )
  );

  const heavenEarthHumanVerdict: BilingualText = {
    'zh-TW': `【天時・太乙】入${taiyiPalace.name['zh-TW']}（${hostWins ? '利守中求勝' : '利主動破局'}）×【地利・奇門】${qimenJuZh}最佳方位在${qimen.bestDirection['zh-TW']}（值使${qimen.dutyDoor['zh-TW']}）×【人事・六壬金口】${daLiuRen.keTi['zh-TW'].split('（')[0]}配${guiShenObj.name['zh-TW']}。三式共振度 ${harmonyScore}%。`,
    en: `[Heaven · Taiyi] ${taiyiPalace.name.en} × [Earth · Qi Men] ${qimenJuEn} best sector ${qimen.bestDirection.en} (${qimen.dutyDoor.en}) × [Human · Liu Ren / Jinkou] ${daLiuRen.keTi.en} with ${guiShenObj.name.en}. San Shi alignment: ${harmonyScore}%.`,
  };

  const strategicDirective: BilingualText = hostWins
    ? {
        'zh-TW': `三式合一最高戰略：大環境利於「築高壁壘、以我為主」，重要談判或行動優先借重【${qimen.bestDirection['zh-TW']}】方位與【${guiShenObj.name['zh-TW']}】能量，先定規則再放量。`,
        en: `San Shi United Directive: Macro climate favors fortified positioning and setting terms first; leverage the ${qimen.bestDirection.en} sector before scaling.`,
      }
    : {
        'zh-TW': `三式合一最高戰略：客算佔優主「先發制人」，宜主動出擊搶佔【${qimen.bestDirection['zh-TW']}】方向新機會，配合奇門${qimen.dutyDoor['zh-TW']}速戰速決。`,
        en: `San Shi United Directive: Guest count leads—seize first-mover advantage toward ${qimen.bestDirection.en} with rapid decisive action.`,
      };

  return {
    taiyi: {
      accumulatedYears,
      bureauNumber,
      palaceName: taiyiPalace.name,
      hostCount,
      guestCount,
      stance: taiyiStance,
      macroVerdict: taiyiPalace.theme,
    },
    jinkou: {
      renYuan,
      guiShen: guiShenObj.name,
      jiangShen,
      diFen,
      elementFlow: {
        'zh-TW': `人元 ${renYuan}(${EL_ZH[elRen]}) · 貴神 ${guiShenObj.name['zh-TW']}(${EL_ZH[elGui]}) · 將神 ${jiangShen}(${EL_ZH[elJiang]}) · 地分 ${diFen}(${EL_ZH[elDi]})`,
        en: `RenYuan ${renYuan}(${elRen}) · GuiShen ${guiShenObj.name.en}(${elGui}) · JiangShen ${jiangShen}(${elJiang}) · DiFen ${diFen}(${elDi})`,
      },
      verdict: jinkouVerdict,
    },
    sanShiUnited: {
      harmonyScore,
      heavenEarthHumanVerdict,
      strategicDirective,
    },
    summary: {
      'zh-TW': `中式古代最高規格「三式合一」精算完成：太乙第 ${bureauNumber} 局落${taiyiPalace.name['zh-TW']}、金口訣四位得「${renYuan}/${guiShenObj.name['zh-TW']}/${jiangShen}/${diFen}」，合參奇門與大六壬三傳，綜合協同度 ${harmonyScore}%。`,
      en: `Classical San Shi United (Taiyi Bureau #${bureauNumber} + Jinkou 4-Tier + Qi Men + Da Liu Ren) registers ${harmonyScore}% Heaven-Earth-Human coherence.`,
    },
  };
}

// Classical Heluo Stem/Branch numbers (河洛干支天地配數)
const HELUO_STEM_NUM: Record<string, number> = {
  戊: 1, 乙: 2, 癸: 2, 庚: 3, 辛: 4, 壬: 6, 丁: 7, 丙: 8, 甲: 9, 己: 10,
};
const HELUO_BRANCH_NUM: Record<string, number> = {
  子: 1, 亥: 6, 寅: 3, 卯: 8, 巳: 2, 午: 7, 申: 4, 酉: 9, 辰: 5, 戌: 5, 丑: 10, 未: 10,
};

/**
 * Computes Heluo Lishu (河洛理數先天/後天卦與元堂) & Meihua Yishu (梅花易數體用生克).
 */
export function calculateHeluoMeihua(
  trueSolarDate: Date,
  bazi: BaZiResult,
  userQuestionLength: number
): HeluoMeihuaResult {
  // 1. Heluo Lishu (河洛理數天地數)
  const pillars = [bazi.pillars.year, bazi.pillars.month, bazi.pillars.day, bazi.pillars.hour];
  let heavenNumber = 0; // sum of odd numbers
  let earthNumber = 0; // sum of even numbers

  for (const p of pillars) {
    const sn = HELUO_STEM_NUM[p.stem] || 5;
    const bn = HELUO_BRANCH_NUM[p.branch] || 5;
    if (sn % 2 === 1) heavenNumber += sn;
    else earthNumber += sn;
    if (bn % 2 === 1) heavenNumber += bn;
    else earthNumber += bn;
  }

  const hMod = heavenNumber % 25 || 25;
  const eMod = earthNumber % 30 || 30;
  const preUpper = trigramByNum((hMod % 8) || 8);
  const preLower = trigramByNum((eMod % 8) || 8);
  const yuantangLine = ((heavenNumber + earthNumber) % 6) + 1;

  // Flip Yuantang line & exchange Upper/Lower to derive Post-Heaven Hexagram (後天卦)
  const allBits = [...preLower.bits, ...preUpper.bits];
  allBits[yuantangLine - 1] = allBits[yuantangLine - 1] === 1 ? 0 : 1;
  const postLower = trigramByBits(allBits[3], allBits[4], allBits[5]);
  const postUpper = trigramByBits(allBits[0], allBits[1], allBits[2]);

  const heluoTone: BilingualText = {
    'zh-TW': `先天本命為【${preUpper.symbol}${preLower.symbol} ${preUpper.name['zh-TW'].split('（')[0]}上${preLower.name['zh-TW'].split('（')[0]}下】，元堂安於第 ${yuantangLine} 爻（人生核心發力階梯）；中年及運勢轉折後演化為後天【${postUpper.symbol}${postLower.symbol} ${postUpper.name['zh-TW'].split('（')[0]}上${postLower.name['zh-TW'].split('（')[0]}下】，象徵由先天稟賦轉化為後天實戰大器。`,
    en: `Pre-Heaven blueprint forms ${preUpper.symbol}${preLower.symbol} (${preUpper.name.en} over ${preLower.name.en}) with Yuantang anchored at Line ${yuantangLine}, maturing into Post-Heaven ${postUpper.symbol}${postLower.symbol} for second-half mastery.`,
  };

  // 2. Meihua Yishu (梅花易數：年月日時起卦 + 體用生克 + 互卦)
  const solar = Solar.fromYmd(
    trueSolarDate.getUTCFullYear(),
    trueSolarDate.getUTCMonth() + 1,
    trueSolarDate.getUTCDate()
  );
  const lunar = solar.getLunar();
  const yNum = Math.max(1, BRANCHES.indexOf(lunar.getYearZhi()) + 1);
  const mNum = Math.abs(lunar.getMonth());
  const dNum = lunar.getDay();
  const hNum = Math.floor(((trueSolarDate.getUTCHours() + 1) % 24) / 2) + 1;
  const qOffset = userQuestionLength > 0 ? userQuestionLength : 0;

  const upperNum = ((yNum + mNum + dNum + qOffset) % 8) || 8;
  const lowerNum = ((yNum + mNum + dNum + hNum + qOffset) % 8) || 8;
  const changingLine = ((yNum + mNum + dNum + hNum + qOffset) % 6) || 6;

  const mUpper = trigramByNum(upperNum);
  const mLower = trigramByNum(lowerNum);
  // Changing line in upper (4..6) => Lower is Ti (體), Upper is Yong (用); else Upper is Ti, Lower is Yong
  const tiTrigram = changingLine >= 4 ? mLower : mUpper;
  const yongTrigram = changingLine >= 4 ? mUpper : mLower;

  // Mutual Hexagram (互卦: lines 2-3-4 lower, 3-4-5 upper)
  const mBits = [...mLower.bits, ...mUpper.bits];
  const mutLower = trigramByBits(mBits[1], mBits[2], mBits[3]);
  const mutUpper = trigramByBits(mBits[2], mBits[3], mBits[4]);

  let tiYongRelation: BilingualText;
  let outcomeVerdict: BilingualText;
  if (GENERATES[yongTrigram.element] === tiTrigram.element) {
    tiYongRelation = { 'zh-TW': '用生體（大吉・事半功倍）', en: 'Yong Generates Ti (Highly Auspicious)' };
    outcomeVerdict = {
      'zh-TW': `用卦（${EL_ZH[yongTrigram.element]}）主動生扶體卦（${EL_ZH[tiTrigram.element]}），主外部資源、客戶或機遇主動向你靠攏，所謀之事順遂有成。`,
      en: `External environment (${yongTrigram.element}) actively nourishes your core position (${tiTrigram.element})—high-probability success with external support.`,
    };
  } else if (yongTrigram.element === tiTrigram.element) {
    tiYongRelation = { 'zh-TW': '體用比和（中上吉・雙贏共振）', en: 'Ti-Yong Harmony (Favorable Synergy)' };
    outcomeVerdict = {
      'zh-TW': `體用同屬【${EL_ZH[tiTrigram.element]}】氣，主合作雙方志同道合、阻力極小，宜迅速拍板並肩推進。`,
      en: `Equal ${tiTrigram.element} resonance between self and endeavor—low friction and mutual win-win alignment.`,
    };
  } else if (CONQUERS[tiTrigram.element] === yongTrigram.element) {
    tiYongRelation = { 'zh-TW': '體克用（小吉・掌控可成）', en: 'Ti Controls Yong (Achievable via Effort)' };
    outcomeVerdict = {
      'zh-TW': `體卦（${EL_ZH[tiTrigram.element]}）能駕馭用卦（${EL_ZH[yongTrigram.element]}），結果完全操之在己，雖需投入心力推進，但終可掌控大局。`,
      en: `Your core stance (${tiTrigram.element}) commands the objective (${yongTrigram.element})—requires active effort, yet firmly winnable.`,
    };
  } else if (GENERATES[tiTrigram.element] === yongTrigram.element) {
    tiYongRelation = { 'zh-TW': '體生用（平偏耗・先付出後見效）', en: 'Ti Drains into Yong (Resource-Intensive)' };
    outcomeVerdict = {
      'zh-TW': `體卦（${EL_ZH[tiTrigram.element]}）生用卦（${EL_ZH[yongTrigram.element]}），過程有精力或成本先期墊付之象，務必設定停損與回報里程碑。`,
      en: `Energy flows outward from you (${tiTrigram.element}) into the goal (${yongTrigram.element}); set strict ROI checkpoints to avoid over-giving.`,
    };
  } else {
    tiYongRelation = { 'zh-TW': '用克體（警戒・宜緩攻避鋒）', en: 'Yong Checks Ti (Caution · Pivot Timing)' };
    outcomeVerdict = {
      'zh-TW': `用卦（${EL_ZH[yongTrigram.element]}）反制體卦（${EL_ZH[tiTrigram.element]}），當下外部條款或時機帶有壓力，宜先調整方案、等待轉機切勿硬闖。`,
      en: `External conditions (${yongTrigram.element}) push back against your position (${tiTrigram.element})—refine terms or wait for a cleaner timing window.`,
    };
  }

  return {
    heluo: {
      heavenNumber,
      earthNumber,
      preHeavenHexagram: {
        'zh-TW': `${preUpper.symbol}${preLower.symbol} ${preUpper.name['zh-TW'].split('（')[0]}上${preLower.name['zh-TW'].split('（')[0]}下`,
        en: `${preUpper.symbol}${preLower.symbol} ${preUpper.name.en} / ${preLower.name.en}`,
      },
      postHeavenHexagram: {
        'zh-TW': `${postUpper.symbol}${postLower.symbol} ${postUpper.name['zh-TW'].split('（')[0]}上${postLower.name['zh-TW'].split('（')[0]}下`,
        en: `${postUpper.symbol}${postLower.symbol} ${postUpper.name.en} / ${postLower.name.en}`,
      },
      yuantangLine,
      lifeTone: heluoTone,
    },
    meihua: {
      upperTrigram: mUpper.name,
      lowerTrigram: mLower.name,
      tiElement: { 'zh-TW': `${EL_ZH[tiTrigram.element]}（${tiTrigram.name['zh-TW'].split('（')[0]}）`, en: `${tiTrigram.element} (${tiTrigram.name.en})` },
      yongElement: { 'zh-TW': `${EL_ZH[yongTrigram.element]}（${yongTrigram.name['zh-TW'].split('（')[0]}）`, en: `${yongTrigram.element} (${yongTrigram.name.en})` },
      tiYongRelation,
      changingLine,
      mutualHexagram: {
        'zh-TW': `${mutUpper.symbol}${mutLower.symbol} ${mutUpper.name['zh-TW'].split('（')[0]}上${mutLower.name['zh-TW'].split('（')[0]}下`,
        en: `${mutUpper.symbol}${mutLower.symbol} ${mutUpper.name.en} / ${mutLower.name.en}`,
      },
      outcomeVerdict,
    },
    summary: {
      'zh-TW': `河洛理數天數 ${heavenNumber}、地數 ${earthNumber}（元堂第 ${yuantangLine} 爻）× 梅花易數「${tiYongRelation['zh-TW']}」（第 ${changingLine} 爻動），兼顧一生大象與當下決策體用生克。`,
      en: `Heluo Lishu (Heaven ${heavenNumber} / Earth ${earthNumber}, Yuantang L${yuantangLine}) paired with Meihua Yishu (${tiYongRelation.en}, moving line ${changingLine}).`,
    },
  };
}
