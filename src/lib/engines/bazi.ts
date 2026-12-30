import { Solar } from 'lunar-typescript';
import { BaZiPillar, BaZiResult, BilingualText, DaYunCycle, Gender, ZiHourRule } from '../types';
import { deriveBaZiGeJu, detectBranchDynamics, FIVE_ELEMENT_INDUSTRIES } from './deepReadings';

type Element5 = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

const STEM_INFO: Record<string, { element: Element5; yinYang: 'Yang' | 'Yin'; archetype: BilingualText }> = {
  甲: { element: 'Wood', yinYang: 'Yang', archetype: { 'zh-TW': '甲木參天大樹：正直剛毅、具開創棟樑格局', en: 'Jia Yang Wood (Towering Tree): Principled, visionary pioneer and natural pillar' } },
  乙: { element: 'Wood', yinYang: 'Yin', archetype: { 'zh-TW': '乙木藤蘿花草：柔韌靈活、善於借力協調與美感', en: 'Yi Yin Wood (Flexible Vine): Diplomatic, resilient, aesthetically refined strategist' } },
  丙: { element: 'Fire', yinYang: 'Yang', archetype: { 'zh-TW': '丙火旭日太陽：熱情光明、具感染力與大局氣度', en: 'Bing Yang Fire (Radiant Sun): Generous, magnetic, illuminating natural leader' } },
  丁: { element: 'Fire', yinYang: 'Yin', archetype: { 'zh-TW': '丁火燭光星火：細膩深邃、具洞察力與文化藝術靈性', en: 'Ding Yin Fire (Starlight Flame): Perceptive, thoughtful, refined artisan and thinker' } },
  戊: { element: 'Earth', yinYang: 'Yang', archetype: { 'zh-TW': '戊土巍峨高山：沉穩厚重、重信用與長遠承載力', en: 'Wu Yang Earth (Solid Mountain): Grounded, trustworthy, stabilizing architect' } },
  己: { element: 'Earth', yinYang: 'Yin', archetype: { 'zh-TW': '己土田園沃土：包容滋養、擅長策劃落地與多才整合', en: 'Ji Yin Earth (Fertile Garden): Nurturing, versatile, meticulous organizer' } },
  庚: { element: 'Metal', yinYang: 'Yang', archetype: { 'zh-TW': '庚金刀劍斧鉞：果敢決斷、講義氣與破局改革力', en: 'Geng Yang Metal (Forged Blade): Decisive, bold reformer with sharp execution' } },
  辛: { element: 'Metal', yinYang: 'Yin', archetype: { 'zh-TW': '辛金珠玉寶石：精緻敏銳、追求卓越品味與高標準', en: 'Xin Yin Metal (Polished Jewel): Refined, discerning, perfection-driven specialist' } },
  壬: { element: 'Water', yinYang: 'Yang', archetype: { 'zh-TW': '壬水江河大海：宏大聰慧、善於跨界流動與宏觀謀略', en: 'Ren Yang Water (Vast Ocean): Dynamic, bold, globally minded strategic mind' } },
  癸: { element: 'Water', yinYang: 'Yin', archetype: { 'zh-TW': '癸水雨露甘泉：靈動直覺、善於細膩滲透與深層洞見', en: 'Gui Yin Water (Morning Dew): Intuitive, empathetic, quietly perceptive counsel' } },
};

const BRANCH_ELEMENT: Record<string, Element5> = {
  寅: 'Wood', 卯: 'Wood',
  巳: 'Fire', 午: 'Fire',
  辰: 'Earth', 戌: 'Earth', 丑: 'Earth', 未: 'Earth',
  申: 'Metal', 酉: 'Metal',
  亥: 'Water', 子: 'Water',
};

const ELEMENT_CYCLE_GEN: Record<Element5, Element5> = {
  Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood',
};
const ELEMENT_CYCLE_CTRL: Record<Element5, Element5> = {
  Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood',
};
const ELEMENT_GENERATED_BY: Record<Element5, Element5> = {
  Wood: 'Water', Fire: 'Wood', Earth: 'Fire', Metal: 'Earth', Water: 'Metal',
};
const ELEMENT_CONTROLLED_BY: Record<Element5, Element5> = {
  Wood: 'Metal', Fire: 'Water', Earth: 'Wood', Metal: 'Fire', Water: 'Earth',
};

// Simplified -> Traditional Chinese normalization for lunar-typescript strings
const S2T_MAP: Record<string, string> = {
  财: '財', 伤: '傷', 杀: '殺', 印: '印', 枭: '梟', 养: '養', 临: '臨', 绝: '絕',
  蜡: '蠟', 剑: '劍', 锋: '鋒', 炉: '爐', 驿: '驛', 钗: '釵', 涧: '澗', 墙: '牆',
  杨: '楊', 树: '樹', 雳: '靂', 满: '滿', 蛰: '蟄', 谷: '穀', 处: '處', 寒: '寒',
  龙: '龍', 马: '馬', 鸡: '雞', 猪: '豬', 运: '運', 节: '節', 气: '氣', 长: '長',
  钗_: '釵', 覆: '覆', 灯: '燈', 头: '頭', 钏: '釧', 桑: '桑', 柘: '柘', 溪: '溪',
  沙: '沙', 屋: '屋', 霹: '霹', 松: '松', 柏: '柏', 涧_: '澗', 城: '城', 腊: '臘',
  涧__: '澗', 华: '華', 盖: '蓋', 禄: '祿', 贵: '貴', 驿_: '驛', 阴: '陰', 阳: '陽',
  惊: '驚', 芒: '芒', 种: '種', 暑: '暑', 露: '露', 霜: '霜', 降: '降', 雪: '雪',
};

function toTraditional(str: string): string {
  return Array.from(str)
    .map((ch) => S2T_MAP[ch] || ch)
    .join('');
}

const TEN_GOD_EN: Record<string, string> = {
  比肩: 'Friend (Bi Jian)',
  劫財: 'Rob Wealth (Jie Cai)',
  食神: 'Eating God (Shi Shen)',
  傷官: 'Hurting Officer (Shang Guan)',
  偏財: 'Indirect Wealth (Pian Cai)',
  正財: 'Direct Wealth (Zheng Cai)',
  七殺: 'Seven Killings (Qi Sha)',
  正官: 'Direct Officer (Zheng Guan)',
  偏印: 'Indirect Resource (Pian Yin)',
  正印: 'Direct Resource (Zheng Yin)',
  日主: 'Day Master (Self)',
};

const LIFE_STAGE_EN: Record<string, string> = {
  長生: 'Growth', 沐浴: 'Bath', 冠帶: 'Crown', 臨官: 'Prosperity',
  帝旺: 'Peak', 衰: 'Decline', 病: 'Fatigue', 死: 'Stillness',
  墓: 'Vault', 絕: 'Void', 胎: 'Conception', 養: 'Nurture',
};

const ZODIAC_EN: Record<string, string> = {
  鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit', 龍: 'Dragon', 蛇: 'Snake',
  馬: 'Horse', 羊: 'Goat', 猴: 'Monkey', 雞: 'Rooster', 狗: 'Dog', 豬: 'Pig',
};

function computeTenGod(dayStem: string, targetStem: string): BilingualText {
  const dm = STEM_INFO[dayStem];
  const tg = STEM_INFO[targetStem];
  if (!dm || !tg) return { 'zh-TW': targetStem, en: targetStem };

  const samePolarity = dm.yinYang === tg.yinYang;
  let zh = '比肩';
  if (dm.element === tg.element) zh = samePolarity ? '比肩' : '劫財';
  else if (ELEMENT_CYCLE_GEN[dm.element] === tg.element) zh = samePolarity ? '食神' : '傷官';
  else if (ELEMENT_CYCLE_CTRL[dm.element] === tg.element) zh = samePolarity ? '偏財' : '正財';
  else if (ELEMENT_CONTROLLED_BY[dm.element] === tg.element) zh = samePolarity ? '七殺' : '正官';
  else if (ELEMENT_GENERATED_BY[dm.element] === tg.element) zh = samePolarity ? '偏印' : '正印';

  return { 'zh-TW': zh, en: TEN_GOD_EN[zh] || zh };
}

function computeShenSha(dayStem: string, yearBranch: string, dayBranch: string, allBranches: string[]): BilingualText[] {
  const stars: BilingualText[] = [];
  // 天乙貴人 (Nobleman)
  const noblemanMap: Record<string, string[]> = {
    甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
    乙: ['子', '申'], 己: ['子', '申'],
    丙: ['亥', '酉'], 丁: ['亥', '酉'],
    壬: ['卯', '巳'], 癸: ['卯', '巳'],
    辛: ['寅', '午'],
  };
  if ((noblemanMap[dayStem] || []).some((b) => allBranches.includes(b))) {
    stars.push({ 'zh-TW': '天乙貴人（逢凶化吉・關鍵時刻得貴人提攜）', en: 'Heavenly Nobleman (Key Mentors & Protection)' });
  }
  // 文昌貴人 (Academic / Intellect Star)
  const wenchangMap: Record<string, string> = {
    甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯',
  };
  if (allBranches.includes(wenchangMap[dayStem])) {
    stars.push({ 'zh-TW': '文昌星（才智出眾・利於學習創作與專業聲望）', en: 'Academic Star (Literary & Analytical Brilliance)' });
  }
  // 驛馬 (Traveling Horse)
  const yimaMap: Record<string, string> = {
    申: '寅', 子: '寅', 辰: '寅',
    寅: '申', 午: '申', 戌: '申',
    巳: '亥', 酉: '亥', 丑: '亥',
    亥: '巳', 卯: '巳', 未: '巳',
  };
  if (allBranches.includes(yimaMap[yearBranch]) || allBranches.includes(yimaMap[dayBranch])) {
    stars.push({ 'zh-TW': '驛馬星（動中生財・利於跨城跨國發展與變動機遇）', en: 'Sky Horse (Prosperity via Mobility & Global Reach)' });
  }
  // 桃花 (Peach Blossom)
  const taohuaMap: Record<string, string> = {
    申: '酉', 子: '酉', 辰: '酉',
    寅: '卯', 午: '卯', 戌: '卯',
    巳: '午', 酉: '午', 丑: '午',
    亥: '子', 卯: '子', 未: '子',
  };
  if (allBranches.includes(taohuaMap[yearBranch]) || allBranches.includes(taohuaMap[dayBranch])) {
    stars.push({ 'zh-TW': '桃花星（人緣魅力佳・利於公關藝術與情感磁場）', en: 'Peach Blossom (Charisma, Aesthetics & Appeal)' });
  }
  // 華蓋 (Canopy — Spiritual & Artistic Depth)
  const huagaiMap: Record<string, string> = {
    申: '辰', 子: '辰', 辰: '辰',
    寅: '戌', 午: '戌', 戌: '戌',
    巳: '丑', 酉: '丑', 丑: '丑',
    亥: '未', 卯: '未', 未: '未',
  };
  if (allBranches.includes(huagaiMap[yearBranch]) || allBranches.includes(huagaiMap[dayBranch])) {
    stars.push({ 'zh-TW': '華蓋星（高階哲思與靈性天賦・擅長獨立深耕專業）', en: 'Canopy Star (Philosophical Depth & Independent Mastery)' });
  }
  return stars;
}

const ELEMENT_ZH: Record<Element5, string> = {
  Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水',
};

export function calculateBaZi(
  trueSolarDate: Date,
  gender: Gender,
  ziHourRule: ZiHourRule,
  targetYear: number
): BaZiResult {
  const y = trueSolarDate.getUTCFullYear();
  const m = trueSolarDate.getUTCMonth() + 1;
  const d = trueSolarDate.getUTCDate();
  const h = trueSolarDate.getUTCHours();
  const min = trueSolarDate.getUTCMinutes();
  const sec = trueSolarDate.getUTCSeconds();

  const solar = Solar.fromYmdHms(y, m, d, h, min, sec);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  // sect = 2: 23:00-23:59 keeps current day pillar (晚子時 split rule)
  // sect = 1: 23:00-23:59 advances to next day pillar
  ec.setSect(ziHourRule === 'split' ? 2 : 1);

  const dayStem = ec.getDayGan();
  const dayInfo = STEM_INFO[dayStem];

  const buildPillar = (
    label: BilingualText,
    stem: string,
    branch: string,
    rawTenGod: string,
    hideStems: string[],
    rawNaYin: string,
    rawDiShi: string
  ): BaZiPillar => {
    const tenGodZh = rawTenGod === '日主' ? '日主' : toTraditional(rawTenGod);
    const naYinZh = toTraditional(rawNaYin);
    const diShiZh = toTraditional(rawDiShi);
    return {
      label,
      stem,
      branch,
      stemElement: STEM_INFO[stem].element,
      branchElement: BRANCH_ELEMENT[branch],
      stemYinYang: STEM_INFO[stem].yinYang,
      tenGod: { 'zh-TW': tenGodZh, en: TEN_GOD_EN[tenGodZh] || tenGodZh },
      hiddenStems: hideStems.map((hs) => ({
        stem: hs,
        element: STEM_INFO[hs].element,
        tenGod: computeTenGod(dayStem, hs),
      })),
      naYin: { 'zh-TW': naYinZh, en: naYinZh },
      lifeStage: { 'zh-TW': diShiZh, en: LIFE_STAGE_EN[diShiZh] || diShiZh },
    };
  };

  const yearPillar = buildPillar(
    { 'zh-TW': '年柱（祖蔭根基）', en: 'Year Pillar (Roots)' },
    ec.getYearGan(),
    ec.getYearZhi(),
    ec.getYearShiShenGan(),
    ec.getYearHideGan(),
    ec.getYearNaYin(),
    ec.getYearDiShi()
  );
  const monthPillar = buildPillar(
    { 'zh-TW': '月柱（事業門戶）', en: 'Month Pillar (Career)' },
    ec.getMonthGan(),
    ec.getMonthZhi(),
    ec.getMonthShiShenGan(),
    ec.getMonthHideGan(),
    ec.getMonthNaYin(),
    ec.getMonthDiShi()
  );
  const dayPillar = buildPillar(
    { 'zh-TW': '日柱（命主核心）', en: 'Day Pillar (Self & Spouse)' },
    ec.getDayGan(),
    ec.getDayZhi(),
    '日主',
    ec.getDayHideGan(),
    ec.getDayNaYin(),
    ec.getDayDiShi()
  );
  const hourPillar = buildPillar(
    { 'zh-TW': '時柱（願景晚運）', en: 'Hour Pillar (Legacy)' },
    ec.getTimeGan(),
    ec.getTimeZhi(),
    ec.getTimeShiShenGan(),
    ec.getTimeHideGan(),
    ec.getTimeNaYin(),
    ec.getTimeDiShi()
  );

  // Weighted Five Elements scoring (Month Branch 月令 carries decisive seasonal weight 2.6x)
  const rawWeights: Record<Element5, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const addWeight = (el: Element5, w: number) => {
    rawWeights[el] += w;
  };
  addWeight(yearPillar.stemElement, 1.0);
  addWeight(monthPillar.stemElement, 1.2);
  addWeight(dayPillar.stemElement, 1.2);
  addWeight(hourPillar.stemElement, 1.0);
  addWeight(yearPillar.branchElement, 1.2);
  addWeight(monthPillar.branchElement, 2.6); // 月令最重
  addWeight(dayPillar.branchElement, 1.6);
  addWeight(hourPillar.branchElement, 1.2);

  const totalW = Object.values(rawWeights).reduce((a, b) => a + b, 0);
  const fiveElements: Record<Element5, number> = {
    Wood: Math.round((rawWeights.Wood / totalW) * 100),
    Fire: Math.round((rawWeights.Fire / totalW) * 100),
    Earth: Math.round((rawWeights.Earth / totalW) * 100),
    Metal: Math.round((rawWeights.Metal / totalW) * 100),
    Water: 0,
  };
  fiveElements.Water = Math.max(0, 100 - (fiveElements.Wood + fiveElements.Fire + fiveElements.Earth + fiveElements.Metal));

  // Day Master Strength (得令 + 得地 + 得勢)
  const selfEl = dayInfo.element;
  const resourceEl = ELEMENT_GENERATED_BY[selfEl];
  const outputEl = ELEMENT_CYCLE_GEN[selfEl];
  const wealthEl = ELEMENT_CYCLE_CTRL[selfEl];
  const officerEl = ELEMENT_CONTROLLED_BY[selfEl];

  const supportPct = fiveElements[selfEl] + fiveElements[resourceEl];
  const strengthScore = Math.min(95, Math.max(12, Math.round(supportPct)));

  let strengthLabel: BilingualText;
  let favorableElements: Element5[];
  let unfavorableElements: Element5[];

  if (strengthScore >= 56) {
    strengthLabel = { 'zh-TW': '身強（能量充沛・喜洩耗剋）', en: 'Strong Day Master (High Vital Force · Thrives on Expression & Wealth)' };
    favorableElements = [outputEl, wealthEl, officerEl];
    unfavorableElements = [resourceEl, selfEl];
  } else if (strengthScore <= 40) {
    strengthLabel = { 'zh-TW': '身弱（靈動敏銳・喜生扶印比）', en: 'Delicate Day Master (Receptive · Thrives on Resource & Support)' };
    favorableElements = [resourceEl, selfEl];
    unfavorableElements = [officerEl, wealthEl, outputEl];
  } else {
    strengthLabel = { 'zh-TW': '中和偏衡（氣場穩健・順歲運調候）', en: 'Balanced Day Master (Harmonious · Adapts Well Across Cycles)' };
    favorableElements = [outputEl, wealthEl];
    unfavorableElements = [officerEl];
  }

  // Da Yun (大運): gender 1=male, 0=female
  const yun = ec.getYun(gender === 'male' ? 1 : 0);
  const rawDaYun = yun.getDaYun(9).slice(1, 9);
  const daYun: DaYunCycle[] = rawDaYun.map((dy) => {
    const gz = dy.getGanZhi();
    const stem = gz.slice(0, 1);
    const branch = gz.slice(1, 2);
    const startYear = dy.getStartYear();
    const endYear = dy.getEndYear();
    const sEl = STEM_INFO[stem]?.element || 'Earth';
    const bEl = BRANCH_ELEMENT[branch] || 'Earth';
    const dyTenGod = computeTenGod(dayStem, stem);
    const favCount = (favorableElements.includes(sEl) ? 1 : 0) + (favorableElements.includes(bEl) ? 1 : 0);
    const rating: DaYunCycle['rating'] =
      favCount === 2 ? 'peak' : favCount === 1 ? 'favorable' : unfavorableElements.includes(bEl) ? 'tempering' : 'balanced';
    const commentary: BilingualText =
      rating === 'peak'
        ? {
            'zh-TW': `干支雙補喜用（${dyTenGod['zh-TW']}運），為人生黃金飛躍十年，宜大膽擴張事業版圖與資產布局。`,
            en: `Both stem & branch activate favorable elements (${dyTenGod.en} decade): prime golden expansion decade.`,
          }
        : rating === 'favorable'
        ? {
            'zh-TW': `喜用透顯（${dyTenGod['zh-TW']}運），貴人與機會穩定上行，適合累積核心專業與品牌地位。`,
            en: `Favorable elemental support (${dyTenGod.en} decade): steady upward trajectory with reliable mentorship.`,
          }
        : rating === 'tempering'
        ? {
            'zh-TW': `考驗淬鍊期（${dyTenGod['zh-TW']}運），忌躁進槓桿，專注深耕內功與穩健現金流將化壓力為底氣。`,
            en: `Forging & refinement decade (${dyTenGod.en}): prioritize risk control, skill depth, and steady reserves.`,
          }
        : {
            'zh-TW': `平穩累積期（${dyTenGod['zh-TW']}運），以穩中求進為主軸，適合建立長遠制度與家庭根基。`,
            en: `Balanced consolidation decade (${dyTenGod.en}): ideal for building durable systems and life foundations.`,
          };

    return {
      startAge: dy.getStartAge(),
      endAge: dy.getEndAge(),
      startYear,
      endYear,
      stem,
      branch,
      element: sEl,
      isCurrent: targetYear >= startYear && targetYear <= endYear,
      tenGodLabel: dyTenGod,
      rating,
      commentary,
    };
  });

  const geJu = deriveBaZiGeJu(monthPillar.tenGod['zh-TW'], strengthScore);
  const suitableIndustries = favorableElements
    .slice(0, 2)
    .flatMap((el) => FIVE_ELEMENT_INDUSTRIES[el])
    .slice(0, 6);

  // Target Year Liu Nian (流年)
  const targetSolar = Solar.fromYmd(targetYear, 6, 15);
  const targetLunar = targetSolar.getLunar();
  const annualStem = targetLunar.getYearGanExact();
  const annualBranch = targetLunar.getYearZhiExact();
  const annualStemEl = STEM_INFO[annualStem].element;
  const annualBranchEl = BRANCH_ELEMENT[annualBranch];
  const isFav = favorableElements.includes(annualStemEl) || favorableElements.includes(annualBranchEl);
  const annualTenGod = computeTenGod(dayStem, annualStem);
  const branchDynamics = detectBranchDynamics(annualBranch, [
    { pillarZh: '年支', pillarEn: 'Year Branch', branch: yearPillar.branch },
    { pillarZh: '月支', pillarEn: 'Month Branch', branch: monthPillar.branch },
    { pillarZh: '日支（夫妻／內在宮）', pillarEn: 'Day Branch (Self/Spouse)', branch: dayPillar.branch },
    { pillarZh: '時支（事業晚運宮）', pillarEn: 'Hour Branch (Legacy)', branch: hourPillar.branch },
  ]);

  const annualInteraction: BilingualText = isFav
    ? {
        'zh-TW': `${targetYear} ${annualStem}${annualBranch}年引動喜用五行（${annualTenGod['zh-TW']}年），順勢展開事業與資源升級。`,
        en: `${targetYear} (${annualStem}${annualBranch}) activates your favorable ${annualStemEl}/${annualBranchEl} elements (${annualTenGod.en} year), favoring decisive expansion.`,
      }
    : {
        'zh-TW': `${targetYear} ${annualStem}${annualBranch}年為「${annualTenGod['zh-TW']}」磨礪年，宜以穩健風控與深耕專業化壓力為成長。`,
        en: `${targetYear} (${annualStem}${annualBranch}) brings a ${annualTenGod.en} refinement cycle—focus on discipline, risk control, and deepening core craft.`,
      };

  // Solar terms
  const prevJQ = lunar.getPrevJieQi(true);
  const nextJQ = lunar.getNextJieQi(true);
  const prevJqSolar = prevJQ.getSolar();
  const prevJqMs = Date.UTC(prevJqSolar.getYear(), prevJqSolar.getMonth() - 1, prevJqSolar.getDay());
  const curMs = Date.UTC(y, m - 1, d);
  const daysSinceTerm = Math.max(0, Math.round((curMs - prevJqMs) / 86400000));

  const zodiacZh = toTraditional(lunar.getYearShengXiaoExact());
  const lunarDateStr = toTraditional(
    `${lunar.getYearInGanZhiExact()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}時`
  );

  const shenSha = computeShenSha(dayStem, yearPillar.branch, dayPillar.branch, [
    yearPillar.branch,
    monthPillar.branch,
    dayPillar.branch,
    hourPillar.branch,
  ]);

  const favZh = favorableElements.map((e) => ELEMENT_ZH[e]).join('、');
  const unfavZh = unfavorableElements.map((e) => ELEMENT_ZH[e]).join('、');
  const currentDaYun = daYun.find((d) => d.isCurrent);

  const deepNarrative: BilingualText = {
    'zh-TW': `【命局總斷】此造生於「${toTraditional(prevJQ.getName())}」節氣後第 ${daysSinceTerm} 日，日主為${dayStem}${ELEMENT_ZH[selfEl]}，屬於「${geJu.name['zh-TW']}」。${geJu.description['zh-TW']} 五行氣勢經月令加權評估為「${strengthLabel['zh-TW']}」（強度 ${strengthScore}/100），取「${favZh}」為核心喜用神以調候通關，忌見過旺之「${unfavZh}」。${currentDaYun ? `目前正行「${currentDaYun.stem}${currentDaYun.branch}（${currentDaYun.tenGodLabel['zh-TW']}）」十年大運（${currentDaYun.startYear}–${currentDaYun.endYear}），${currentDaYun.commentary['zh-TW']}` : ''} ${targetYear} 年流年「${annualStem}${annualBranch}」與命盤互動：${branchDynamics[0]['zh-TW']}`,
    en: `[Master BaZi Diagnosis] Born ${daysSinceTerm} day(s) after Solar Term ${toTraditional(prevJQ.getName())}, your Day Master is ${dayStem} (${dayInfo.yinYang} ${selfEl}), forming the ${geJu.name.en}. ${geJu.description.en} Weighted seasonal strength scores ${strengthScore}/100, selecting ${favorableElements.join(' & ')} as Favorable Elements while moderating excess ${unfavorableElements.join('/')}. ${currentDaYun ? `You are currently in your ${currentDaYun.stem}${currentDaYun.branch} (${currentDaYun.tenGodLabel.en}) 10-year Da Yun (${currentDaYun.startYear}–${currentDaYun.endYear}): ${currentDaYun.commentary.en}` : ''} In ${targetYear} (${annualStem}${annualBranch}): ${branchDynamics[0].en}`,
  };

  return {
    lunarDateStr,
    zodiac: { 'zh-TW': zodiacZh, en: ZODIAC_EN[zodiacZh] || zodiacZh },
    solarTerm: {
      current: { 'zh-TW': toTraditional(prevJQ.getName()), en: toTraditional(prevJQ.getName()) },
      next: { 'zh-TW': toTraditional(nextJQ.getName()), en: toTraditional(nextJQ.getName()) },
      daysSinceTerm,
    },
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    dayMaster: {
      stem: dayStem,
      element: dayInfo.element,
      yinYang: dayInfo.yinYang,
      strengthScore,
      strengthLabel,
      archetype: dayInfo.archetype,
    },
    geJu,
    fiveElements,
    favorableElements,
    unfavorableElements,
    suitableIndustries,
    daYun,
    annualPillar: {
      year: targetYear,
      stem: annualStem,
      branch: annualBranch,
      interaction: annualInteraction,
      branchDynamics,
    },
    shenSha,
    deepNarrative,
    summary: {
      'zh-TW': `真太陽時四柱為「${yearPillar.stem}${yearPillar.branch}・${monthPillar.stem}${monthPillar.branch}・${dayPillar.stem}${dayPillar.branch}・${hourPillar.stem}${hourPillar.branch}」，格局屬「${geJu.name['zh-TW']}」，日主${dayStem}${ELEMENT_ZH[selfEl]}（${strengthLabel['zh-TW']}），喜用五行「${favZh}」。${annualInteraction['zh-TW']}`,
      en: `True Solar Four Pillars: ${yearPillar.stem}${yearPillar.branch} · ${monthPillar.stem}${monthPillar.branch} · ${dayPillar.stem}${dayPillar.branch} · ${hourPillar.stem}${hourPillar.branch} (${geJu.name.en}). Day Master is ${dayStem} (${dayInfo.yinYang} ${selfEl}, ${strengthScore}% strength); favorable elements: ${favorableElements.join(', ')}. ${annualInteraction.en}`,
    },
  };
}
