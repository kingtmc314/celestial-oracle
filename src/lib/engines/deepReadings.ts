import { Solar } from 'lunar-typescript';
import {
  AngelOracleResult,
  AstroDiceResult,
  AstrologyResult,
  AuspiciousDatesResult,
  BaZiResult,
  BilingualText,
  BoneWeightResult,
  CenterDeepNote,
  CenterId,
  ChakraResult,
  CurrentDimensionDiagnosis,
  CurrentRealityInput,
  CurrentStateDiagnosis,
  DaLiuRenResult,
  DirectQuestionVerdict,
  EnneagramAkashicResult,
  FengShuiResult,
  FocusArea,
  FourQuadrantStrategy,
  GeneKeysResult,
  HeCanDivergenceItem,
  HeluoMeihuaResult,
  HumanDesignResult,
  IChingResult,
  KabbalahResult,
  LenormandResult,
  LuckyBlueprint,
  MasterDigest,
  MayanResult,
  MonthlyForecastItem,
  NameologyResult,
  NumerologyResult,
  PalmistryFaceResult,
  PartnerInput,
  PlanetDeepInsight,
  QiMenResult,
  QuarterlyStrategy,
  RunesResult,
  SanShiExtendedResult,
  SchoolIndexItem,
  SynastryResult,
  TarotResult,
  TiebanResult,
  TriPillarRollupRow,
  VedicResult,
  WesternPredictiveResult,
  ZiWeiPalace,
  ZiWeiPalaceDeepNote,
  ZiWeiResult,
} from '../types';
import { getTropicalLongitude } from './astronomy';
import { calculateMayan } from './mayan';
import { calculateNumerology } from './numerology';

type Element5 = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

const EL_ZH: Record<Element5, string> = {
  Wood: '木',
  Fire: '火',
  Earth: '土',
  Metal: '金',
  Water: '水',
};

const STEM_EL: Record<string, Element5> = {
  甲: 'Wood', 乙: 'Wood', 丙: 'Fire', 丁: 'Fire', 戊: 'Earth',
  己: 'Earth', 庚: 'Metal', 辛: 'Metal', 壬: 'Water', 癸: 'Water',
};
const BRANCH_EL: Record<string, Element5> = {
  寅: 'Wood', 卯: 'Wood', 巳: 'Fire', 午: 'Fire', 辰: 'Earth', 戌: 'Earth',
  丑: 'Earth', 未: 'Earth', 申: 'Metal', 酉: 'Metal', 亥: 'Water', 子: 'Water',
};

// 1. BaZi Ge Ju (格局), Branch Clashes/Combines (刑沖合害), Industries & 12-Month Forecast
export const FIVE_ELEMENT_INDUSTRIES: Record<Element5, BilingualText[]> = {
  Wood: [
    { 'zh-TW': '教育培訓、出版媒體、文化內容與知識品牌', en: 'Education, Publishing, Media & Knowledge Brands' },
    { 'zh-TW': '生技醫療、健康營養、永續綠能與身心療癒', en: 'Biotech, Wellness, Sustainability & Holistic Care' },
    { 'zh-TW': '設計美學、建築園林、時尚品牌與文創策展', en: 'Design, Architecture, Fashion & Creative Curation' },
  ],
  Fire: [
    { 'zh-TW': 'AI 科技、能源光電、互聯網平台與數位行銷', en: 'AI Tech, Clean Energy, Digital Platforms & Marketing' },
    { 'zh-TW': '演藝傳播、自媒體影響力、公關活動與高端餐飲', en: 'Media Influence, PR, Entertainment & Hospitality' },
    { 'zh-TW': '心理諮詢、美業形象與創意視覺科技', en: 'Coaching, Beauty Aesthetics & Visual Innovation' },
  ],
  Earth: [
    { 'zh-TW': '房地產建築、資產管理、信託顧問與供應鏈平台', en: 'Real Estate, Asset Stewardship, Trusts & Supply Chain' },
    { 'zh-TW': '企業管理、人力資源、營運系統建構與倉儲物流', en: 'Operations, HR Architecture, Enterprise Consulting' },
    { 'zh-TW': '農業生鮮、珠寶礦產、精品收藏與基礎設施', en: 'Agri-Tech, Fine Collectibles & Infrastructure' },
  ],
  Metal: [
    { 'zh-TW': '金融投資、量化交易、法務合規與會計審計', en: 'Finance, Quantitative Investing, Law & Audit' },
    { 'zh-TW': '硬體工程、半導體精密製造、機器人與航太汽車', en: 'Semiconductors, Precision Engineering, Robotics & Auto' },
    { 'zh-TW': '企業併購、高階策略顧問與資安架構', en: 'M&A Strategy, Executive Advisory & Cybersecurity' },
  ],
  Water: [
    { 'zh-TW': '跨境電商、國際貿易、旅遊航空與全球流通產業', en: 'Cross-Border Commerce, Global Trade & Mobility' },
    { 'zh-TW': '數據分析、資訊流軟體、社群網路與策略研究', en: 'Data Analytics, Software Networks & Strategic Research' },
    { 'zh-TW': '飲品酒水、物流配送、流動資本與藝術創作', en: 'Beverage Craft, Logistics, Venture Capital & Fluid Arts' },
  ],
};

export function detectBranchDynamics(
  targetBranch: string,
  natalBranches: { pillarZh: string; pillarEn: string; branch: string }[]
): BilingualText[] {
  const clashes: Record<string, string> = {
    子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
    卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
  };
  const sixCombines: Record<string, string> = {
    子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
    辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
  };
  const harms: Record<string, string> = {
    子: '未', 未: '子', 丑: '午', 午: '丑', 寅: '巳', 巳: '寅',
    卯: '辰', 辰: '卯', 申: '亥', 亥: '申', 酉: '戌', 戌: '酉',
  };

  const notes: BilingualText[] = [];
  for (const nb of natalBranches) {
    if (nb.branch === targetBranch) {
      notes.push({
        'zh-TW': `流年地支「${targetBranch}」與本命${nb.pillarZh}「${nb.branch}」伏吟（值太歲／主題重現）：該宮位議題放大，宜主動升級而非原地反覆。`,
        en: `Annual branch ${targetBranch} resonates directly with natal ${nb.pillarEn} (${nb.branch}): core themes amplify—proactive renewal beats repetition.`,
      });
    } else if (clashes[targetBranch] === nb.branch) {
      notes.push({
        'zh-TW': `流年「${targetBranch}」與${nb.pillarZh}「${nb.branch}」相沖（沖動變革）：代表環境洗牌、遷移轉職或關係重大突破，宜順勢革新、忌情緒硬碰。`,
        en: `Annual ${targetBranch} clashes natal ${nb.pillarEn} (${nb.branch}): dynamic pivot, relocation, or structural breakthrough—embrace conscious change.`,
      });
    } else if (sixCombines[targetBranch] === nb.branch) {
      notes.push({
        'zh-TW': `流年「${targetBranch}」與${nb.pillarZh}「${nb.branch}」六合（貴人合局）：利於簽約結盟、情感升溫與跨界整合資源。`,
        en: `Annual ${targetBranch} forms a Six-Harmony Combine with natal ${nb.pillarEn} (${nb.branch}): smooth alliances, deals, and relationship warmth.`,
      });
    } else if (harms[targetBranch] === nb.branch) {
      notes.push({
        'zh-TW': `流年「${targetBranch}」與${nb.pillarZh}「${nb.branch}」相穿（細微摩擦）：留意細節溝通、合約條款與小人誤會，白紙黑字即可化解。`,
        en: `Annual ${targetBranch} touches natal ${nb.pillarEn} (${nb.branch}) with subtle friction: clarify written expectations and guard against misunderstandings.`,
      });
    }
  }
  if (notes.length === 0) {
    notes.push({
      'zh-TW': `流年地支「${targetBranch}」與本命四柱地支無重大刑沖，屬於平順可控、可照自身節奏穩健推進的年份。`,
      en: `Annual branch ${targetBranch} shows no severe natal clashes—a steady, controllable year for executing your own strategic roadmap.`,
    });
  }
  return notes;
}

export function deriveBaZiGeJu(monthTenGodZh: string, dayStrength: number): { name: BilingualText; description: BilingualText } {
  const map: Record<string, { zh: string; en: string; descZh: string; descEn: string }> = {
    正官: {
      zh: '正官格（名望管理與制度棟樑）',
      en: 'Direct Officer Structure (Executive Integrity)',
      descZh: '月令透顯正官，重視秩序、名譽與專業公信力，天生適合在大架構、管理決策、法政金融或建立高信譽個人品牌中脫穎而出。',
      descEn: 'Anchored by structured authority and reputation; naturally suited to executive leadership, trusted institutions, and high-credibility craft.',
    },
    七殺: {
      zh: '七殺格（破局開創與危機領袖）',
      en: 'Seven Killings Structure (Bold Reformer)',
      descZh: '具備極強決斷力、抗壓性與開疆拓土的魄力，愈在競爭激烈或改革轉型的賽道愈能激發王者潛能，宜以印星智慧或食神策略化殺為權。',
      descEn: 'Thrives under high-stakes transformation and bold competition; channeling fierce drive through strategic wisdom converts pressure into authority.',
    },
    正財: {
      zh: '正財格（穩健積累與價值實業）',
      en: 'Direct Wealth Structure (Value Builder)',
      descZh: '務實精準、重視現金流與可持續回報，擅長將專業能力轉化為穩定資產與長期商業系統，是靠複利累積大財的格局。',
      descEn: 'Grounded, fiscally disciplined, and compounding-focused; builds durable wealth through reliable systems and tangible value.',
    },
    偏財: {
      zh: '偏財格（商業嗅覺與跨界資本）',
      en: 'Indirect Wealth Structure (Opportunity Strategist)',
      descZh: '眼光宏觀、人脈靈活、擅長捕捉市場趨勢與資源槓桿，極具創業與投資敏銳度，關鍵在於建立風控護城河守住戰果。',
      descEn: 'Macro-visioned dealmaker with keen market timing and expansive networks; pairs entrepreneurial upside with disciplined risk management.',
    },
    食神: {
      zh: '食神格（才華變現與優雅福氣）',
      en: 'Eating God Structure (Refined Creator)',
      descZh: '思維溫潤且富創造力，兼具美感、品味與專業深度，擅長以原創內容、研發技術、顧問服務或美學品牌實現「食神生財」。',
      descEn: 'Creative, cultured, and deeply original; turns refined craft, IP, advisory mastery, or aesthetics into effortless prosperity.',
    },
    傷官: {
      zh: '傷官格（革新天才與突破框架）',
      en: 'Hurting Officer Structure (Visionary Disruptor)',
      descZh: '才氣縱橫、口才與洞察力超群，不甘平庸、擅長顛覆舊規則與引領創新，只要兼顧人情圓融與團隊協作即成跨時代人物。',
      descEn: 'Brilliant, outspoken, and fiercely innovative; excels at disrupting stale paradigms when paired with diplomatic emotional intelligence.',
    },
    正印: {
      zh: '正印格（智慧傳承與貴人守護）',
      en: 'Direct Resource Structure (Sage & Strategist)',
      descZh: '學習吸收力極強、德望與慈悲兼具，一生多得長輩、導師與體制貴人庇蔭，適合深度研究、策略幕僚、教育與身心療癒領域。',
      descEn: 'Deeply scholarly, protective, and well-mentored; flourishes in strategy, research, advisory, education, and holistic mastery.',
    },
    偏印: {
      zh: '偏印梟神格（直覺奇才與另類洞見）',
      en: 'Indirect Resource Structure (Esoteric Innovator)',
      descZh: '具備極高非線性直覺與冷門專精天賦，能看見常人忽略的底層規律，極適合前沿科技、玄學哲思、投資研判與小眾藍海市場。',
      descEn: 'Unconventional, intuitive specialist able to spot hidden patterns; excels in frontier tech, deep analytics, metaphysics, and niche mastery.',
    },
    比肩: {
      zh: '建祿格（獨立創業與白手興家）',
      en: 'Self-Established Structure (Autonomous Founder)',
      descZh: '自主意識與執行韌性極強，不靠依附他人、憑藉硬實力與同儕結盟打天下，最忌分散精力，聚焦核心賽道必成大器。',
      descEn: 'Self-reliant, resolute, and peer-driven; achieves standout mastery by focusing sheer grit onto one high-leverage arena.',
    },
    劫財: {
      zh: '月刃格（高能動員與資源整合）',
      en: 'Peak Blade Structure (High-Drive Mobilizer)',
      descZh: '執行爆發力與社交磁場驚人，適合帶領團隊攻堅與擴大市場規模，理財上宜採用制度化資產鎖定以防衝動破耗。',
      descEn: 'Magnetic, fiercely driven, and capable of rallying teams at scale; thrives when ambition is paired with structured capital governance.',
    },
  };
  const found = map[monthTenGodZh] || map['正官'];
  const balanceNoteZh =
    dayStrength >= 56
      ? '配合身強特質，適合主動開拓、承接大任與以輸出變現。'
      : dayStrength <= 40
      ? '配合身弱特質，最適合借力優質平台、名師團隊與精準借勢。'
      : '命局中和平衡，進可攻退可守，對大運流年適應力極強。';
  const balanceNoteEn =
    dayStrength >= 56
      ? 'Paired with a strong Day Master, bold initiative and value output maximize results.'
      : dayStrength <= 40
      ? 'Paired with a receptive Day Master, elite platforms, mentors, and smart leverage multiply success.'
      : 'Balanced vitality gives exceptional agility across both expansion and consolidation phases.';

  return {
    name: { 'zh-TW': found.zh, en: found.en },
    description: {
      'zh-TW': `${found.descZh} ${balanceNoteZh}`,
      en: `${found.descEn} ${balanceNoteEn}`,
    },
  };
}

// 2. Full 12-Month Forecast Engine for Target Year (逐月流月運勢詳批)
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_NAMES_ZH = [
  '1月 (小寒/大寒)', '2月 (立春/雨水)', '3月 (驚蟄/春分)', '4月 (清明/穀雨)',
  '5月 (立夏/小滿)', '6月 (芒種/夏至)', '7月 (小暑/大暑)', '8月 (立秋/處暑)',
  '9月 (白露/秋分)', '10月 (寒露/霜降)', '11月 (立冬/小雪)', '12月 (大雪/冬至)',
];

const STEM_GEN: Record<Element5, Element5> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const STEM_CTRL: Record<Element5, Element5> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };

function computeSimpleTenGod(dayStem: string, targetStem: string): BilingualText {
  const dmEl = STEM_EL[dayStem] || 'Wood';
  const tgEl = STEM_EL[targetStem] || 'Wood';
  const yangStems = new Set(['甲', '丙', '戊', '庚', '壬']);
  const samePol = yangStems.has(dayStem) === yangStems.has(targetStem);
  if (dmEl === tgEl) return samePol ? { 'zh-TW': '比肩', en: 'Friend' } : { 'zh-TW': '劫財', en: 'Rob Wealth' };
  if (STEM_GEN[dmEl] === tgEl) return samePol ? { 'zh-TW': '食神', en: 'Eating God' } : { 'zh-TW': '傷官', en: 'Hurting Officer' };
  if (STEM_CTRL[dmEl] === tgEl) return samePol ? { 'zh-TW': '偏財', en: 'Indirect Wealth' } : { 'zh-TW': '正財', en: 'Direct Wealth' };
  if (STEM_CTRL[tgEl] === dmEl) return samePol ? { 'zh-TW': '七殺', en: 'Seven Killings' } : { 'zh-TW': '正官', en: 'Direct Officer' };
  return samePol ? { 'zh-TW': '偏印', en: 'Indirect Resource' } : { 'zh-TW': '正印', en: 'Direct Resource' };
}

export function calculateMonthlyForecast(
  bazi: BaZiResult,
  numerology: NumerologyResult,
  targetYear: number
): MonthlyForecastItem[] {
  const items: MonthlyForecastItem[] = [];
  const favSet = new Set(bazi.favorableElements);
  const unfavSet = new Set(bazi.unfavorableElements);
  const dayStem = bazi.dayMaster.stem;

  for (let m = 1; m <= 12; m++) {
    // Mid-month (15th) securely falls inside the corresponding solar term month
    const solar = Solar.fromYmd(targetYear, m, 15);
    const lunar = solar.getLunar();
    const ganZhi = lunar.getMonthInGanZhiExact();
    const mStem = ganZhi.slice(0, 1);
    const mBranch = ganZhi.slice(1, 2);
    const sEl = STEM_EL[mStem] || 'Earth';
    const bEl = BRANCH_EL[mBranch] || 'Earth';
    const tenGod = computeSimpleTenGod(dayStem, mStem);

    // Personal Month Number (1..9)
    let pm = numerology.personalYear + m;
    while (pm > 9) pm = String(pm).split('').reduce((a, b) => a + Number(b), 0);

    // Deterministic fortune scoring combining BaZi Five Elements + Monthly Branch Clash/Combine + Personal Month
    let score = 68;
    if (favSet.has(sEl)) score += 10;
    if (favSet.has(bEl)) score += 13;
    if (unfavSet.has(sEl)) score -= 7;
    if (unfavSet.has(bEl)) score -= 9;
    if ([1, 3, 5, 8].includes(pm)) score += 5;
    if (pm === 7 || pm === 9) score -= 2;

    // Bonus/penalty if month branch harmonizes or clashes natal Day Branch
    const clashes: Record<string, string> = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };
    const combines: Record<string, string> = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
    if (combines[mBranch] === bazi.pillars.day.branch) score += 6;
    if (clashes[mBranch] === bazi.pillars.day.branch) score -= 8;

    score = Math.max(48, Math.min(97, score));
    const tier: MonthlyForecastItem['tier'] =
      score >= 86 ? 'peak' : score >= 74 ? 'favorable' : score >= 62 ? 'steady' : 'caution';

    const focusMap: Record<string, BilingualText> = {
      正財: { 'zh-TW': '正財收成・業績簽單', en: 'Cashflow & Deals' },
      偏財: { 'zh-TW': '偏財機會・人脈變現', en: 'Opportunity & Networking' },
      正官: { 'zh-TW': '職權晉升・名聲建立', en: 'Authority & Recognition' },
      七殺: { 'zh-TW': '破局攻堅・果斷轉型', en: 'Bold Breakthrough' },
      食神: { 'zh-TW': '創意輸出・口碑擴散', en: 'Creative Output & Flow' },
      傷官: { 'zh-TW': '創新展示・突破舊框', en: 'Innovation & Visibility' },
      正印: { 'zh-TW': '貴人提攜・進修蓄能', en: 'Mentors & Recharge' },
      偏印: { 'zh-TW': '策略洞察・深度研究', en: 'Strategy & Research' },
      比肩: { 'zh-TW': '同儕合作・獨立開拓', en: 'Peer Alliance & Drive' },
      劫財: { 'zh-TW': '資源整合・防範開銷', en: 'Scale & Budget Control' },
    };
    const focusDomain = focusMap[tenGod['zh-TW']] || { 'zh-TW': '穩健校準', en: 'Steady Calibration' };

    const highlights: BilingualText =
      tier === 'peak'
        ? {
            'zh-TW': `流月「${ganZhi}」高度生旺喜用五行（${tenGod['zh-TW']}主事 × 個人流月 ${pm}），屬於年度黃金爆發窗，宜啟動重大專案、談判升遷或落實關鍵投資。`,
            en: `${ganZhi} month strongly activates favorable elements (${tenGod.en} × Personal Month ${pm}): prime peak window for launches, negotiations, and bold execution.`,
          }
        : tier === 'favorable'
        ? {
            'zh-TW': `流月「${ganZhi}」（${tenGod['zh-TW']} × 流月數 ${pm}）氣場順暢，貴人助力與成果能見度雙雙提升，適合推進合作與擴大影響力。`,
            en: `${ganZhi} (${tenGod.en} × Personal Month ${pm}) delivers smooth momentum—strong visibility, supportive allies, and steady harvest.`,
          }
        : tier === 'steady'
        ? {
            'zh-TW': `流月「${ganZhi}」（${tenGod['zh-TW']} × 流月數 ${pm}）能量平穩，適合打磨內部細節、優化現金流與深化重要關係。`,
            en: `${ganZhi} (${tenGod.en} × Personal Month ${pm}) favors steady execution, refining systems, and strengthening key relationships.`,
          }
        : {
            'zh-TW': `流月「${ganZhi}」（${tenGod['zh-TW']} × 流月數 ${pm}）五行壓力或日支波動較顯著，宜守不宜衝，聚焦風控、休養與細節覆核。`,
            en: `${ganZhi} (${tenGod.en} × Personal Month ${pm}) brings heavier elemental tension—prioritize risk control, rest, and contract double-checks.`,
          };

    const actionTip: BilingualText =
      tier === 'peak'
        ? { 'zh-TW': '果斷出擊：把最重要的一件事排在本月完成。', en: 'Act decisively: schedule your highest-leverage milestone this month.' }
        : tier === 'favorable'
        ? { 'zh-TW': '順勢放大：主動邀約關鍵夥伴並公開展現作品。', en: 'Ride the tailwind: pitch partners and showcase finished craft.' }
        : tier === 'steady'
        ? { 'zh-TW': '穩中求精：檢視進度表並累積長期複利資產。', en: 'Refine and consolidate: audit systems and build compounding habits.' }
        : { 'zh-TW': '以守為攻：延後高槓桿決定，保留體力與現金緩衝。', en: 'Protect reserves: defer high-leverage bets and prioritize recovery.' };

    items.push({
      monthIndex: m,
      monthLabel: { 'zh-TW': `${m}月`, en: MONTH_NAMES_EN[m - 1].slice(0, 3) },
      solarTermWindow: { 'zh-TW': MONTH_NAMES_ZH[m - 1], en: `${MONTH_NAMES_EN[m - 1]} ${targetYear}` },
      ganZhi,
      tenGod,
      personalMonthNum: pm,
      score,
      tier,
      focusDomain,
      highlights,
      actionTip,
    });
  }

  return items;
}

// 3. Zi Wei 14 Major Stars Deep Encyclopedia + 6 Key Palace Readings
const ZIWEI_14_STARS: Record<string, BilingualText> = {
  紫微: { 'zh-TW': '紫微（帝王星）：天生具備宏觀統御力、尊貴品味與解決複雜大局的氣場，宜掌舵核心決策，忌孤芳自賞。', en: 'Zi Wei (Emperor): Sovereign leadership, refined standards, and macro governance; thrives leading pivotal initiatives.' },
  天機: { 'zh-TW': '天機（智慧謀士）：思維迅捷、擅長系統策劃、企劃研發與跨界應變，最大優勢是腦力槓桿，須防過度思慮內耗。', en: 'Tian Ji (Strategist): Agile, inventive, analytical tactician; thrives in strategy and R&D when guarding against overthinking.' },
  太陽: { 'zh-TW': '太陽（博愛光輝）：熱誠大方、責任感與公眾影響力強，擅長舞台發聲、跨國事務與照亮團隊，須留意過勞付出。', en: 'Tai Yang (Sun): Radiant public influence, generosity, and global reach; balance tireless giving with healthy rest.' },
  武曲: { 'zh-TW': '武曲（剛毅正財星）：執行力果決、財商敏銳、重承諾與結果導向，極具金融商業與專業技術變現實力。', en: 'Wu Qu (Finance Star): Decisive execution, strong commercial instinct, and disciplined wealth building.' },
  天同: { 'zh-TW': '天同（福氣調和星）：氣質溫潤、具美感與人緣福報，善於享受生活品質與以柔克剛，遇適度挑戰更能激發大成就。', en: 'Tian Tong (Blessing): Harmonious, charismatic, aesthetically gifted; reaches peak stature when paired with clear ambition.' },
  廉貞: { 'zh-TW': '廉貞（次桃花與公關政治星）：極具個人魅力、藝術敏銳度與精準分寸感，擅長高端公關、科技精密領域與複雜局勢博弈。', en: 'Lian Zhen (Charisma & Precision): Magnetic diplomacy, aesthetic sharpness, and political savvy in complex arenas.' },
  天府: { 'zh-TW': '天府（南斗財庫星）：穩重寬厚、守成聚財能力一流，具備強大抗風險底氣與整合資源的長者風範。', en: 'Tian Fu (Treasury): Grounded, resilient stewardship and exceptional wealth preservation & resource management.' },
  太陰: { 'zh-TW': '太陰（溫柔富貴星）：細膩直覺、注重美學與長期穩健資產（地產／基金／品牌），擅長以靜制動累積深厚底蘊。', en: 'Tai Yin (Moon Treasury): Intuitive, aesthetically refined, and gifted at compounding quiet long-term wealth.' },
  貪狼: { 'zh-TW': '貪狼（第一桃花與多才慾望星）：社交磁場極強、多才多藝、敢於追求頂級目標，極具商業拓展、公關與玄學領悟力。', en: 'Tan Lang (Desire & Mastery): Magnetic networking, multi-talented ambition, and keen commercial & esoteric instinct.' },
  巨門: { 'zh-TW': '巨門（口才深研星）：分析犀利、語言說服力與挖掘真相能力出眾，極適合顧問、法律、教學、品牌定位與深度研究。', en: 'Ju Men (Orator & Analyst): Penetrating inquiry and persuasive communication; shines in law, consulting, media, and research.' },
  天相: { 'zh-TW': '天相（印星輔佐與美學平衡）：注重形象、公平正義與協調統整，天生適合扮演關鍵合夥人、高階主管或品牌門面。', en: 'Tian Xiang (Seal of Diplomacy): Poised, fair, aesthetically polished; excels as trusted executive partner and harmonizer.' },
  天梁: { 'zh-TW': '天梁（蔭星逢凶化吉）：自帶長者智慧與專業守護力，善於化解危機、制定規範，一生常有逢凶化吉的貴人運。', en: 'Tian Liang (Guardian Sage): Protective wisdom, crisis-resolution mastery, and lifelong grace in navigating storms.' },
  七殺: { 'zh-TW': '七殺（開疆將星）：獨立果敢、不怕艱險、行動爆發力極強，適合獨當一面開創新局或成為頂尖實戰專家。', en: 'Qi Sha (Vanguard General): Fearless, independent trailblazer who conquers tough frontiers through sheer decisive action.' },
  破軍: { 'zh-TW': '破軍（革新先鋒星）：極具創意破壞與從零到一的重構能量，人生常以大破大立實現層級躍遷，適合創新創業。', en: 'Po Jun (Pioneer Transformer): Radical reinvention and 0-to-1 creative power; unlocks breakthroughs via bold upgrades.' },
};

export function buildZiWeiDeepPalaces(palaces: ZiWeiPalace[]): ZiWeiPalaceDeepNote[] {
  const targetKeys = [
    { match: '命宮', label: { 'zh-TW': '命宮（本命核心與人生格局）', en: 'Soul Palace (Core Identity & Destiny)' }, contextZh: '決定你的本質性格、自我定位與面對世界的底層姿態。', contextEn: 'Governs your core temperament, innate charisma, and primary life stance.' },
    { match: '官祿', label: { 'zh-TW': '官祿宮（事業舞台與職涯路徑）', en: 'Career Palace (Vocation & Achievement)' }, contextZh: '揭示你最能發光的工作模式、職場競爭優勢與事業升遷密碼。', contextEn: 'Reveals your peak work mode, leadership edge, and advancement track.' },
    { match: '財帛', label: { 'zh-TW': '財帛宮（求財模式與財務格局）', en: 'Wealth Palace (Income & Cashflow)' }, contextZh: '反映你賺錢的天然方式、理財習慣與現金流放大引擎。', contextEn: 'Shows your natural earning mechanism, financial rhythm, and wealth engine.' },
    { match: '夫妻', label: { 'zh-TW': '夫妻宮（感情模式與伴侶特質）', en: 'Spouse Palace (Love & Commitment)' }, contextZh: '呈現你心儀的對象氣質、親密互動課題與長期合夥默契。', contextEn: 'Illuminates partner archetypes, intimacy dynamics, and long-term bonding.' },
    { match: '遷移', label: { 'zh-TW': '遷移宮（外緣貴人與異地發展）', en: 'Travel Palace (External Allies & Reach)' }, contextZh: '決定出外打拚、跨國跨界發展的第一印象與外部貴人磁場。', contextEn: 'Governs first impressions, global mobility, and external mentor support.' },
    { match: '福德', label: { 'zh-TW': '福德宮（精神享福與潛意識富足）', en: 'Fortune Palace (Inner Peace & Subconscious)' }, contextZh: '反映內在幸福感、晚年享福層次與隱藏的潛意識財庫能量。', contextEn: 'Reflects emotional fulfillment, spiritual reserve, and unseen fortune.' },
  ];

  const out: ZiWeiPalaceDeepNote[] = [];
  for (const tk of targetKeys) {
    const p = palaces.find((x) => x.nameZh === tk.match);
    if (!p) continue;
    const starNamesZh = p.majorStars.map((s) => `${s.nameZh}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`).join('・');
    const starNamesEn = p.majorStars.map((s) => s.nameEn).join(' + ');

    const starNotesZh =
      p.majorStars.length > 0
        ? p.majorStars.map((s) => ZIWEI_14_STARS[s.nameZh]?.['zh-TW'] || `${s.nameZh}坐守本宮。`).join(' ')
        : '此宮為空宮，靈活度與可塑性極高，實務上「借對宮主星」為用，代表此領域會隨環境與合作夥伴產生高度彈性與跨界突破。';
    const starNotesEn =
      p.majorStars.length > 0
        ? p.majorStars.map((s) => ZIWEI_14_STARS[s.nameZh]?.en || `${s.nameEn} governs this palace.`).join(' ')
        : 'An Empty Palace offers remarkable adaptability—traditionally borrowing stars from the opposite palace, reflecting flexible growth shaped by allies and environment.';

    const bodyNoteZh = p.isBodyPalace ? ' 【重要：此宮同時為後天身宮，35歲後人生重心與成就將強烈聚焦於此！】' : '';
    const bodyNoteEn = p.isBodyPalace ? ' [Key: Also your Body Palace—life focus and mastery strongly converge here after age 35!]' : '';

    out.push({
      palaceKey: tk.match,
      palaceName: tk.label,
      starsDisplay: {
        'zh-TW': starNamesZh || '空宮（借對宮主星）',
        en: starNamesEn || 'Empty Palace (Borrows Opposite)',
      },
      interpretation: {
        'zh-TW': `${tk.contextZh} ${starNotesZh}${bodyNoteZh}`,
        en: `${tk.contextEn} ${starNotesEn}${bodyNoteEn}`,
      },
    });
  }
  return out;
}

// 4. Western Astrology Deep Planet & Aspect Insights
const SIGN_ARCHETYPE: Record<string, BilingualText> = {
  Aries: { 'zh-TW': '開創果敢、行動直接、敢為天下先', en: 'pioneering courage, direct action, bold initiative' },
  Taurus: { 'zh-TW': '穩健務實、審美敏銳、重視感官品質與長久資產', en: 'grounded stability, refined taste, enduring tangible value' },
  Gemini: { 'zh-TW': '思維靈動、多工溝通、擅長資訊串聯與快速學習', en: 'agile intellect, versatile communication, curiosity' },
  Cancer: { 'zh-TW': '直覺深厚、保護欲強、重視情感安全感與歸屬核心', en: 'deep intuition, nurturing loyalty, emotional sanctuary' },
  Leo: { 'zh-TW': '自信耀眼、創意慷慨、天生具備舞台魅力與領袖氣度', en: 'radiant creativity, generous warmth, charismatic leadership' },
  Virgo: { 'zh-TW': '精準分析、追求極致工藝、擅長系統優化與務實解題', en: 'precision craft, analytical mastery, purposeful refinement' },
  Libra: { 'zh-TW': '外交美學、平衡協調、善於透過高質感合作創造雙贏', en: 'aesthetic harmony, diplomatic grace, balanced partnerships' },
  Scorpio: { 'zh-TW': '深邃洞察、極致專注、具備浴火重生與掌握核心資源的力量', en: 'penetrating depth, fierce focus, transformative power' },
  Sagittarius: { 'zh-TW': '宏觀遠見、熱愛探索哲學與跨國視野、樂觀擴張', en: 'expansive vision, philosophical truth, global exploration' },
  Capricorn: { 'zh-TW': '戰略耐力、目標導向、善於登頂建立長青基業與權威', en: 'strategic endurance, executive ambition, lasting legacy' },
  Aquarius: { 'zh-TW': '原創前衛、系統思維、善於以創新理念連結未來社群', en: 'visionary originality, humanitarian intellect, future thinking' },
  Pisces: { 'zh-TW': '共情靈感、藝術直覺、能跨越邊界感受深層宇宙韻律', en: 'boundless empathy, artistic imagination, spiritual resonance' },
};

const HOUSE_THEMES: Record<number, BilingualText> = {
  1: { 'zh-TW': '第1宮（自我形象與個人品牌）', en: '1st House (Personal Identity & Presence)' },
  2: { 'zh-TW': '第2宮（個人財庫、收入與核心價值）', en: '2nd House (Income, Assets & Self-Worth)' },
  3: { 'zh-TW': '第3宮（溝通表達、寫作學習與近距人脈）', en: '3rd House (Communication, Craft & Learning)' },
  4: { 'zh-TW': '第4宮（家庭根基、房產與內在安全感）', en: '4th House (Roots, Home & Inner Foundation)' },
  5: { 'zh-TW': '第5宮（原創才華、浪漫戀愛與舞台表現）', en: '5th House (Creativity, Romance & Joy)' },
  6: { 'zh-TW': '第6宮（日常專業工藝、工作流程與健康養生）', en: '6th House (Daily Mastery, Systems & Wellness)' },
  7: { 'zh-TW': '第7宮（親密伴侶、商業合夥與重要契約）', en: '7th House (Marriage, Alliances & Contracts)' },
  8: { 'zh-TW': '第8宮（深層轉化、共同資本、投資與心理洞察）', en: '8th House (Shared Capital, Investing & Alchemy)' },
  9: { 'zh-TW': '第9宮（高等教育、跨國遠行、出版與哲學遠見）', en: '9th House (Global Reach, Publishing & Wisdom)' },
  10: { 'zh-TW': '第10宮（社會地位、事業巔峰與公眾名聲）', en: '10th House (Career Pinnacle & Public Legacy)' },
  11: { 'zh-TW': '第11宮（社群人脈、科技願景與貴人團隊）', en: '11th House (Networks, Innovation & Collective Goals)' },
  12: { 'zh-TW': '第12宮（潛意識靈感、幕後運籌與靈性修煉）', en: '12th House (Subconscious Insight & Spiritual Depth)' },
};

export function buildAstrologyDeepInsights(astro: AstrologyResult): {
  planetInsights: PlanetDeepInsight[];
  aspectNarratives: BilingualText[];
} {
  const roleMap: Record<string, BilingualText> = {
    Sun: { 'zh-TW': '太陽（生命核心使命與自信光芒）', en: 'Sun (Core Purpose & Vitality)' },
    Moon: { 'zh-TW': '月亮（內在情感需求與安全感來源）', en: 'Moon (Emotional Needs & Instinct)' },
    Mercury: { 'zh-TW': '水星（思考邏輯、溝通與學習天賦）', en: 'Mercury (Mind, Speech & Learning)' },
    Venus: { 'zh-TW': '金星（愛情審美、金錢磁場與人緣）', en: 'Venus (Love Language, Aesthetics & Money)' },
    Mars: { 'zh-TW': '火星（行動爆發力、競爭策略與渴望）', en: 'Mars (Drive, Courage & Execution)' },
    Jupiter: { 'zh-TW': '木星（天然幸運擴張與最大紅利舞台）', en: 'Jupiter (Expansion, Luck & Abundance)' },
    Saturn: { 'zh-TW': '土星（人生磨礪功課與大器晚成之處）', en: 'Saturn (Discipline, Mastery & Long-Term Authority)' },
    NorthNode: { 'zh-TW': '北交點（今生靈魂成長與突破舒適圈方向）', en: 'North Node (Soul Evolution Direction)' },
  };

  const planetInsights: PlanetDeepInsight[] = astro.planets
    .filter((p) => roleMap[p.id])
    .map((p) => {
      const signTrait = SIGN_ARCHETYPE[p.sign.en] || { 'zh-TW': p.sign['zh-TW'], en: p.sign.en };
      const houseTheme = HOUSE_THEMES[p.house] || HOUSE_THEMES[1];
      const rxZh = p.retrograde ? '（本命逆行：此能量更偏向深度內化、反覆精雕細琢後一鳴驚人）' : '';
      const rxEn = p.retrograde ? ' (Natal Retrograde: internalized depth that matures into rare originality.)' : '';
      return {
        planetId: p.id,
        title: roleMap[p.id],
        placement: {
          'zh-TW': `${p.signSymbol} ${p.sign['zh-TW']} ${p.degreeInSign.toFixed(1)}° · ${houseTheme['zh-TW']}`,
          en: `${p.signSymbol} ${p.sign.en} ${p.degreeInSign.toFixed(1)}° · ${houseTheme.en}`,
        },
        interpretation: {
          'zh-TW': `你的${p.name['zh-TW']}透過「${signTrait['zh-TW']}」的風格運作，並將能量重點投射於${houseTheme['zh-TW']}。${rxZh}`,
          en: `Your ${p.name.en} expresses through ${signTrait.en}, channeling major life energy into the ${houseTheme.en}.${rxEn}`,
        },
      };
    });

  const aspectNarratives: BilingualText[] = astro.aspects.slice(0, 6).map((asp) => {
    const pA = astro.planets.find((p) => p.id === asp.planetA);
    const pB = astro.planets.find((p) => p.id === asp.planetB);
    if (!pA || !pB) return { 'zh-TW': '', en: '' };
    const toneZh = asp.harmonious
      ? '形成順暢高能的天然天賦橋樑，兩股能量彼此加乘、容易自然顯化成果。'
      : '構成高張力的成長催化劑，初期易感受內在拉扯，一旦學會整合將化為極具辨識度的核心突破力。';
    const toneEn = asp.harmonious
      ? 'forms a natural, effortless synergy where both planetary gifts reinforce each other.'
      : 'creates dynamic creative tension—mastering this friction unlocks standout breakthroughs.';
    return {
      'zh-TW': `${pA.symbol}${pA.name['zh-TW']} ${asp.label['zh-TW']} ${pB.symbol}${pB.name['zh-TW']}（容許度 ${asp.orb}°）：${toneZh}`,
      en: `${pA.symbol} ${pA.name.en} ${asp.type} ${pB.symbol} ${pB.name.en} (orb ${asp.orb}°): ${toneEn}`,
    };
  });

  return { planetInsights, aspectNarratives };
}

// 5. Human Design 9-Center Detailed Defined vs Open Encyclopedia
const HD_CENTER_GUIDE: Record<
  CenterId,
  { name: BilingualText; definedTheme: BilingualText; openTheme: BilingualText; definedTip: BilingualText; openTip: BilingualText }
> = {
  Head: {
    name: { 'zh-TW': '頂輪中心 (Head)', en: 'Head Center' },
    definedTheme: { 'zh-TW': '自帶穩定的靈感提問與思考節奏，善於啟發他人思考。', en: 'Consistent internal inspiration and mental inquiry that stimulates others.' },
    openTheme: { 'zh-TW': '極度敏銳的靈感天線，但容易替別人煩惱不屬於自己的問題。', en: 'Wide-open inspiration antenna—watch out for stressing over other people’s questions.' },
    definedTip: { 'zh-TW': '定期記下靈光一閃的提問，但無須急著立刻解答所有事。', en: 'Capture original questions without forcing immediate answers.' },
    openTip: { 'zh-TW': '感到腦壓過大時問自己：「這真的是我該煩惱的問題嗎？」', en: 'When mentally pressured, ask: “Is this question actually mine to solve?”' },
  },
  Ajna: {
    name: { 'zh-TW': '邏輯中心 (Ajna)', en: 'Ajna Center' },
    definedTheme: { 'zh-TW': '思考架構穩定一致，具備明確的觀點提煉與研究實力。', en: 'Fixed, reliable conceptual processing and structured mental mastery.' },
    openTheme: { 'zh-TW': '思想極度開放彈性，能瞬間換位理解多元觀點，是天生好顧問。', en: 'Fluid, multi-perspective intellect—avoid pretending to be certain when exploring.' },
    definedTip: { 'zh-TW': '尊重自己的思維模式，但保留傾聽異見的空間。', en: 'Trust your analytical structure while staying curious toward contrasting views.' },
    openTip: { 'zh-TW': '無須強迫自己記住所有細節或假裝什麼都確定，流動正是你的智慧。', en: 'Release the pressure to appear certain; your open mind sees every angle.' },
  },
  Throat: {
    name: { 'zh-TW': '喉嚨中心 (Throat)', en: 'Throat Center' },
    definedTheme: { 'zh-TW': '具備穩定發聲、溝通顯化與將想法落地為行動的表現力。', en: 'Consistent voice and manifestation power to translate energy into action.' },
    openTheme: { 'zh-TW': '善於感知環境語境、成為極佳的代言人與傾聽者，忌為刷存在感而搶話。', en: 'Chameleon communicator who speaks best when invited—avoid forcing attention.' },
    definedTip: { 'zh-TW': '透過文字、演講或作品持續輸出，你的聲音自帶影響力。', en: 'Publish, speak, and share—your voice naturally anchors attention.' },
    openTip: { 'zh-TW': '等對的人問你意見再開口，你說出的每一句話都將直擊要害。', en: 'Wait to be asked before speaking; your timed words land with maximum impact.' },
  },
  G: {
    name: { 'zh-TW': 'G 中心 (Identity & Direction)', en: 'G Center (Identity)' },
    definedTheme: { 'zh-TW': '內建穩固的自我認同、價值觀羅盤與人生方向感。', en: 'Built-in inner compass for identity, love, and life direction.' },
    openTheme: { 'zh-TW': '環境決定狀態！選對城市、團隊與空間就能瞬間放大你的好運與才華。', en: 'Environment is everything! Choosing the right spaces and circles elevates your whole life.' },
    definedTip: { 'zh-TW': '忠於內在方向，成為團隊中穩定人心的北極星。', en: 'Honor your steady inner compass—others look to you for direction.' },
    openTip: { 'zh-TW': '若感到迷惘先換個環境或圈子，好場域會自動帶給你對的人與機會。', en: 'When feeling lost, change your physical room or circle first—the right place unlocks alignment.' },
  },
  Heart: {
    name: { 'zh-TW': '意志力中心 (Heart / Ego)', en: 'Heart / Ego Center' },
    definedTheme: { 'zh-TW': '承諾力與商業價值感強，說到做到，但高強度爆發後務必安排休息。', en: 'Reliable willpower and strong material worth; balance bold commitments with full recovery.' },
    openTheme: { 'zh-TW': '天生無須向任何人證明自己的價值！切忌因自卑或比較而過度承諾透支。', en: 'Nothing to prove! Guard against over-promising or under-pricing to win validation.' },
    definedTip: { 'zh-TW': '只對真正心甘情願且回報對等的目標立下承諾。', en: 'Commit your formidable willpower only to worthy, reciprocal goals.' },
    openTip: { 'zh-TW': '練習大方定價、少做口頭保證，讓真實實力自然說話。', en: 'Never compete to prove your worth—stand calmly in your inherent value.' },
  },
  Sacral: {
    name: { 'zh-TW': '薦骨中心 (Sacral)', en: 'Sacral Center' },
    definedTheme: { 'zh-TW': '擁有源源不絕的生命續航馬達，只要做真正熱愛的事就能越做越有勁。', en: 'Sustainable life-force engine—aligned work generates rather than drains energy.' },
    openTheme: { 'zh-TW': '非持續體力型設計，優勢在精準策略而非拼工時，切忌不知何時該停下。', en: 'Built for efficiency and wisdom, not grinding hours—know when enough is enough.' },
    definedTip: { 'zh-TW': '每天把薦骨能量花在讓你興奮的事上，晚上自然能深度好眠。', en: 'Invest your daily energy into projects that spark a clear visceral “yes.”' },
    openTip: { 'zh-TW': '工作到體力剩 30% 時就主動收工，躺平前留白 30 分鐘釋放外界能量。', en: 'Stop working before exhaustion and unwind alone before sleep to discharge borrowed energy.' },
  },
  SolarPlexus: {
    name: { 'zh-TW': '情緒中心 (Solar Plexus)', en: 'Solar Plexus Center' },
    definedTheme: { 'zh-TW': '情感豐富且具藝術感染力，但帶有週期性情緒波浪，重大決定切忌當下拍板。', en: 'Rich emotional depth and creative passion; wait through the emotional wave before big decisions.' },
    openTheme: { 'zh-TW': '超級同理心吸收器，容易把別人的焦慮當成自己的，須克服討好或迴避衝突。', en: 'Empathic amplifier of others’ moods; practice honest truth instead of avoiding confrontation.' },
    definedTip: { 'zh-TW': '為重要決定設下「24–48 小時冷靜期」，在情緒平穩時做出的選擇最準確。', en: 'Sleep on major commitments—clarity arrives in the calm middle of your wave.' },
    openTip: { 'zh-TW': '情緒突襲時先深呼吸問：「這是我的感受，還是剛才身旁那個人的？」', en: 'Check whether sudden emotion is yours or absorbed from the room, and speak truth cleanly.' },
  },
  Spleen: {
    name: { 'zh-TW': '直覺中心 (Spleen)', en: 'Spleen Center' },
    definedTheme: { 'zh-TW': '內建極度敏銳的當下直覺與安危預警雷達，第一秒的直覺往往最準確。', en: 'Sharp instantaneous intuition and somatic survival radar—trust the quiet first ping.' },
    openTheme: { 'zh-TW': '對環境安全與健康氛圍極度敏感，核心課題是學會放手早已過時消耗的人事物。', en: 'Sensitive to wellness and atmosphere; mastery comes from releasing unhealthy attachments early.' },
    definedTip: { 'zh-TW': '直覺只輕聲說一次，信任當下清澈的「安全／不對勁」體感。', en: 'Intuition whispers once in the now—honor subtle somatic alerts immediately.' },
    openTip: { 'zh-TW': '定期檢視讓你焦慮卻不敢放手的關係或專案，勇於斷捨離即獲新生。', en: 'Audit what you cling to out of fear; letting go restores immediate vitality.' },
  },
  Root: {
    name: { 'zh-TW': '根部中心 (Root)', en: 'Root Center' },
    definedTheme: { 'zh-TW': '抗壓底氣深厚，能以穩定脈衝處理截止期限與高壓挑戰。', en: 'Grounded stress resilience that handles pressure on its own steady pulse.' },
    openTheme: { 'zh-TW': '容易被外界催促感感染而急著把事情趕完，進而忽略品質與身心負荷。', en: 'Absorbs external urgency—avoid rushing just to get pressure off your plate.' },
    definedTip: { 'zh-TW': '善用運動與節奏感釋放腎上腺素，在關鍵截止日前保持從容。', en: 'Use physical movement to ground adrenaline and pace major sprints cleanly.' },
    openTip: { 'zh-TW': '感到莫名焦躁催趕時先慢下來喝口水，別替別人的急事買單。', en: 'Pause whenever urgency spikes—most rushed deadlines are external noise, not yours.' },
  },
};

export function buildHumanDesignCenterInsights(definedCenters: CenterId[]): CenterDeepNote[] {
  const defSet = new Set(definedCenters);
  const all: CenterId[] = ['Head', 'Ajna', 'Throat', 'G', 'Heart', 'Sacral', 'SolarPlexus', 'Spleen', 'Root'];
  return all.map((c) => {
    const g = HD_CENTER_GUIDE[c];
    const defined = defSet.has(c);
    return {
      center: c,
      name: g.name,
      defined,
      theme: defined ? g.definedTheme : g.openTheme,
      guidance: defined ? g.definedTip : g.openTip,
    };
  });
}

// 6. Numerology Missing Number Lessons
const MISSING_NUM_LESSON: Record<number, BilingualText> = {
  1: { 'zh-TW': '缺 1：練習為自己立場發聲、建立獨立主導權而非事事配合他人。', en: 'Missing 1: Practice claiming independent initiative and speaking your own stance.' },
  2: { 'zh-TW': '缺 2：培養耐心傾聽與團隊協作彈性，學習看見細節中的情感溫度。', en: 'Missing 2: Cultivate patience, diplomatic listening, and subtle emotional attunement.' },
  3: { 'zh-TW': '缺 3：大方展現創意、幽默感與公開表達，別把好點子藏在心裡。', en: 'Missing 3: Express creativity and ideas openly instead of holding brilliance inside.' },
  4: { 'zh-TW': '缺 4：建立結構化清單、財務紀律與長期 SOP，讓天賦真正落地變現。', en: 'Missing 4: Anchor big visions with checklists, routines, and practical systems.' },
  5: { 'zh-TW': '缺 5：適度擁抱變化、跨界體驗與探索未知，避免過度依賴舊有舒適圈。', en: 'Missing 5: Welcome agility, travel, and bold experiments outside your comfort zone.' },
  6: { 'zh-TW': '缺 6：學習平衡自我追求與深度關係承諾，主動表達關懷與責任。', en: 'Missing 6: Balance personal autonomy with warm devotion and community care.' },
  7: { 'zh-TW': '缺 7：刻意留出獨處復盤與深度學習時間，信任經過驗證的內在直覺。', en: 'Missing 7: Carve out reflective solitude to deepen analytical and intuitive wisdom.' },
  8: { 'zh-TW': '缺 8：建立清晰商業定價觀、財務邊界與大方承接豐盛權力的底氣。', en: 'Missing 8: Embrace healthy commercial pricing, financial literacy, and leadership power.' },
  9: { 'zh-TW': '缺 9：練習宏觀視野與適時放下小節得失，以利他格局放大影響力。', en: 'Missing 9: Expand into broader humanitarian perspective and release minor attachments.' },
};

export function getMissingNumberLessons(missing: number[]): BilingualText[] {
  return missing.map((n) => MISSING_NUM_LESSON[n]).filter(Boolean);
}

// 7. Personalized Lucky Lifestyle & Remedies Blueprint (個人專屬開運指南)
export function buildLuckyBlueprint(
  bazi: BaZiResult,
  qimen: QiMenResult,
  astrology: AstrologyResult,
  numerology: NumerologyResult,
  humanDesign: HumanDesignResult
): LuckyBlueprint {
  const colorMap: Record<Element5, { name: BilingualText; hex: string }[]> = {
    Wood: [
      { name: { 'zh-TW': '翡翠青綠', en: 'Imperial Jade' }, hex: '#10b981' },
      { name: { 'zh-TW': '松柏墨綠', en: 'Forest Pine' }, hex: '#047857' },
    ],
    Fire: [
      { name: { 'zh-TW': '硃砂暖紅', en: 'Cinnabar Crimson' }, hex: '#e11d48' },
      { name: { 'zh-TW': '琥珀紫金', en: 'Amber Violet' }, hex: '#9333ea' },
    ],
    Earth: [
      { name: { 'zh-TW': '香檳流金', en: 'Champagne Gold' }, hex: '#d4af63' },
      { name: { 'zh-TW': '大地暖棕', en: 'Warm Ochre' }, hex: '#b45309' },
    ],
    Metal: [
      { name: { 'zh-TW': '月光鉑銀', en: 'Platinum Silver' }, hex: '#cbd5e1' },
      { name: { 'zh-TW': '象牙純白', en: 'Pure Ivory' }, hex: '#f8fafc' },
    ],
    Water: [
      { name: { 'zh-TW': '深海靛藍', en: 'Obsidian Indigo' }, hex: '#1d4ed8' },
      { name: { 'zh-TW': '星夜曜黑', en: 'Midnight Ink' }, hex: '#0f172a' },
    ],
  };

  const numMap: Record<Element5, number[]> = {
    Wood: [3, 8],
    Fire: [2, 7],
    Earth: [5, 0],
    Metal: [4, 9],
    Water: [1, 6],
  };

  const dirMap: Record<Element5, BilingualText> = {
    Wood: { 'zh-TW': '正東・東南（生發木氣方）', en: 'East & Southeast (Wood Growth)' },
    Fire: { 'zh-TW': '正南（名聲光輝火氣方）', en: 'South (Fire Visibility)' },
    Earth: { 'zh-TW': '東北・西南・本地中軸（穩固土氣方）', en: 'NE / SW / Central Hub (Earth Stability)' },
    Metal: { 'zh-TW': '正西・西北（財權決斷金氣方）', en: 'West & Northwest (Metal Authority)' },
    Water: { 'zh-TW': '正北（智慧流通水氣方）', en: 'North (Water Strategy & Flow)' },
  };

  const powerColors = bazi.favorableElements.slice(0, 2).flatMap((el) => colorMap[el]).slice(0, 4);
  const luckyNumbers = Array.from(
    new Set([
      numerology.lifePath > 9 ? numerology.lifePath : numerology.lifePath,
      ...bazi.favorableElements.slice(0, 2).flatMap((el) => numMap[el]),
    ])
  ).slice(0, 5);

  const primeDirections = [
    qimen.bestDirection,
    ...bazi.favorableElements.slice(0, 2).map((el) => dirMap[el]),
  ];

  // Triad Nobleman Zodiacs (三合貴人) + Compatible Western Element Signs
  const triadMap: Record<string, BilingualText> = {
    鼠: { 'zh-TW': '龍、猴、牛（三合六合貴人）', en: 'Dragon, Monkey & Ox' },
    牛: { 'zh-TW': '蛇、雞、鼠（三合六合貴人）', en: 'Snake, Rooster & Rat' },
    虎: { 'zh-TW': '馬、狗、豬（三合六合貴人）', en: 'Horse, Dog & Pig' },
    兔: { 'zh-TW': '羊、豬、狗（三合六合貴人）', en: 'Goat, Pig & Dog' },
    龍: { 'zh-TW': '鼠、猴、雞（三合六合貴人）', en: 'Rat, Monkey & Rooster' },
    蛇: { 'zh-TW': '牛、雞、猴（三合六合貴人）', en: 'Ox, Rooster & Monkey' },
    馬: { 'zh-TW': '虎、狗、羊（三合六合貴人）', en: 'Tiger, Dog & Goat' },
    羊: { 'zh-TW': '兔、豬、馬（三合六合貴人）', en: 'Rabbit, Pig & Horse' },
    猴: { 'zh-TW': '鼠、龍、蛇（三合六合貴人）', en: 'Rat, Dragon & Snake' },
    雞: { 'zh-TW': '牛、蛇、龍（三合六合貴人）', en: 'Ox, Snake & Dragon' },
    狗: { 'zh-TW': '虎、馬、兔（三合六合貴人）', en: 'Tiger, Horse & Rabbit' },
    豬: { 'zh-TW': '兔、羊、虎（三合六合貴人）', en: 'Rabbit, Goat & Tiger' },
  };
  const zodiacMatch = triadMap[bazi.zodiac['zh-TW']] || { 'zh-TW': '三合貴人', en: 'Harmonic Triad Allies' };
  const sunEl = astrology.planets[0].element;
  const astroAllyZh: Record<string, string> = {
    Fire: '火象（牡羊／獅子／射手）與風象（雙子／天秤／水瓶）',
    Earth: '土象（金牛／處女／摩羯）與水象（巨蟹／天蠍／雙魚）',
    Air: '風象（雙子／天秤／水瓶）與火象（牡羊／獅子／射手）',
    Water: '水象（巨蟹／天蠍／雙魚）與土象（金牛／處女／摩羯）',
  };
  const astroAllyEn: Record<string, string> = {
    Fire: 'Fire (Aries/Leo/Sagittarius) & Air signs',
    Earth: 'Earth (Taurus/Virgo/Capricorn) & Water signs',
    Air: 'Air (Gemini/Libra/Aquarius) & Fire signs',
    Water: 'Water (Cancer/Scorpio/Pisces) & Earth signs',
  };

  const topIndustries = bazi.favorableElements
    .slice(0, 2)
    .flatMap((el) => FIVE_ELEMENT_INDUSTRIES[el])
    .slice(0, 6);

  return {
    powerColors,
    luckyNumbers,
    primeDirections,
    mentorArchetypes: {
      'zh-TW': `生肖貴人：${zodiacMatch['zh-TW']}｜西洋星盤同頻夥伴：${astroAllyZh[sunEl]}`,
      en: `Chinese Zodiac Allies: ${zodiacMatch.en} | Western Synastry Allies: ${astroAllyEn[sunEl]}`,
    },
    topIndustries,
    dailyRitual: {
      'zh-TW': `每日調頻心法：在辦公或居家「${qimen.bestDirection['zh-TW'].split('（')[0]}」方保持整潔明亮並點綴「${powerColors[0]?.name['zh-TW'] || '香檳金'}」元素；做決定前落實人類圖「${humanDesign.authority['zh-TW'].split('（')[0]}」，每日保留 15 分鐘獨處淨空開放中心雜訊。`,
      en: `Daily Alignment Protocol: Keep your ${qimen.bestDirection.en.split('(')[0].trim()} sector clear with ${powerColors[0]?.name.en || 'Gold'} accents; filter major choices through ${humanDesign.authority.en.split('(')[0].trim()} and protect 15 min daily solitary reset.`,
    },
  };
}

// 8. Optional 2-Person Synastry / Compatibility Engine (雙人緣分／合夥合盤)
export function calculateSynastry(
  partner: PartnerInput | undefined,
  primaryBaZi: BaZiResult,
  primaryAstro: AstrologyResult,
  primaryMayan: MayanResult,
  primaryNum: NumerologyResult,
  targetYear: number
): SynastryResult | undefined {
  if (!partner || !partner.enabled || !partner.birthDate) return undefined;

  const [py, pm, pd] = partner.birthDate.split('-').map(Number);
  if (!py || !pm || !pd) return undefined;

  // Partner noon solar markers (date-invariant high-accuracy components)
  const pSolar = Solar.fromYmdHms(py, pm, pd, 12, 0, 0);
  const pLunar = pSolar.getLunar();
  const pDayStem = pLunar.getDayGanExact();
  const pDayBranch = pLunar.getDayZhiExact();
  const pYearBranch = pLunar.getYearZhiExact();

  const pUtc = new Date(Date.UTC(py, pm - 1, pd, 12, 0, 0));
  const pSunLon = getTropicalLongitude('Sun', pUtc);
  const pSunSignIdx = Math.floor(pSunLon / 30) % 12;
  const SIGN_NAMES_ZH = ['牡羊座', '金牛座', '雙子座', '巨蟹座', '獅子座', '處女座', '天秤座', '天蠍座', '射手座', '摩羯座', '水瓶座', '雙魚座'];
  const SIGN_NAMES_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const SIGN_ELS = ['Fire', 'Earth', 'Air', 'Water'];

  const pMayan = calculateMayan(partner.birthDate);
  const pNum = calculateNumerology(partner.birthDate, undefined, targetYear);

  // 1. BaZi Day-Stem & Branch compatibility
  const stemCombines: Record<string, string> = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' };
  const branchCombines: Record<string, string> = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
  const branchClashes: Record<string, string> = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };

  let score = 74;
  const baziNotesZh: string[] = [];
  const baziNotesEn: string[] = [];

  if (stemCombines[primaryBaZi.dayMaster.stem] === pDayStem) {
    score += 12;
    baziNotesZh.push(`日主「${primaryBaZi.dayMaster.stem}」與對方「${pDayStem}」天干五合（天生默契磁吸）`);
    baziNotesEn.push(`Day Masters ${primaryBaZi.dayMaster.stem} & ${pDayStem} form a Heavenly Stem Five-Combine (magnetic affinity)`);
  } else if (primaryBaZi.favorableElements.includes(STEM_EL[pDayStem])) {
    score += 8;
    baziNotesZh.push(`對方日主「${pDayStem}${EL_ZH[STEM_EL[pDayStem]]}」正是你的八字喜用五行，具備實質互補旺運效果`);
    baziNotesEn.push(`Partner’s Day Master (${pDayStem} ${STEM_EL[pDayStem]}) supplies your favorable BaZi element`);
  } else {
    baziNotesZh.push(`雙方日主「${primaryBaZi.dayMaster.stem} × ${pDayStem}」各具獨立風格，重在分工互信`);
    baziNotesEn.push(`Day Masters (${primaryBaZi.dayMaster.stem} × ${pDayStem}) bring distinct, complementary strengths`);
  }

  if (branchCombines[primaryBaZi.pillars.day.branch] === pDayBranch || branchCombines[primaryBaZi.pillars.year.branch] === pYearBranch) {
    score += 7;
    baziNotesZh.push('地支見六合，生活節奏與合作默契佳');
    baziNotesEn.push('Earthly Branch Six-Harmony supports smooth day-to-day alignment');
  } else if (branchClashes[primaryBaZi.pillars.day.branch] === pDayBranch) {
    score -= 7;
    baziNotesZh.push('日支相沖，初期磨合張力較大，需要明確溝通界線');
    baziNotesEn.push('Day-Branch clash sparks intense chemistry but demands clear communication boundaries');
  }

  // 2. Astrology Sun Sign compatibility
  const mySun = primaryAstro.planets[0];
  const myEl = mySun.element;
  const pEl = SIGN_ELS[pSunSignIdx % 4];
  const astroHarmonious =
    myEl === pEl ||
    (myEl === 'Fire' && pEl === 'Air') ||
    (myEl === 'Air' && pEl === 'Fire') ||
    (myEl === 'Earth' && pEl === 'Water') ||
    (myEl === 'Water' && pEl === 'Earth');

  if (astroHarmonious) score += 7;
  else score -= 2;

  // 3. Mayan Kin relationship check (Exact Analog / Occult / Antipode / Same Wavespell)
  const mayanOccult = primaryMayan.kin + pMayan.kin === 261;
  const sameWavespell = primaryMayan.wavespell.sealNumber === pMayan.wavespell.sealNumber;
  if (mayanOccult || sameWavespell) score += 6;

  // 4. Numerology compatibility
  const numDiff = Math.abs((primaryNum.lifePath % 9 || 9) - (pNum.lifePath % 9 || 9));
  if (numDiff === 0 || numDiff === 3 || numDiff === 6) score += 4;

  score = Math.max(58, Math.min(98, score));
  const relLabelZh = partner.relationshipType === 'romance' ? '情感伴侶' : partner.relationshipType === 'business' ? '商業合夥' : '家人至親';
  const relLabelEn = partner.relationshipType === 'romance' ? 'Romantic Partner' : partner.relationshipType === 'business' ? 'Business Partner' : 'Family Bond';

  return {
    available: true,
    relationshipType: partner.relationshipType,
    partnerLabel: partner.label || relLabelZh,
    partnerBirthDate: partner.birthDate,
    overallScore: score,
    baziHarmony: { 'zh-TW': baziNotesZh.join('；') + '。', en: baziNotesEn.join('; ') + '.' },
    astrologySynergy: {
      'zh-TW': `太陽「${mySun.sign['zh-TW']}」× 對方太陽「${SIGN_NAMES_ZH[pSunSignIdx]}」：${astroHarmonious ? '元素高度共鳴，理念與生活價值容易快速對齊。' : '元素形成互補張力，能補足彼此盲點，宜尊重處理節奏差異。'}`,
      en: `Your ${mySun.sign.en} Sun × Partner’s ${SIGN_NAMES_EN[pSunSignIdx]} Sun: ${astroHarmonious ? 'high elemental harmony—shared rhythm and intuitive rapport.' : 'complementary elemental contrast—broadens perspective when pacing differences are respected.'}`,
    },
    mayanConnection: {
      'zh-TW': `Kin ${primaryMayan.kin} × Kin ${pMayan.kin}（${pMayan.tone.name['zh-TW']}${pMayan.seal.name['zh-TW']}）：${mayanOccult ? '極罕見「宇宙隱藏推動 (Occult)」靈魂共振組合！' : sameWavespell ? '同屬同一波符靈魂家族，使命方向一致！' : '彼此透過不同波符視角互相啟發演化。'}`,
      en: `Kin ${primaryMayan.kin} × Kin ${pMayan.kin} (${pMayan.tone.name.en} ${pMayan.seal.name.en}): ${mayanOccult ? 'Rare Occult soul-catalyst pair!' : sameWavespell ? 'Same Wavespell soul family!' : 'Cross-wavespell growth catalyst.'}`,
    },
    numerologyMatch: {
      'zh-TW': `主命數 ${primaryNum.lifePath} × ${pNum.lifePath}：${numDiff === 0 || numDiff === 3 || numDiff === 6 ? '數字頻率自然和聲，溝通默契順暢。' : '數字特質互補，分工合作能涵蓋更完整的面向。'}`,
      en: `Life Path ${primaryNum.lifePath} × ${pNum.lifePath}: ${numDiff === 0 || numDiff === 3 || numDiff === 6 ? 'natural harmonic resonance in pace and ideals.' : 'complementary strengths ideal for balanced division of roles.'}`,
    },
    strengths: [
      {
        'zh-TW': `在${relLabelZh}關係中，你們能結合雙方的核心元素優勢，形成「1 + 1 > 2」的長期互補結構。`,
        en: `As a ${relLabelEn} match, your combined elemental profiles create compounding synergy.`,
      },
      {
        'zh-TW': `對方瑪雅能量「${pMayan.seal.keyword['zh-TW']}」有助於啟動你不同維度的潛能。`,
        en: `Partner’s Mayan frequency (${pMayan.seal.keyword.en}) activates fresh dimensions of your potential.`,
      },
    ],
    watchouts: [
      {
        'zh-TW': '重大財務、時間分配或界線議題建議事前說清楚，避免以自己的默認標準猜測對方心意。',
        en: 'Align explicitly on finances, timing, and boundaries instead of assuming identical defaults.',
      },
    ],
    verdict: {
      'zh-TW': `綜合八字、西洋占星、瑪雅曆與生命靈數四維合盤指數為 ${score} 分（${relLabelZh}）。${score >= 85 ? '屬於極具深度默契與長遠共贏潛力的上等合盤！' : score >= 75 ? '屬於穩健互補、越磨合越有厚度的優質緣分。' : '屬於高成長催化型緣分，只要建立清晰溝通協議就能把張力轉為驚人突破。'}`,
      en: `Combined 4-system ${relLabelEn} compatibility score: ${score}/100. ${score >= 85 ? 'Standout natural resonance with strong long-term alignment!' : score >= 75 ? 'Solid, complementary partnership that deepens steadily over time.' : 'High-growth catalyst bond—transparent agreements convert contrast into strength.'}`,
    },
  };
}

// 9. Current Reality vs 24-School Natal Alignment Diagnosis (現行五維實況校盤與處方)
export function buildCurrentStateDiagnosis(
  cur: CurrentRealityInput | undefined,
  bazi: BaZiResult,
  astro: AstrologyResult,
  hd: HumanDesignResult,
  chakras: ChakraResult,
  vedic: VedicResult,
  monthlyForecast: MonthlyForecastItem[]
): CurrentStateDiagnosis {
  const provided = Boolean(
    cur && (cur.personalityMood || cur.healthFocus || cur.wealthState || cur.careerPulse || cur.lovePulse || cur.selfNote?.trim())
  );

  if (!provided || !cur) {
    return {
      provided: false,
      overallAlignment: 0,
      headline: {
        'zh-TW': '尚未填寫「現行五維實況（性格・健康・財富・事業・感情）」——可返回 Step 4 勾選，開啟「實況 × 24 門派校盤處方」。',
        en: 'Current 5-dimension reality check not filled yet—select options in Step 4 to unlock tailored Current-vs-Natal diagnostics.',
      },
      dimensions: [],
    };
  }

  const peakM = [...monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 2);
  const favZh = bazi.favorableElements.map((e) => EL_ZH[e]).join('、');
  const dims: CurrentDimensionDiagnosis[] = [];

  if (cur.personalityMood) {
    const map: Record<string, { label: BilingualText; score: number; compZh: string; compEn: string; rxZh: string; rxEn: string }> = {
      driven: {
        label: { 'zh-TW': '積極衝刺・企圖心強', en: 'Highly Driven & Ambitious' },
        score: 88,
        compZh: `與你八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」及火星能量高度同步，處於主動開疆狀態。`,
        compEn: `Closely synced with your BaZi ${bazi.geJu.name.en} and Mars drive.`,
        rxZh: `切記搭配人類圖「${hd.strategy['zh-TW']}」，將衝勁鎖定在最高回報賽道而非盲目燃燒。`,
        rxEn: `Pair momentum with your Human Design Strategy (${hd.strategy.en}) to prevent misdirected burnout.`,
      },
      reflective: {
        label: { 'zh-TW': '內省沉澱・思考期', en: 'Reflective & Contemplative' },
        score: 82,
        compZh: `呼應月亮「${astro.planets[1].sign['zh-TW']}」與內在蓄能週期，適合深度研究與戰略復盤。`,
        compEn: `Matches your ${astro.planets[1].sign.en} Moon depth—ideal for strategic recalibration.`,
        rxZh: `給自己明確復盤截止日，於 ${peakM[0]?.monthLabel['zh-TW']} 將沉澱思考轉化為具體作品或提案。`,
        rxEn: `Set a clear deadline to convert reflection into action during ${peakM[0]?.monthLabel.en}.`,
      },
      anxious: {
        label: { 'zh-TW': '內耗焦慮・容易想太多', en: 'Anxious / Overthinking' },
        score: 58,
        compZh: `偵測到明顯受人類圖「${hd.openCenters.length} 個開放中心」外界雜訊制約，觸發了非自己主題「${hd.notSelfTheme['zh-TW'].split(' ')[0]}」。`,
        compEn: `Signals conditioning across your ${hd.openCenters.length} open Human Design center(s) triggering ${hd.notSelfTheme.en}.`,
        rxZh: `立即簡化待辦事項至 3 件內，每日 15 分鐘完全獨處離線，先穩住「${chakras.needsCareChakra['zh-TW']}」。`,
        rxEn: `Trim priorities to top 3, schedule 15 min daily solitary reset, and ground your ${chakras.needsCareChakra.en}.`,
      },
      seekingChange: {
        label: { 'zh-TW': '渴望突破・醞釀蛻變', en: 'Seeking Reinvention' },
        score: 80,
        compZh: `與你印度吠陀「${vedic.currentDashaSummary['zh-TW'].split('：')[0]}」及行運能量共鳴，靈魂正準備升級版本。`,
        compEn: `Resonates with your active Vedic Mahadasha transition—ready for an intentional level-up.`,
        rxZh: `先做低成本小步實驗驗證新方向，把全面切換排在 ${peakM.map((m) => m.monthLabel['zh-TW']).join('、')}。`,
        rxEn: `Run low-risk pilots now and time full transitions onto ${peakM.map((m) => m.monthLabel.en).join(' & ')}.`,
      },
      balanced: {
        label: { 'zh-TW': '平穩從容・身心協調', en: 'Balanced & Centered' },
        score: 92,
        compZh: `極佳的順流狀態！你正活在人類圖滿足指標「${hd.signature['zh-TW'].split(' ')[0]}」與中庸平衡頻率中。`,
        compEn: `Optimal alignment! You are operating closely to your Signature (${hd.signature.en}).`,
        rxZh: `維持現有作息與決策節律，趁狀態清明時布局長期複利資產。`,
        rxEn: `Preserve your rhythm and leverage this clarity for long-horizon investments.`,
      },
    };
    const m = map[cur.personalityMood];
    dims.push({
      id: 'personality',
      label: { 'zh-TW': '現行人物性格與心理狀態', en: 'Current Personality & Mindset' },
      currentChoiceLabel: m.label,
      alignmentScore: m.score,
      natalComparison: { 'zh-TW': m.compZh, en: m.compEn },
      prescription: { 'zh-TW': m.rxZh, en: m.rxEn },
    });
  }

  if (cur.healthFocus) {
    const map: Record<string, { label: BilingualText; score: number; compZh: string; compEn: string; rxZh: string; rxEn: string }> = {
      vital: { label: { 'zh-TW': '體力充沛・狀態良好', en: 'Vital & Energetic' }, score: 92, compZh: `日主元氣（${bazi.dayMaster.strengthScore}分）與脈輪循環暢通。`, compEn: 'Strong Day Master vitality and smooth chakra flow.', rxZh: '維持規律運動與黃金睡眠時間，以防高峰期過度超載。', rxEn: 'Keep consistent training and sleep hygiene to sustain peak vitality.' },
      sleepFatigue: { label: { 'zh-TW': '淺眠失眠・長期疲倦', en: 'Sleep Deficit / Fatigue' }, score: 56, compZh: `與人類圖開放中心未於睡前清空吸收能量及八字水火失衡高度相關。`, compEn: 'Linked to ungrounded open Human Design centers overnight and elemental fatigue.', rxZh: `睡前 40 分鐘遠離藍光與工作訊息，優先修復「${chakras.needsCareChakra['zh-TW']}」並補充溫熱養生飲食。`, rxEn: `Enforce a 40-min screen-free buffer before bed and nourish your ${chakras.needsCareChakra.en}.` },
      digestion: { label: { 'zh-TW': '脾胃腸胃・代謝敏感', en: 'Digestive / Metabolic Sensitivity' }, score: 62, compZh: `對應五行土氣失衡與太陽神經叢脈輪承壓（思慮過度傷脾）。`, compEn: 'Reflects Earth-element imbalance and Solar Plexus tension from overthinking.', rxZh: '三餐定時溫熱、減少生冷咖啡因，用餐時放下手機專注咀嚼。', rxEn: 'Eat warm regular meals, reduce cold/caffeine load, and disconnect while eating.' },
      neckShoulder: { label: { 'zh-TW': '肩頸僵硬・過度緊繃', en: 'Neck/Shoulder Tension' }, score: 65, compZh: `反映責任承載過重、根部壓力未透過肢體律動適時釋放。`, compEn: 'Signals heavy mental responsibility and stored Root-center adrenaline.', rxZh: '每工作 50 分鐘起身伸展肩背，每週至少 2 次出汗運動或熱敷放鬆。', rxEn: 'Micro-stretch every 50 min and schedule 2+ weekly sweat sessions.' },
      emotionalStress: { label: { 'zh-TW': '情緒壓力・神經緊繃', en: 'Emotional / Nervous Stress' }, score: 58, compZh: `情緒中心與心輪承接過多外部期待，易引發隱性焦慮耗損。`, compEn: 'Solar Plexus and Heart centers carrying excess external expectations.', rxZh: '練習說「不」建立能量防線，每日進行 4-7-8 深呼吸與戶外接觸自然。', rxEn: 'Set firm emotional boundaries and practice daily 4-7-8 breathwork outdoors.' },
    };
    const m = map[cur.healthFocus];
    dims.push({
      id: 'health',
      label: { 'zh-TW': '現行健康與體能實況', en: 'Current Health & Vitality' },
      currentChoiceLabel: m.label,
      alignmentScore: m.score,
      natalComparison: { 'zh-TW': m.compZh, en: m.compEn },
      prescription: { 'zh-TW': m.rxZh, en: m.rxEn },
    });
  }

  if (cur.wealthState) {
    const map: Record<string, { label: BilingualText; score: number; compZh: string; compEn: string; rxZh: string; rxEn: string }> = {
      tightDebt: { label: { 'zh-TW': '現金流緊繃・負債壓力', en: 'Tight Cashflow / Debt Pressure' }, score: 54, compZh: `目前偏離你的穩健聚財軌道，須先止血再談高報酬投資。`, compEn: 'Temporarily off your optimal compounding track—stabilize reserves first.', rxZh: `未來 90 天執行「零情緒消費＋高息負債優先清償」，專注以「${favZh}」專業技能創造即時正向現金流。`, rxEn: `Execute a 90-day expense audit, clear high-interest drag, and monetize core skills directly.` },
      buildingSavings: { label: { 'zh-TW': '穩步儲蓄・累積第一桶金', en: 'Building Core Savings' }, score: 78, compZh: `完美契合築基階段！正把專業能力轉化為安全底氣。`, compEn: 'Strong foundation phase converting skill directly into financial runway.', rxZh: `薪資或收入一入帳即先自動轉存 25% 以上，並於 ${peakM[0]?.monthLabel['zh-TW']} 尋求加薪或優質副業。`, rxEn: `Auto-save 25%+ first and pursue income expansion during ${peakM[0]?.monthLabel.en}.` },
      steady: { label: { 'zh-TW': '收支穩健・小康平衡', en: 'Steady & Comfortable' }, score: 85, compZh: `財帛宮結構穩固，已具備向上躍遷至被動複利的條件。`, compEn: 'Solid Wealth Palace base—ready to upgrade toward compounding assets.', rxZh: `將閒置資金按紀律配置於長期穩健資產與「${favZh}」五行契合產業，避免通膨稀釋。`, rxEn: `Deploy surplus systematically into compounding assets aligned with your favorable elements.` },
      investingGrowth: { label: { 'zh-TW': '積極投資・資產擴張期', en: 'Active Investing & Asset Growth' }, score: 87, compZh: `與流年財星與紫微化祿共振，適合以系統風控放大資產規模。`, compEn: 'Aligned with natal prosperity momentum—scale with disciplined risk rules.', rxZh: `嚴設單一標的倉位上限與 48 小時冷靜機制，逢流月高分期加碼核心部位、警戒月鎖定獲利。`, rxEn: `Cap single-position exposure, scale in peak months, and lock profits before caution months.` },
      seekingBreakthrough: { label: { 'zh-TW': '卡關瓶頸・尋求財富翻倍', en: 'Seeking Wealth Breakthrough' }, score: 70, compZh: `代表舊有單純賣時間的收入模型已觸頂，命盤提示必須轉換為「槓桿變現」。`, compEn: 'Time-for-money ceiling reached—your chart calls for leveraged IP, equity, or high-ticket pricing.', rxZh: `將你的核心專業打包為高單價服務、數位產品或權益分潤，鎖定 ${peakM.map((m) => m.monthLabel['zh-TW']).join('、')} 啟動新財源。`, rxEn: `Package core mastery into scalable offers/equity and launch during ${peakM.map((m) => m.monthLabel.en).join(' & ')}.` },
    };
    const m = map[cur.wealthState];
    dims.push({
      id: 'wealth',
      label: { 'zh-TW': '現行財富與現金流實況', en: 'Current Wealth & Cashflow' },
      currentChoiceLabel: m.label,
      alignmentScore: m.score,
      natalComparison: { 'zh-TW': m.compZh, en: m.compEn },
      prescription: { 'zh-TW': m.rxZh, en: m.rxEn },
    });
  }

  if (cur.careerPulse) {
    const map: Record<string, { label: BilingualText; score: number; compZh: string; compEn: string; rxZh: string; rxEn: string }> = {
      rising: { label: { 'zh-TW': '順風上升・表現受肯定', en: 'Rising Momentum & Recognition' }, score: 92, compZh: `高度對齊天頂「${astro.midheaven.sign['zh-TW']}」與大運紅利！`, compEn: `Strongly aligned with your ${astro.midheaven.sign.en} Midheaven & Da Yun tailwind.`, rxZh: `乘勝追擊爭取更大決策權、股權或公開品牌曝光，把握 ${peakM[0]?.monthLabel['zh-TW']} 鎖定晉升。`, rxEn: `Negotiate greater scope/equity and lock visibility during ${peakM[0]?.monthLabel.en}.` },
      bottleneck: { label: { 'zh-TW': '職涯天花板・成長停滯', en: 'Career Plateau / Bottleneck' }, score: 64, compZh: `現有環境已無法承載你八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」的格局擴張。`, compEn: `Current arena has become smaller than your ${bazi.geJu.name.en} growth potential.`, rxZh: `立刻盤點外部「${favZh}」五行高成長賽道，於 ${peakM.map((m) => m.monthLabel['zh-TW']).join('、')} 啟動轉職或跨界突破。`, rxEn: `Explore higher-ceiling arenas aligned with ${bazi.favorableElements.join('/')} and pivot in ${peakM.map((m) => m.monthLabel.en).join(' & ')}.` },
      burnout: { label: { 'zh-TW': '高壓耗竭・成就感下滑', en: 'High-Pressure Burnout' }, score: 55, compZh: `長期違背人類圖「${hd.strategy['zh-TW']}」硬扛，正在透支未來三年的精力庫。`, compEn: `Grinding against your Human Design Strategy (${hd.strategy.en}) is draining multi-year reserves.`, rxZh: `馬上砍掉 30% 低價值會議與雜務，先休整 2 週恢復清醒，再重談工作權責邊界。`, rxEn: `Cut 30% low-ROI tasks immediately, recover clarity, then renegotiate scope.` },
      officePolitics: { label: { 'zh-TW': '人際政治・溝通內耗', en: 'Workplace Politics / Friction' }, score: 60, compZh: `流年或小人星干擾造成資訊不對稱，不宜正面情緒對抗。`, compEn: 'Interpersonal friction signals timing to rely on documentation and alliances, not confrontation.', rxZh: `關鍵事項全面留白紙黑字紀錄，向奇門貴人方位與外部高層建立直接信任聯盟。`, rxEn: `Document key decisions cleanly and build direct alliances with senior mentors.` },
      launchingNew: { label: { 'zh-TW': '準備創業／開啟新賽道', en: 'Launching New Venture / Pivot' }, score: 84, compZh: `呼應開創星象與你命盤中的革新潛力，成敗關鍵在於精準節奏與搭檔互補。`, compEn: 'Matches catalytic transit energy—success hinges on pacing and complementary allies.', rxZh: `先以最小可行產品（MVP）驗證付費意願，正式公開或簽署大單排在 ${peakM[0]?.monthLabel['zh-TW']}。`, rxEn: `Validate with a lean MVP first and schedule major public launch in ${peakM[0]?.monthLabel.en}.` },
    };
    const m = map[cur.careerPulse];
    dims.push({
      id: 'career',
      label: { 'zh-TW': '現行事業與職場實況', en: 'Current Career Reality' },
      currentChoiceLabel: m.label,
      alignmentScore: m.score,
      natalComparison: { 'zh-TW': m.compZh, en: m.compEn },
      prescription: { 'zh-TW': m.rxZh, en: m.rxEn },
    });
  }

  if (cur.lovePulse) {
    const map: Record<string, { label: BilingualText; score: number; compZh: string; compEn: string; rxZh: string; rxEn: string }> = {
      seekingMatch: { label: { 'zh-TW': '渴望遇見高頻正緣', en: 'Seeking Aligned Partner' }, score: 78, compZh: `你的金星「${astro.planets[3].sign['zh-TW']}」偏好深度價值共鳴，而非速食社交。`, compEn: `Your ${astro.planets[3].sign.en} Venus magnetizes value-aligned depth over casual swiping.`, rxZh: `多參加高質量專業、美學或學習圈活動，在流年桃花與高峰月主動釋放友善訊號。`, rxEn: `Invest in curated craft, learning, or aesthetic circles and signal openness during peak months.` },
      harmonious: { label: { 'zh-TW': '甜蜜穩定・彼此支持', en: 'Warm & Harmonious' }, score: 93, compZh: `情感磁場與本命金月配置高度順流，伴侶正成為你的隱形貴人。`, compEn: 'Beautiful harmony with your natal Venus/Moon—your bond actively amplifies luck.', rxZh: '持續維持共同旅行或年度願景對齊，讓感情隨人生階段一起升級。', rxEn: 'Keep nurturing shared adventures and annual vision check-ins.' },
      communicationGap: { label: { 'zh-TW': '溝通落差・磨合考驗', en: 'Communication Friction' }, score: 62, compZh: `雙方在表達方式與情緒處理週期上不同頻，易因猜測引發誤會。`, compEn: 'Contrasting communication styles & emotional waves causing preventable misunderstandings.', rxZh: '採用「先講感受與需求、不指責動機」的對話公式，避開情緒高峰爭辯。', rxEn: 'Share needs calmly without attributing motives; pause arguments during emotional spikes.' },
      fadingSpark: { label: { 'zh-TW': '平淡乏味・需重新升溫', en: 'Routine / Fading Spark' }, score: 68, compZh: `日常瑣事覆蓋了金星原有的美感與新鮮體驗需求。`, compEn: 'Routine has temporarily dulled your Venus need for novelty and aesthetic joy.', rxZh: '本月主動規劃一次脫離日常場景的新鮮體驗，重啟兩人專屬約會儀式感。', rxEn: 'Plan an intentional out-of-routine shared experience this month to reignite romance.' },
      selfFocus: { label: { 'zh-TW': '專注自我成長・隨緣自在', en: 'Focused on Self-Growth' }, score: 86, compZh: `非常健康的主體性週期！先把自己修成發光磁場，自然吸引同等層次靈魂。`, compEn: 'Healthy sovereign chapter—elevating yourself naturally attracts equal-caliber resonance.', rxZh: '把注意力放在事業與身心升級，保持敞開而不強求的心態即是最佳桃花運。', rxEn: 'Channel energy into craft and vitality; relaxed openness is your strongest magnet.' },
    };
    const m = map[cur.lovePulse];
    dims.push({
      id: 'love',
      label: { 'zh-TW': '現行感情與人際實況', en: 'Current Love & Relationship Pulse' },
      currentChoiceLabel: m.label,
      alignmentScore: m.score,
      natalComparison: { 'zh-TW': m.compZh, en: m.compEn },
      prescription: { 'zh-TW': m.rxZh, en: m.rxEn },
    });
  }

  const overallAlignment =
    dims.length > 0
      ? Math.round(dims.reduce((acc, d) => acc + d.alignmentScore, 0) / dims.length)
      : 78;

  const lowest = [...dims].sort((a, b) => a.alignmentScore - b.alignmentScore)[0];
  const noteSuffixZh = cur.selfNote?.trim() ? `（已納入你的自述補充：「${cur.selfNote.trim()}」）` : '';
  const noteSuffixEn = cur.selfNote?.trim() ? ` (Incorporating your personal note: “${cur.selfNote.trim()}”)` : '';

  return {
    provided: true,
    overallAlignment,
    headline: {
      'zh-TW': `現行五維實況 × 24 門派先天命盤「順流校準度」為 ${overallAlignment}%。${lowest && lowest.alignmentScore < 72 ? `當前最優先調頻突破口在「${lowest.label['zh-TW']}」——先解開此處卡點，其餘四維能量將連鎖上揚！` : '你目前整體生活軌道與先天命盤高度契合，適合乘勢放大成果！'}${noteSuffixZh}`,
      en: `Current 5-Dimension Reality × 24-School Natal Alignment scores ${overallAlignment}%. ${lowest && lowest.alignmentScore < 72 ? `Primary leverage point right now is ${lowest.label.en}—clearing this bottleneck unlocks upward momentum across every other domain.` : 'Your real-world trajectory aligns cleanly with your natal blueprint—scale momentum boldly!'}${noteSuffixEn}`,
    },
    dimensions: dims,
  };
}

// 10. Grand Unified 24-School Master Executive Digest (終極歸納總結引擎)
export function buildMasterDigest(params: {
  targetYear: number;
  focusArea: FocusArea;
  userQuestion?: string;
  bazi: BaZiResult;
  ziwei: ZiWeiResult;
  iching: IChingResult;
  qimen: QiMenResult;
  nameology: NameologyResult;
  daLiuRen: DaLiuRenResult;
  tieban: TiebanResult;
  boneWeight: BoneWeightResult;
  fengShui: FengShuiResult;
  palmistryFace: PalmistryFaceResult;
  sanShiExtended: SanShiExtendedResult;
  heluoMeihua: HeluoMeihuaResult;
  auspiciousDates: AuspiciousDatesResult;
  astrology: AstrologyResult;
  westernPredictive: WesternPredictiveResult;
  vedic: VedicResult;
  tarot: TarotResult;
  lenormand: LenormandResult;
  numerology: NumerologyResult;
  kabbalah: KabbalahResult;
  runes: RunesResult;
  astroDice: AstroDiceResult;
  humanDesign: HumanDesignResult;
  geneKeys: GeneKeysResult;
  mayan: MayanResult;
  chakras: ChakraResult;
  enneagramAkashic: EnneagramAkashicResult;
  angelOracle: AngelOracleResult;
  monthlyForecast: MonthlyForecastItem[];
  currentStateDiagnosis: CurrentStateDiagnosis;
  overallResonanceScore: number;
}): MasterDigest {
  const {
    targetYear,
    focusArea,
    userQuestion,
    bazi,
    ziwei,
    iching,
    qimen,
    nameology,
    daLiuRen,
    tieban,
    boneWeight,
    fengShui,
    palmistryFace,
    sanShiExtended,
    heluoMeihua,
    auspiciousDates,
    astrology,
    westernPredictive,
    vedic,
    tarot,
    lenormand,
    numerology,
    kabbalah,
    runes,
    astroDice,
    humanDesign,
    geneKeys,
    mayan,
    chakras,
    enneagramAkashic,
    angelOracle,
    monthlyForecast,
    currentStateDiagnosis,
    overallResonanceScore,
  } = params;

  const favZh = bazi.favorableElements.map((e) => EL_ZH[e]).join('、');
  const peakMonths = [...monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 3);
  const cautionMonths = [...monthlyForecast].sort((a, b) => a.score - b.score).slice(0, 2);
  const sun = astrology.planets[0];
  const moon = astrology.planets[1];
  const venus = astrology.planets[3];
  const jupiter = astrology.planets[5];
  const pearlKey = geneKeys.spheres.find((s) => s.sequence === 'Pearl') || geneKeys.spheres[0];
  const lu = ziwei.fourTransformations.find((f) => f.type === 'Lu');
  const soulP = ziwei.palaces.find((p) => p.isSoulPalace) || ziwei.palaces[0];
  const soulStarZh = soulP.majorStars.map((s) => s.nameZh).join('、') || '空宮借對宮';
  const curDasha = vedic.dashas.find((d) => d.isCurrent) || vedic.dashas[0];
  const star9Dir = fengShui.flyingStarsGrid.find((x) => x.starNum === 9)?.direction['zh-TW'] || '吉方';
  const topDate = auspiciousDates.topDates[0];

  // 0. Direct Question Verdict First (先直答，再依據與邊界)
  const tarotAvg = tarot.cards.reduce((a, c) => a + c.energyScore, 0) / Math.max(1, tarot.cards.length);
  const meihuaFavorable =
    heluoMeihua.meihua.tiYongRelation['zh-TW'].includes('吉') ||
    heluoMeihua.meihua.tiYongRelation['zh-TW'].includes('比和');
  const meihuaCaution = heluoMeihua.meihua.tiYongRelation['zh-TW'].includes('警戒');
  const firdariaExpanding =
    westernPredictive.firdaria.majorLord.en.includes('Jupiter') ||
    westernPredictive.firdaria.majorLord.en.includes('Sun') ||
    westernPredictive.firdaria.majorLord.en.includes('Venus');
  const firdariaTempering =
    westernPredictive.firdaria.majorLord.en.includes('Saturn') ||
    westernPredictive.firdaria.majorLord.en.includes('South Node');

  const signalSum =
    (iching.primary.fortuneTone === 'auspicious' ? 2 : iching.primary.fortuneTone === 'cautious' ? -1 : 1) +
    (meihuaFavorable ? 2 : meihuaCaution ? -2 : 0) +
    (tarotAvg >= 0.4 ? 2 : tarotAvg <= -0.3 ? -1 : 0) +
    (sanShiExtended.sanShiUnited.harmonyScore >= 82 ? 2 : 0) +
    (firdariaExpanding ? 1 : firdariaTempering ? -1 : 0);

  const stance: DirectQuestionVerdict['stance'] =
    signalSum >= 5
      ? 'strong_go'
      : signalSum >= 2
      ? 'strategic_go'
      : signalSum >= 0
      ? 'cautious_wait'
      : 'pivot_needed';

  const stanceLabelMap: Record<DirectQuestionVerdict['stance'], BilingualText> = {
    strong_go: { 'zh-TW': '高勝率順勢進擊（Strong Go）', en: 'High-Confidence Green Light (Strong Go)' },
    strategic_go: { 'zh-TW': '擇時精準推進（Strategic Go）', en: 'Targeted Strategic Advance (Strategic Go)' },
    cautious_wait: { 'zh-TW': '先守後攻・補齊籌碼（Cautious Wait）', en: 'Consolidate & Wait for Cleaner Window' },
    pivot_needed: { 'zh-TW': '調換打法・先避鋒芒（Pivot Recommended）', en: 'Refine Terms / Pivot Strategy First' },
  };

  const focusNameMap: Record<FocusArea, BilingualText> = {
    overall: { 'zh-TW': `${targetYear} 整體命運與關鍵躍遷`, en: `${targetYear} Overall Life Trajectory` },
    career: { 'zh-TW': `${targetYear} 事業突破與職涯晉升`, en: `${targetYear} Career & Leadership` },
    wealth: { 'zh-TW': `${targetYear} 財富顯化與投資理財`, en: `${targetYear} Wealth & Assets` },
    love: { 'zh-TW': `${targetYear} 感情姻緣與核心關係`, en: `${targetYear} Love & Partnerships` },
    health: { 'zh-TW': `${targetYear} 身心健康與能量修復`, en: `${targetYear} Health & Vitality` },
    decision: { 'zh-TW': '當下重大抉擇成敗研判', en: 'Critical Decision Go / No-Go Verdict' },
    annual: { 'zh-TW': `${targetYear} 全年流年攻守佈局`, en: `${targetYear} Annual Strategic Blueprint` },
  };

  const hasCustomQuestion = Boolean(userQuestion?.trim());
  const questionLabel: BilingualText = hasCustomQuestion
    ? { 'zh-TW': `所問直斷：「${userQuestion!.trim()}」`, en: `Direct Oracle Verdict: "${userQuestion!.trim()}"` }
    : focusNameMap[focusArea];

  const directAnswer: DirectQuestionVerdict = {
    hasCustomQuestion,
    questionLabel,
    stance,
    stanceLabel: stanceLabelMap[stance],
    confidencePct: Math.min(96, Math.max(70, overallResonanceScore)),
    directAnswer:
      stance === 'strong_go' || stance === 'strategic_go'
        ? {
            'zh-TW': `直接結論：大勢可行且具明顯突破口。三式合一共振 ${sanShiExtended.sanShiUnited.harmonyScore}%（太乙落${sanShiExtended.taiyi.palaceName['zh-TW'].split('（')[0]}）、西洋小限開啟第 ${westernPredictive.profection.profectedHouse} 宮（主星${westernPredictive.profection.timeLord['zh-TW']}），配合梅花「${heluoMeihua.meihua.tiYongRelation['zh-TW']}」與易經「${iching.primary.nameZh}」，建議抓緊黃金窗口主動推進，切莫猶豫錯失主場。`,
            en: `Direct Answer: Favorable to proceed strategically. San Shi United (${sanShiExtended.sanShiUnited.harmonyScore}%), House ${westernPredictive.profection.profectedHouse} Annual Profection (${westernPredictive.profection.timeLord.en}), Meihua (${heluoMeihua.meihua.tiYongRelation.en}), and I Ching (${iching.primary.nameEn}) support decisive execution during peak windows.`,
          }
        : {
            'zh-TW': `直接結論：先調校方案再出手，切忌情緒硬推。雖然本命格局（${bazi.geJu.name['zh-TW'].split('（')[0]}）底氣充足，但即時觸機見「${heluoMeihua.meihua.tiYongRelation['zh-TW']}」且西洋法達行${westernPredictive.firdaria.majorLord['zh-TW']}限提醒須控風險；建議先補強條款、避開低谷月，待 ${peakMonths[0]?.monthLabel['zh-TW']} 或首選吉日（${topDate?.dateStr}）再正式拍板。`,
            en: `Direct Answer: Refine terms before committing full capital. Your natal structure is solid, yet tactical timing (${heluoMeihua.meihua.tiYongRelation.en}) and ${westernPredictive.firdaria.majorLord.en} Firdaria call for sharper risk controls until ${peakMonths[0]?.monthLabel.en} or Golden Date ${topDate?.dateStr}.`,
          },
    bestWindow: {
      'zh-TW': `近期首選吉日：${topDate?.dateStr}（${topDate?.dayGanZhi}・${topDate?.zhiXing}日・${topDate?.score}分）｜年度高峰月：${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')}`,
      en: `Next Golden Date: ${topDate?.dateStr} (${topDate?.score}/100) | Peak Months: ${peakMonths.map((m) => m.monthLabel.en).join(', ')}`,
    },
    citations: ['E1', 'E2', 'E3', 'E11', 'E12', 'E13', 'E15', 'E17'],
  };

  // 1. One-Sentence Master Verdict
  const oneSentenceVerdict: BilingualText = {
    'zh-TW': `一句話定乾坤：你是天生自帶「${bazi.geJu.name['zh-TW'].split('（')[0]} × ${sun.sign['zh-TW']} × ${humanDesign.type['zh-TW'].split(' ')[0]}」格局的「${enneagramAkashic.akashicArchetype['zh-TW'].match(/「(.+?)」/)?.[1] ?? '靈魂原型'}」；${targetYear} 年在西洋小限第 ${westernPredictive.profection.profectedHouse} 宮（${westernPredictive.profection.timeLord['zh-TW']}領銜）與三式合一加持下，贏面最大的打法是聚焦「${favZh}」賽道並在 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 重手發力。`,
    en: `One-Line Verdict: You carry the ${bazi.geJu.name.en} × ${sun.sign.en} Sun × ${humanDesign.typeCode} blueprint; with House ${westernPredictive.profection.profectedHouse} Profection (${westernPredictive.profection.timeLord.en}) and San Shi alignment, focus on ${bazi.favorableElements.join('/')} arenas during ${peakMonths.map((m) => m.monthLabel.en).join(', ')}.`,
  };

  // 2. 3 Golden DOs & 3 Strict DON'Ts
  const lowestCurrent = currentStateDiagnosis.provided
    ? [...currentStateDiagnosis.dimensions].sort((a, b) => a.alignmentScore - b.alignmentScore)[0]
    : undefined;

  const threeDos: BilingualText[] = [
    {
      'zh-TW': `【必做 1 · 擇時鎖定主戰場】重大簽約與啟動優先選在 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 或近期黃金吉日（${topDate?.dateStr} ${topDate?.bestHours[0] || ''}），並套用人類圖「${humanDesign.authority['zh-TW'].split('（')[0]}」拍板。`,
      en: `[DO #1 · Golden Timing] Schedule key launches on ${topDate?.dateStr} or in ${peakMonths.map((m) => m.monthLabel.en).join(', ')}, filtered via ${humanDesign.authority.en.split('(')[0].trim()}.`,
    },
    {
      'zh-TW': `【必做 2 · 吃透流年主宮與吉方】緊扣西洋小限第 ${westernPredictive.profection.profectedHouse} 宮與太陽返照第 ${westernPredictive.solarReturn.sunHouse} 宮議題，聚焦「${bazi.suitableIndustries[0]['zh-TW']}」，借重八宅「${fengShui.auspiciousDirections[0]?.direction['zh-TW']}」與奇門「${qimen.bestDirection['zh-TW'].split('（')[0]}」。`,
      en: `[DO #2 · Align Annual Arena] Leverage House ${westernPredictive.profection.profectedHouse} Profection & Solar Return H${westernPredictive.solarReturn.sunHouse} themes in ${bazi.suitableIndustries[0].en}.`,
    },
    lowestCurrent
      ? {
          'zh-TW': `【必做 3 · 立即修復現行卡點（${lowestCurrent.label['zh-TW']}）】${lowestCurrent.prescription['zh-TW']}`,
          en: `[DO #3 · Clear Current Bottleneck (${lowestCurrent.label.en})] ${lowestCurrent.prescription.en}`,
        }
      : {
          'zh-TW': `【必做 3 · 能量護城河】每日保留 15–30 分鐘獨處淨空 ${humanDesign.openCenters.length} 個開放中心，重點滋養「${chakras.needsCareChakra['zh-TW']}」以維持全年高峰續航力。`,
          en: `[DO #3 · Vitality Moat] Protect 15–30 min daily solitary reset for your ${humanDesign.openCenters.length} open center(s) and nourish your ${chakras.needsCareChakra.en}.`,
        },
  ];

  const threeDonts: BilingualText[] = [
    {
      'zh-TW': `【忌做 1 · 忌逆勢硬扛與犯沖日】在 ${cautionMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 警戒月、奇門警示方「${qimen.cautionDirection['zh-TW'].split('（')[0]}」及黃曆沖本命日（如 ${auspiciousDates.avoidDates[0]?.dateStr || '歲破日'}），切忌倉促簽約或加槓桿。`,
      en: `[DON'T #1 · Avoid Clash Days & Troughs] Skip risky bets during ${cautionMonths.map((m) => m.monthLabel.en).join(' & ')} or natal clash day ${auspiciousDates.avoidDates[0]?.dateStr || ''}.`,
    },
    {
      'zh-TW': `【忌做 2 · 忌落入陰影與非自己】當感覺到「${humanDesign.notSelfTheme['zh-TW'].split(' ')[0]}」或基因陰影「${geneKeys.spheres[0].shadow['zh-TW']}」浮現時，立刻暫停——這代表你正在為滿足別人期待而做錯配的事。`,
      en: `[DON'T #2 · Refuse Conditioning] Pause immediately whenever ${humanDesign.notSelfTheme.en} or Shadow (${geneKeys.spheres[0].shadow.en}) spikes.`,
    },
    {
      'zh-TW': `【忌做 3 · 忌短線焦慮破財】切勿因珍珠陰影「${pearlKey.shadow['zh-TW']}」跟風追高或替人情作保；先守住 60% 穩健核心資產與健康睡眠，財運反而自然倍增。`,
      en: `[DON'T #3 · No Anxious Speculation] Never chase hype out of Pearl Shadow (${pearlKey.shadow.en}); protect core liquidity and restorative sleep first.`,
    },
  ];

  // 2.5 Four-Quadrant Consulting Strategy (機會 / 風險 / 時機 / 行動 — with [E#] citations)
  const fourQuadrants: FourQuadrantStrategy = {
    opportunities: [
      {
        text: {
          'zh-TW': `主舞台放大：西洋小限激活「${westernPredictive.profection.houseTheme['zh-TW']}」，木星本命第 ${jupiter.house} 宮與紫微化祿「${lu?.palace['zh-TW'] || '財官位'}」同步打開資源口。`,
          en: `Primary Upside: Annual Profection opens ${westernPredictive.profection.houseTheme.en}, reinforced by Jupiter H${jupiter.house} and Zi Wei Hua Lu.`,
        },
        citations: ['E2', 'E14', 'E15'],
      },
      {
        text: {
          'zh-TW': `三式天時地利：太乙落${sanShiExtended.taiyi.palaceName['zh-TW']}，配合奇門最佳方位「${qimen.bestDirection['zh-TW'].split('（')[0]}」與金口貴神「${sanShiExtended.jinkou.guiShen['zh-TW']}」，利於主動結盟與拿下高價值訂單。`,
          en: `Macro Tailwind: Taiyi (${sanShiExtended.taiyi.palaceName.en}) + Qi Men (${qimen.bestDirection.en}) + Jinkou (${sanShiExtended.jinkou.guiShen.en}) favor alliances.`,
        },
        citations: ['E4', 'E6', 'E11'],
      },
    ],
    risks: [
      {
        text: {
          'zh-TW': `法達與行運提醒：波斯法達行【${westernPredictive.firdaria.majorLord['zh-TW']} × ${westernPredictive.firdaria.subLord['zh-TW']}】限，${westernPredictive.solarArcAndTransits.activeTransits[0]?.interpretation['zh-TW'] || '切忌過度分散戰線。'}`,
          en: `Firdaria & Transit Guardrail: ${westernPredictive.firdaria.majorLord.en}/${westernPredictive.firdaria.subLord.en} period — ${westernPredictive.solarArcAndTransits.activeTransits[0]?.interpretation.en || 'avoid overextension.'}`,
        },
        citations: ['E15', 'E16'],
      },
      {
        text: {
          'zh-TW': `身心與情緒盲點：人類圖 ${humanDesign.openCenters.length} 個開放中心易吸收外界焦慮，留意「${chakras.needsCareChakra['zh-TW']}」失衡與流月低谷（${cautionMonths.map((m) => m.monthLabel['zh-TW']).join('、')}）誤判。`,
          en: `Energetic Blind Spot: ${humanDesign.openCenters.length} open HD center(s) absorb outside pressure—guard ${chakras.needsCareChakra.en} during ${cautionMonths.map((m) => m.monthLabel.en).join(' & ')}.`,
        },
        citations: ['E1', 'E23', 'E26'],
      },
    ],
    timingWindows: [
      {
        text: {
          'zh-TW': `近期黃金吉日首選：${topDate?.dateStr}（${topDate?.lunarDateZh}・${topDate?.dayGanZhi}・${topDate?.zhiXing}日・${topDate?.score}分），黃金吉時 ${topDate?.bestHours.slice(0, 2).join('、')}。`,
          en: `Immediate Golden Date: ${topDate?.dateStr} (${topDate?.dayGanZhi}, ${topDate?.score}/100), prime hours ${topDate?.bestHours.slice(0, 2).join(', ')}.`,
        },
        citations: ['E13'],
      },
      {
        text: {
          'zh-TW': `${targetYear} 年度衝刺高峰月：${peakMonths.map((m) => `${m.monthLabel['zh-TW']}(${m.score}分)`).join('、')}；太陽返照重啟點：${westernPredictive.solarReturn.exactLocalDisplay.slice(0, 16)}。`,
          en: `${targetYear} Peak Months: ${peakMonths.map((m) => `${m.monthLabel.en}(${m.score})`).join(', ')} | Solar Return reset: ${westernPredictive.solarReturn.exactLocalDisplay.slice(0, 16)}.`,
        },
        citations: ['E1', 'E15', 'E19'],
      },
    ],
    actionDirectives: [
      {
        text: {
          'zh-TW': `戰略落地：${sanShiExtended.sanShiUnited.strategicDirective['zh-TW']}`,
          en: `Execution Playbook: ${sanShiExtended.sanShiUnited.strategicDirective.en}`,
        },
        citations: ['E11', 'E12'],
      },
      {
        text: {
          'zh-TW': `心法錨點：活出基因天賦「${geneKeys.spheres[0].gift['zh-TW']}」與瑪雅 Kin ${mayan.kin}「${mayan.seal.keyword['zh-TW']}」，並於「黃金擇日」分頁為每次重大行動挑選零沖犯吉日。`,
          en: `Mindset Anchor: Embody Gene Key Gift (${geneKeys.spheres[0].gift.en}) & Kin ${mayan.kin}, using the Auspicious Date tab before signing or launching.`,
        },
        citations: ['E13', 'E24', 'E25'],
      },
    ],
  };

  // 2.6 Independent Convergences vs Honest Divergences (合參鐵律：共識與分歧分開揭露，絕不偷偷平均！)
  const convergences: MasterDigest['convergences'] = [
    {
      text: {
        'zh-TW': `【本命天賦強共識】八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」[E1]、紫微命宮「${soulStarZh}」[E2]、西洋太陽「${sun.sign['zh-TW']}」[E14] 與人類圖「${humanDesign.type['zh-TW'].split(' ')[0]} ${humanDesign.profile}」[E23] 獨立同指：您具備高度不可替代的專業原型與個人品牌潛力。`,
        en: `[Core Archetype Consensus] BaZi [E1], Zi Wei [E2], Tropical Sun [E14], and Human Design [E23] independently verify a distinct, high-leverage specialist blueprint.`,
      },
      citations: ['E1', 'E2', 'E14', 'E23'],
    },
    {
      text: {
        'zh-TW': `【流年時空交匯】西洋小限第 ${westernPredictive.profection.profectedHouse} 宮（主星${westernPredictive.profection.timeLord['zh-TW']}）[E15]、流年數 ${numerology.personalYear} [E19] 與八字流月高峰（${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')}）[E1] 共同框出今年最值得押注的黃金發力窗。`,
        en: `[Annual Timing Lock] House ${westernPredictive.profection.profectedHouse} Profection [E15], Personal Year ${numerology.personalYear} [E19], and BaZi Peak Months [E1] align on your prime execution windows.`,
      },
      citations: ['E1', 'E15', 'E19'],
    },
    {
      text: {
        'zh-TW': `【三式×河洛空間動能】太乙第 ${sanShiExtended.taiyi.bureauNumber} 局 [E11]、奇門「${qimen.bestDirection['zh-TW'].split('（')[0]}」[E4] 與八宅生氣「${fengShui.auspiciousDirections[0]?.direction['zh-TW']}」[E9] 同調指向高勝率行動方向。`,
        en: `[Directional Synergy] Taiyi Bureau #${sanShiExtended.taiyi.bureauNumber} [E11], Qi Men [E4], and BaZhai Sheng Qi [E9] converge on aligned directional leverage.`,
      },
      citations: ['E4', 'E9', 'E11'],
    },
  ];

  const divergences: HeCanDivergenceItem[] = [];

  // Divergence Check 1: Macro expansion vs Tactical caution (or vice-versa)
  if (meihuaCaution || tarotAvg < 0) {
    divergences.push({
      topic: { 'zh-TW': '長線大運進取 vs 短線觸機偏謹慎', en: 'Long-Term Growth vs. Short-Term Tactical Caution' },
      sideA: {
        school: { 'zh-TW': '八字／三式合一宏觀盤', en: 'BaZi & San Shi Macro' },
        citeId: 'E11',
        stance: {
          'zh-TW': `中長期格局具擴張潛力（三式共振 ${sanShiExtended.sanShiUnited.harmonyScore}%、高峰月達 ${peakMonths[0]?.score} 分）。`,
          en: `Medium-term trajectory favors expansion (San Shi ${sanShiExtended.sanShiUnited.harmonyScore}%, peak month ${peakMonths[0]?.score}).`,
        },
      },
      sideB: {
        school: { 'zh-TW': '梅花易數／塔羅即時占卜', en: 'Meihua & Tarot Tactical' },
        citeId: meihuaCaution ? 'E12' : 'E17',
        stance: {
          'zh-TW': `即時占象提示「${meihuaCaution ? heluoMeihua.meihua.tiYongRelation['zh-TW'] : tarot.overallEnergy['zh-TW']}」，當下直接硬衝易遇條款阻力。`,
          en: `Immediate oracle flags caution (${meihuaCaution ? heluoMeihua.meihua.tiYongRelation.en : tarot.overallEnergy.en})—forcing now invites friction.`,
        },
      },
      resolutionAdvice: {
        'zh-TW': '【不平均取捨法】長線方向看對（保留戰略目標），但短線 2–4 週先以梅花／塔羅為準「慢簽細審」，等進入黃金吉日（E13）再出手！',
        en: '[Resolution — Never Average] Keep the long-term goal, yet honor the short-term tactical brake for 2–4 weeks until your next Golden Date [E13].',
      },
    });
  } else if (firdariaTempering || westernPredictive.solarArcAndTransits.activeTransits.some((t) => t.tone === 'challenge')) {
    divergences.push({
      topic: { 'zh-TW': '即時占卜順風 vs 西洋推運土星／行運壓力', en: 'Optimistic Oracles vs. Western Structural Pressure' },
      sideA: {
        school: { 'zh-TW': '梅花易數／易經即時卦', en: 'Meihua & I Ching' },
        citeId: 'E12',
        stance: {
          'zh-TW': `即時卦象呈「${heluoMeihua.meihua.tiYongRelation['zh-TW']}」與「${iching.primary.nameZh}」，主短線推事順手、容易看到初步成果。`,
          en: `Live divination reads ${heluoMeihua.meihua.tiYongRelation.en} & ${iching.primary.nameEn}—smooth short-term traction.`,
        },
      },
      sideB: {
        school: { 'zh-TW': '西洋深度推運（法達／外行星過境）', en: 'Western Predictive (Firdaria/Transits)' },
        citeId: 'E15',
        stance: {
          'zh-TW': `法達行【${westernPredictive.firdaria.majorLord['zh-TW']}】或行運見考驗相位，代表制度合規與長期承壓度將被檢驗。`,
          en: `${westernPredictive.firdaria.majorLord.en} Firdaria or hard outer transit stress-tests long-term durability and compliance.`,
        },
      },
      resolutionAdvice: {
        'zh-TW': '【不平均取捨法】短線可大膽搶佔先機，但所有合作與資產配置必須按西洋推運標準「白紙黑字、留足現金緩衝」，切勿樂極忘險。',
        en: '[Resolution — Never Average] Seize near-term momentum, while building airtight contracts and cash buffers to pass the Western structural test.',
      },
    });
  }

  // Divergence Check 2: Tropical vs Sidereal Vedic zodiac perspective (always educational & transparent!)
  if (sun.sign['zh-TW'] !== vedic.siderealSun.sign['zh-TW'].split(' ')[0]) {
    divergences.push({
      topic: { 'zh-TW': '西洋回歸黃道 vs 印度吠陀恒星黃道（約 24° 歲差視角）', en: 'Tropical Western vs. Sidereal Vedic Zodiac (~24° Ayanamsa)' },
      sideA: {
        school: { 'zh-TW': '西洋熱帶占星（季節心理原型）', en: 'Tropical Astrology (Psychological)' },
        citeId: 'E14',
        stance: {
          'zh-TW': `太陽落「${sun.sign['zh-TW']}」、月亮落「${moon.sign['zh-TW']}」，著重現代心理動機、外在表現與自我實現模式。`,
          en: `Tropical Sun ${sun.sign.en} / Moon ${moon.sign.en} highlights psychological drive and outward self-expression.`,
        },
      },
      sideB: {
        school: { 'zh-TW': '印度吠陀占星（恒星業力事件）', en: 'Vedic Jyotish (Karmic / Events)' },
        citeId: 'E16',
        stance: {
          'zh-TW': `扣除 Lahiri 歲差 ${vedic.ayanamsaDeg.toFixed(2)}° 後，恒星月亮落「${vedic.siderealMoon.sign['zh-TW']}（${vedic.nakshatra.name['zh-TW']}）」，主實際命運事件與 ${curDasha.lord['zh-TW']} 大運主軸。`,
          en: `Sidereal Moon in ${vedic.siderealMoon.sign.en} (${vedic.nakshatra.name.en}) governs tangible karmic events under ${curDasha.lord.en} Mahadasha.`,
        },
      },
      resolutionAdvice: {
        'zh-TW': '【雙軌並用口徑】兩者皆正確而非計算錯誤：看「內在性格動機與人際風格」採熱帶盤 [E14]，看「具體事件大運與業力節點」採吠陀大運 [E16]。',
        en: '[Dual-Track Protocol] Both are astronomically exact: read [E14] for psychological style and [E16] for concrete karmic/Dasha timing.',
      },
    });
  }

  // Divergence Check 3: High outward drive vs Somatic/Energy pacing
  divergences.push({
    topic: { 'zh-TW': '外向推進野心 vs 身心節律負荷', en: 'Outward Ambition vs. Somatic Energy Bandwidth' },
    sideA: {
      school: { 'zh-TW': '太乙／流年推運進攻面', en: 'Taiyi & Annual Momentum' },
      citeId: 'E11',
      stance: {
        'zh-TW': `${sanShiExtended.taiyi.stance['zh-TW']}，目標年具備明顯破局與升級動機。`,
        en: `${sanShiExtended.taiyi.stance.en}—strong drive for breakthrough in ${targetYear}.`,
      },
    },
    sideB: {
      school: { 'zh-TW': '人類圖開放中心 × 七大脈輪', en: 'Human Design & 7 Chakras' },
      citeId: 'E23',
      stance: {
        'zh-TW': `您有 ${humanDesign.openCenters.length} 個開放能量中心且優先需修復「${chakras.needsCareChakra['zh-TW']}」，若靠硬撐加班易觸發非自己消耗。`,
        en: `${humanDesign.openCenters.length} open center(s) and ${chakras.needsCareChakra.en} need intentional recovery—hustle without rest triggers burnout.`,
      },
    },
    resolutionAdvice: {
      'zh-TW': '【節奏優先級】贏的關鍵不是「拼工時」，而是「抓高分月重拳出擊＋平常保護睡眠與獨處回血」，以高頻狀態替代低效勤奮。',
      en: '[Pacing Rule] Win through precision timing rather than raw hours—sprint inside peak windows and fiercely guard sleep/recovery in between.',
    },
  });

  // 3. 6-Theme East(13) × West(9) × Holistic(6) Tri-Pillar Consensus Rollup (28 Schools)
  const triPillarRollup: TriPillarRollupRow[] = [
    {
      domainId: 'identity',
      domainLabel: { 'zh-TW': '人物性格與天賦', en: 'Personality & Gifts' },
      consensusCount: 25,
      easternSummary: {
        'zh-TW': `八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」、紫微命宮「${soulStarZh}」、河洛元堂第 ${heluoMeihua.heluo.yuantangLine} 爻、稱骨「${boneWeight.weightDisplayZh}」。`,
        en: `BaZi ${bazi.geJu.name.en}, Zi Wei ${soulStarZh}, Heluo Line ${heluoMeihua.heluo.yuantangLine}, Bone ${boneWeight.totalLiang} Liang.`,
      },
      westernSummary: {
        'zh-TW': `太陽${sun.sign['zh-TW']}／月亮${moon.sign['zh-TW']}／上升${astrology.ascendant.sign['zh-TW']}、吠陀「${vedic.nakshatra.name['zh-TW'].split(' ')[0]}」、卡巴拉「${kabbalah.dominantSephirah.name['zh-TW'].split(' ')[1]}」。`,
        en: `${sun.sign.en}/${moon.sign.en}/${astrology.ascendant.sign.en}, Vedic ${vedic.nakshatra.name.en}, Kabbalah ${kabbalah.dominantSephirah.name.en}.`,
      },
      holisticSummary: {
        'zh-TW': `人類圖「${humanDesign.type['zh-TW'].split(' ')[0]} ${humanDesign.profile}」、瑪雅 Kin ${mayan.kin}、九型 ${enneagramAkashic.wing}。`,
        en: `HD ${humanDesign.typeCode} (${humanDesign.profile}), Mayan Kin ${mayan.kin}, Enneagram ${enneagramAkashic.wing}.`,
      },
      unifiedVerdict: {
        'zh-TW': `外柔內剛／專業感極強的策略創造型人才，越做自己真正熱愛且具原創性的事，磁場與貴人越強。`,
        en: `Distinctive strategic creator—authenticity and specialized originality are your strongest life multipliers.`,
      },
    },
    {
      domainId: 'career',
      domainLabel: { 'zh-TW': '事業格局與舞台', en: 'Career & Calling' },
      consensusCount: 24,
      easternSummary: {
        'zh-TW': `喜用五行「${favZh}」、三式合一（共振 ${sanShiExtended.sanShiUnited.harmonyScore}%）、奇門「${qimen.bestDirection['zh-TW'].split('（')[0]}」、八宅生氣「${fengShui.auspiciousDirections[0]?.direction['zh-TW']}」。`,
        en: `Favorable ${bazi.favorableElements.join('/')}, San Shi ${sanShiExtended.sanShiUnited.harmonyScore}%, Qi Men ${qimen.bestDirection.en}.`,
      },
      westernSummary: {
        'zh-TW': `天頂「${astrology.midheaven.sign['zh-TW']}」、小限第 ${westernPredictive.profection.profectedHouse} 宮（${westernPredictive.profection.timeLord['zh-TW']}）、法達「${westernPredictive.firdaria.majorLord['zh-TW']}」大限。`,
        en: `${astrology.midheaven.sign.en} MC, H${westernPredictive.profection.profectedHouse} Profection, ${westernPredictive.firdaria.majorLord.en} Firdaria.`,
      },
      holisticSummary: {
        'zh-TW': `基因志業天賦「${geneKeys.spheres[0].gift['zh-TW']}」、阿卡西「${enneagramAkashic.akashicArchetype['zh-TW'].match(/「(.+?)」/)?.[1] ?? '靈魂原型'}」。`,
        en: `Life’s Work Gift (${geneKeys.spheres[0].gift.en}), ${enneagramAkashic.akashicArchetype.en}.`,
      },
      unifiedVerdict: {
        'zh-TW': `最適合走「高專業護城河＋品牌影響力」路線，優先深耕「${bazi.suitableIndustries[0]['zh-TW'].split('、')[0]}」等喜用領域，忌打雜消耗。`,
        en: `Build an irreplaceable specialist brand in ${bazi.suitableIndustries[0].en} rather than spreading thin.`,
      },
    },
    {
      domainId: 'wealth',
      domainLabel: { 'zh-TW': '財富與資產策略', en: 'Wealth & Cashflow' },
      consensusCount: 23,
      easternSummary: {
        'zh-TW': `紫微化祿落「${lu?.palace['zh-TW'] || '本命'}」、奇門生門「${qimen.domainVectors[1]?.direction['zh-TW']}」、金口貴神「${sanShiExtended.jinkou.guiShen['zh-TW']}」。`,
        en: `Zi Wei Hua Lu (${lu?.palace.en || 'Natal'}), Qi Men Life Door, Jinkou ${sanShiExtended.jinkou.guiShen.en}.`,
      },
      westernSummary: {
        'zh-TW': `生命靈數主命 ${numerology.lifePath} × 流年數 ${numerology.personalYear}、太陽返照第 ${westernPredictive.solarReturn.sunHouse} 宮、雷諾曼結局「${lenormand.cards[4].name['zh-TW']}」。`,
        en: `LP ${numerology.lifePath} × PY ${numerology.personalYear}, SR Sun H${westernPredictive.solarReturn.sunHouse}, Lenormand ${lenormand.cards[4].name.en}.`,
      },
      holisticSummary: {
        'zh-TW': `基因珍珠繁榮密碼「${pearlKey.gift['zh-TW']}」、天使數字頻率「${angelOracle.primaryNumber}」。`,
        en: `Gene Keys Pearl (${pearlKey.gift.en}), Angel frequency ${angelOracle.primaryNumber}.`,
      },
      unifiedVerdict: {
        'zh-TW': `正財與複利資產遠勝短線博弈！用專業定價與權益／長期配置滾雪球，${targetYear} 財源入口在「${lu?.palace['zh-TW'] || '核心專業'}」。`,
        en: `Compounding value & pricing power beat speculation; anchor ${targetYear} income via ${lu?.palace.en || 'core mastery'}.`,
      },
    },
    {
      domainId: 'love',
      domainLabel: { 'zh-TW': '感情姻緣與人際', en: 'Love & Allies' },
      consensusCount: 23,
      easternSummary: {
        'zh-TW': `紫微夫妻宮主星特質、奇門六合「${qimen.domainVectors[3]?.direction['zh-TW']}」、八宅延年「${fengShui.auspiciousDirections[2]?.direction['zh-TW']}」。`,
        en: `Zi Wei Spouse Palace, Qi Men Liu He (${qimen.domainVectors[3]?.direction.en}), BaZhai Yan Nian.`,
      },
      westernSummary: {
        'zh-TW': `金星「${venus.sign['zh-TW']}」(第${venus.house}宮) × 月亮「${moon.sign['zh-TW']}」、塔羅情感能量。`,
        en: `Venus in ${venus.sign.en} (H${venus.house}) × Moon in ${moon.sign.en}.`,
      },
      holisticSummary: {
        'zh-TW': `人類圖「${humanDesign.definition['zh-TW'].split('（')[0]}」互動距離、金星鎖鑰天賦「${(geneKeys.spheres[4] || geneKeys.spheres[0]).gift['zh-TW']}」。`,
        en: `HD ${humanDesign.definition.en.split('(')[0].trim()}, Venus Key Gift (${(geneKeys.spheres[4] || geneKeys.spheres[0]).gift.en}).`,
      },
      unifiedVerdict: {
        'zh-TW': `重質不重量！需要能尊重你獨立節奏、價值觀同頻的盟友型伴侶；直接溫和講清界線最能讓關係長青。`,
        en: `Quality over noise: seek an equal-value ally who honors your space; warm, direct boundaries sustain intimacy.`,
      },
    },
    {
      domainId: 'health',
      domainLabel: { 'zh-TW': '身心健康與能量', en: 'Health & Energy' },
      consensusCount: 24,
      easternSummary: {
        'zh-TW': `八字五行偏弱需調理臟腑、紫微疾厄宮、八宅天醫方「${fengShui.auspiciousDirections[1]?.direction['zh-TW']}」。`,
        en: `BaZi weakest element care, Zi Wei Health Palace, BaZhai Tian Yi (${fengShui.auspiciousDirections[1]?.direction.en}).`,
      },
      westernSummary: {
        'zh-TW': `星盤元素偏重提醒作息平衡、外行星行運與法達身心節律。`,
        en: `Chart element balance & predictive pacing cues.`,
      },
      holisticSummary: {
        'zh-TW': `人類圖 ${humanDesign.openCenters.length} 個開放中心減壓、七大脈輪優先修復「${chakras.needsCareChakra['zh-TW']}」。`,
        en: `${humanDesign.openCenters.length} open HD center(s), priority care for ${chakras.needsCareChakra.en}.`,
      },
      unifiedVerdict: {
        'zh-TW': `你的疲勞多源自「神經緊繃與吸收外界壓力」而非體力本身；保護睡前 30 分鐘離線與規律運動即可大幅拉升元氣。`,
        en: `Fatigue stems mainly from absorbed stress & nervous overload—protect 30-min offline sleep wind-downs and steady movement.`,
      },
    },
    {
      domainId: 'timing',
      domainLabel: { 'zh-TW': `${targetYear} 流年、推運與黃金擇日`, en: `${targetYear} Timing, Transits & Golden Dates` },
      consensusCount: 26,
      easternSummary: {
        'zh-TW': `三式合一（太乙第${sanShiExtended.taiyi.bureauNumber}局）、梅花「${heluoMeihua.meihua.tiYongRelation['zh-TW'].split('（')[0]}」、易經「${iching.primary.nameZh}」、首選吉日 ${topDate?.dateStr}。`,
        en: `San Shi (Taiyi #${sanShiExtended.taiyi.bureauNumber}), Meihua (${heluoMeihua.meihua.tiYongRelation.en}), Top Date ${topDate?.dateStr}.`,
      },
      westernSummary: {
        'zh-TW': `太陽返照第 ${westernPredictive.solarReturn.sunHouse} 宮、小限第 ${westernPredictive.profection.profectedHouse} 宮、法達「${westernPredictive.firdaria.majorLord['zh-TW']}」、塔羅「${tarot.cards[tarot.cards.length - 1].name['zh-TW']}」。`,
        en: `Solar Return H${westernPredictive.solarReturn.sunHouse}, H${westernPredictive.profection.profectedHouse} Profection, ${westernPredictive.firdaria.majorLord.en} Firdaria.`,
      },
      holisticSummary: {
        'zh-TW': `流年數 ${numerology.personalYear}、天使數字「${angelOracle.primaryNumber}」、12 流月高峰「${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')}」。`,
        en: `Personal Year ${numerology.personalYear}, Angel ${angelOracle.primaryNumber}, Peak months ${peakMonths.map((m) => m.monthLabel.en).join(', ')}.`,
      },
      unifiedVerdict: {
        'zh-TW': `全年呈「擇時發力、穩中突破」走勢：近期善用 ${topDate?.dateStr} 啟動，全年鎖定 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 果斷收割！`,
        en: `Strategic pacing wins ${targetYear}: initiate on ${topDate?.dateStr} and harvest boldly in ${peakMonths.map((m) => m.monthLabel.en).join(', ')}.`,
      },
    },
  ];

  // 4. Q1 / Q2 / Q3 / Q4 Quarterly Roadmap
  const quarters: { q: 'Q1' | 'Q2' | 'Q3' | 'Q4'; zh: string; en: string; idxs: [number, number, number] }[] = [
    { q: 'Q1', zh: 'Q1 春季（1–3月）', en: 'Q1 · Jan–Mar', idxs: [0, 1, 2] },
    { q: 'Q2', zh: 'Q2 夏季（4–6月）', en: 'Q2 · Apr–Jun', idxs: [3, 4, 5] },
    { q: 'Q3', zh: 'Q3 秋季（7–9月）', en: 'Q3 · Jul–Sep', idxs: [6, 7, 8] },
    { q: 'Q4', zh: 'Q4 冬季（10–12月）', en: 'Q4 · Oct–Dec', idxs: [9, 10, 11] },
  ];

  const quarterlyRoadmap: QuarterlyStrategy[] = quarters.map((qt) => {
    const slice = qt.idxs.map((i) => monthlyForecast[i]).filter(Boolean);
    const avg = Math.round(slice.reduce((a, b) => a + b.score, 0) / Math.max(1, slice.length));
    const best = [...slice].sort((a, b) => b.score - a.score)[0];
    const stanceQt: BilingualText =
      avg >= 80
        ? { 'zh-TW': '全速衝刺・收割爆發期', en: 'Peak Offense & Harvest' }
        : avg >= 72
        ? { 'zh-TW': '順勢擴張・合作推進期', en: 'Expansion & Alliances' }
        : avg >= 64
        ? { 'zh-TW': '穩中打磨・蓄能佈局期', en: 'Build & Consolidate' }
        : { 'zh-TW': '守成風控・休養校準期', en: 'Defense, Audit & Rest' };

    return {
      quarter: qt.q,
      label: { 'zh-TW': qt.zh, en: qt.en },
      avgScore: avg,
      stance: stanceQt,
      summary: {
        'zh-TW': `本季亮點月份為「${best?.monthLabel['zh-TW']}（${best?.score}分・${best?.focusDomain['zh-TW']}）」。${best?.actionTip['zh-TW'] || ''}`,
        en: `Lead month: ${best?.monthLabel.en} (${best?.score}/100 · ${best?.focusDomain.en}). ${best?.actionTip.en || ''}`,
      },
    };
  });

  // 5. Compact 28-School Clickable At-a-Glance Index (Eastern 13, Western 9, Holistic 6)
  const schoolIndex: SchoolIndexItem[] = [
    // Eastern 1-13
    { id: 'school-1', number: 1, pillar: 'eastern', name: { 'zh-TW': '八字命理 [E1]', en: 'BaZi [E1]' }, keyTag: { 'zh-TW': `${bazi.dayMaster.stem}日主 · ${bazi.geJu.name['zh-TW'].split('（')[0]}`, en: `${bazi.dayMaster.stem} · ${bazi.geJu.name.en.split('(')[0].trim()}` }, oneLiner: { 'zh-TW': `喜用五行「${favZh}」，現處穩定推進格局。`, en: `Favorable ${bazi.favorableElements.join('/')}.` } },
    { id: 'school-2', number: 2, pillar: 'eastern', name: { 'zh-TW': '紫微斗數 [E2]', en: 'Zi Wei [E2]' }, keyTag: { 'zh-TW': `${soulStarZh} · ${ziwei.fiveElementsClass['zh-TW']}`, en: ziwei.fiveElementsClass.en }, oneLiner: { 'zh-TW': `${ziwei.bodyPalaceName['zh-TW']}，${targetYear} 流年「${ziwei.horoscope?.yearlyGanZhi || ''}」飛星四化啟動。`, en: `${ziwei.bodyPalaceName.en}; ${targetYear} Flying Stars active.` } },
    { id: 'school-3', number: 3, pillar: 'eastern', name: { 'zh-TW': '易經六爻 [E3]', en: 'I Ching [E3]' }, keyTag: { 'zh-TW': `#${iching.primary.number} ${iching.primary.nameZh}${iching.relating ? ` → ${iching.relating.nameZh}` : ''}`, en: `#${iching.primary.number} ${iching.primary.nameEn}` }, oneLiner: { 'zh-TW': iching.primary.judgment['zh-TW'], en: iching.primary.judgment.en } },
    { id: 'school-4', number: 4, pillar: 'eastern', name: { 'zh-TW': '奇門遁甲 [E4]', en: 'Qi Men [E4]' }, keyTag: { 'zh-TW': `${qimen.dunType === 'Yang' ? '陽' : '陰'}遁${qimen.juNumber}局`, en: `${qimen.dunType} Ju ${qimen.juNumber}` }, oneLiner: { 'zh-TW': `最吉方位「${qimen.bestDirection['zh-TW'].split('（')[0]}」，宜順方布局。`, en: `Prime vector: ${qimen.bestDirection.en}.` } },
    { id: 'school-5', number: 5, pillar: 'eastern', name: { 'zh-TW': '康熙姓名學 [E5]', en: 'Nameology [E5]' }, keyTag: { 'zh-TW': nameology.available ? `人格 ${nameology.fiveGrids?.human.strokes} · 總格 ${nameology.fiveGrids?.total.strokes}` : '未輸入中文名', en: nameology.available ? `Human ${nameology.fiveGrids?.human.strokes} / Total ${nameology.fiveGrids?.total.strokes}` : 'Skipped' }, oneLiner: { 'zh-TW': nameology.available ? `三才「${nameology.sanCai?.combination.split(' ')[0]}」` : '可於 Step 2 補填解鎖五格。', en: nameology.available ? `Three-Talent ${nameology.sanCai?.combination}` : 'Optional in Step 2.' } },
    { id: 'school-6', number: 6, pillar: 'eastern', name: { 'zh-TW': '大六壬神課 [E6]', en: 'Da Liu Ren [E6]' }, keyTag: { 'zh-TW': daLiuRen.keTi['zh-TW'].split('（')[0], en: daLiuRen.keTi.en.split('(')[0].trim() }, oneLiner: { 'zh-TW': `三傳「${daLiuRen.threeTransmissions.map((t) => t.branch).join(' → ')}」，終落「${daLiuRen.threeTransmissions[2].deity['zh-TW'].split('（')[0]}」。`, en: `3 Transmissions: ${daLiuRen.threeTransmissions.map((t) => t.branch).join(' → ')}.` } },
    { id: 'school-7', number: 7, pillar: 'eastern', name: { 'zh-TW': '鐵板神數 [E7]', en: 'Tieban [E7]' }, keyTag: { 'zh-TW': `第 ${tieban.quarterHourKe} 刻 · 條文 #${tieban.clauses[0].code}`, en: `Ke #${tieban.quarterHourKe} · #${tieban.clauses[0].code}` }, oneLiner: tieban.clauses[0].verse },
    { id: 'school-8', number: 8, pillar: 'eastern', name: { 'zh-TW': '袁天罡稱骨 [E8]', en: 'Bone Weight [E8]' }, keyTag: { 'zh-TW': boneWeight.weightDisplayZh, en: `${boneWeight.totalLiang} Liang` }, oneLiner: { 'zh-TW': boneWeight.tier['zh-TW'], en: boneWeight.tier.en } },
    { id: 'school-9', number: 9, pillar: 'eastern', name: { 'zh-TW': '風水八宅飛星 [E9]', en: 'Feng Shui [E9]' }, keyTag: { 'zh-TW': `${fengShui.mingGuaName['zh-TW'].split('（')[0]} · ${targetYear}九紫${star9Dir}`, en: `Kua ${fengShui.mingGuaNumber} · Star 9 ${star9Dir}` }, oneLiner: { 'zh-TW': `生氣吉方「${fengShui.auspiciousDirections[0]?.direction['zh-TW']}」、天醫方「${fengShui.auspiciousDirections[1]?.direction['zh-TW']}」。`, en: `Sheng Qi ${fengShui.auspiciousDirections[0]?.direction.en}.` } },
    { id: 'school-10', number: 10, pillar: 'eastern', name: { 'zh-TW': '麻衣手面相 [E10]', en: 'Palmistry/Face [E10]' }, keyTag: { 'zh-TW': palmistryFace.userProvided ? '實測相命合參' : '先天五行骨相', en: palmistryFace.userProvided ? 'Verified Match' : 'Innate Archetype' }, oneLiner: { 'zh-TW': palmistryFace.palmInsights[0]?.['zh-TW'].split('：')[0] || '', en: palmistryFace.palmInsights[0]?.en.split(':')[0] || '' } },
    { id: 'school-25', number: 11, pillar: 'eastern', name: { 'zh-TW': '三式合一·太乙金口 [E11]', en: 'San Shi United [E11]' }, keyTag: { 'zh-TW': `太乙第${sanShiExtended.taiyi.bureauNumber}局 · 共振 ${sanShiExtended.sanShiUnited.harmonyScore}%`, en: `Taiyi #${sanShiExtended.taiyi.bureauNumber} · ${sanShiExtended.sanShiUnited.harmonyScore}%` }, oneLiner: { 'zh-TW': `金口貴神「${sanShiExtended.jinkou.guiShen['zh-TW']}」× ${sanShiExtended.taiyi.palaceName['zh-TW'].split('（')[0]}。`, en: `Jinkou ${sanShiExtended.jinkou.guiShen.en} × ${sanShiExtended.taiyi.palaceName.en}.` } },
    { id: 'school-26', number: 12, pillar: 'eastern', name: { 'zh-TW': '河洛理數·梅花易 [E12]', en: 'Heluo & Meihua [E12]' }, keyTag: { 'zh-TW': `元堂第${heluoMeihua.heluo.yuantangLine}爻 · ${heluoMeihua.meihua.tiYongRelation['zh-TW'].split('（')[0]}`, en: `Line ${heluoMeihua.heluo.yuantangLine} · ${heluoMeihua.meihua.tiYongRelation.en.split('(')[0].trim()}` }, oneLiner: { 'zh-TW': `先天「${heluoMeihua.heluo.preHeavenHexagram['zh-TW']}」→ 後天「${heluoMeihua.heluo.postHeavenHexagram['zh-TW']}」。`, en: `Pre ${heluoMeihua.heluo.preHeavenHexagram.en} → Post ${heluoMeihua.heluo.postHeavenHexagram.en}.` } },
    { id: 'school-27', number: 13, pillar: 'eastern', name: { 'zh-TW': '老黃曆·黃金擇日 [E13]', en: 'Auspicious Dates [E13]' }, keyTag: { 'zh-TW': `首選 ${topDate?.dateStr} (${topDate?.score}分)`, en: `Top ${topDate?.dateStr} (${topDate?.score})` }, oneLiner: { 'zh-TW': `${topDate?.lunarDateZh} ${topDate?.dayGanZhi}・${topDate?.zhiXing}日（已避沖本命）。`, en: `${topDate?.dayGanZhi} · Clash-shielded Golden Date.` } },

    // Western 14-22
    { id: 'school-11', number: 14, pillar: 'western', name: { 'zh-TW': '西洋熱帶占星 [E14]', en: 'Tropical Astro [E14]' }, keyTag: { 'zh-TW': `日${sun.sign['zh-TW']} / 月${moon.sign['zh-TW']} / 升${astrology.ascendant.sign['zh-TW']}`, en: `${sun.sign.en} / ${moon.sign.en} / ${astrology.ascendant.sign.en}` }, oneLiner: { 'zh-TW': `天頂「${astrology.midheaven.sign['zh-TW']}」，木星擴張第 ${jupiter.house} 宮。`, en: `${astrology.midheaven.sign.en} MC, Jupiter H${jupiter.house}.` } },
    { id: 'school-28', number: 15, pillar: 'western', name: { 'zh-TW': '西洋深度推運四重奏 [E15]', en: 'Western Predictive [E15]' }, keyTag: { 'zh-TW': `小限H${westernPredictive.profection.profectedHouse} · 法達${westernPredictive.firdaria.majorLord['zh-TW'].split(' ')[0]}`, en: `Prof H${westernPredictive.profection.profectedHouse} · ${westernPredictive.firdaria.majorLord.en}` }, oneLiner: { 'zh-TW': `太陽返照太陽落第 ${westernPredictive.solarReturn.sunHouse} 宮，年度主星 ${westernPredictive.profection.timeLord['zh-TW']}。`, en: `Solar Return Sun H${westernPredictive.solarReturn.sunHouse}; Year Lord ${westernPredictive.profection.timeLord.en}.` } },
    { id: 'school-12', number: 16, pillar: 'western', name: { 'zh-TW': '印度吠陀占星 [E16]', en: 'Vedic Jyotish [E16]' }, keyTag: { 'zh-TW': `${vedic.nakshatra.name['zh-TW'].split(' ')[0]} · ${curDasha.lord['zh-TW'].split(' ')[0]}大運`, en: `${vedic.nakshatra.name.en} · ${curDasha.lord.en}` }, oneLiner: { 'zh-TW': `Lahiri 歲差 ${vedic.ayanamsaDeg}°，恆星月亮「${vedic.siderealMoon.sign['zh-TW'].split(' ')[0]}」。`, en: `Sidereal Moon ${vedic.siderealMoon.sign.en}.` } },
    { id: 'school-13', number: 17, pillar: 'western', name: { 'zh-TW': '78張塔羅牌 [E17]', en: 'Tarot [E17]' }, keyTag: { 'zh-TW': tarot.cards[tarot.cards.length - 1].name['zh-TW'], en: tarot.cards[tarot.cards.length - 1].name.en }, oneLiner: { 'zh-TW': tarot.overallEnergy['zh-TW'], en: tarot.overallEnergy.en } },
    { id: 'school-14', number: 18, pillar: 'western', name: { 'zh-TW': '雷諾曼36牌 [E18]', en: 'Lenormand [E18]' }, keyTag: { 'zh-TW': `核心 ${lenormand.cards[2].symbol}${lenormand.cards[2].name['zh-TW']}`, en: `Pivot ${lenormand.cards[2].name.en}` }, oneLiner: { 'zh-TW': `終局落「${lenormand.cards[4].name['zh-TW']}（${lenormand.cards[4].keywords['zh-TW'].split('・')[0]}）」。`, en: `Outcome: ${lenormand.cards[4].name.en}.` } },
    { id: 'school-15', number: 19, pillar: 'western', name: { 'zh-TW': '生命靈數 [E19]', en: 'Numerology [E19]' }, keyTag: { 'zh-TW': `主命數 ${numerology.lifePath} · 流年 ${numerology.personalYear}`, en: `LP ${numerology.lifePath} · PY ${numerology.personalYear}` }, oneLiner: { 'zh-TW': numerology.personalYearTheme['zh-TW'].split('：')[0], en: numerology.personalYearTheme.en.split(':')[0] } },
    { id: 'school-16', number: 20, pillar: 'western', name: { 'zh-TW': '卡巴拉生命樹 [E20]', en: 'Kabbalah [E20]' }, keyTag: { 'zh-TW': kabbalah.dominantSephirah.name['zh-TW'], en: kabbalah.dominantSephirah.name.en }, oneLiner: { 'zh-TW': kabbalah.dominantSephirah.theme['zh-TW'], en: kabbalah.dominantSephirah.theme.en } },
    { id: 'school-17', number: 21, pillar: 'western', name: { 'zh-TW': '北歐盧恩符文 [E21]', en: 'Elder Runes [E21]' }, keyTag: { 'zh-TW': `${runes.drawn[1]?.symbol || runes.drawn[0].symbol} ${runes.drawn[1]?.name['zh-TW'] || runes.drawn[0].name['zh-TW']}`, en: `${runes.drawn[1]?.symbol || runes.drawn[0].symbol} ${runes.drawn[1]?.name.en || runes.drawn[0].name.en}` }, oneLiner: { 'zh-TW': runes.drawn[1]?.advice['zh-TW'] || runes.drawn[0].advice['zh-TW'], en: runes.drawn[1]?.advice.en || runes.drawn[0].advice.en } },
    { id: 'school-18', number: 22, pillar: 'western', name: { 'zh-TW': '占星骰子 [E22]', en: 'AstroDice [E22]' }, keyTag: { 'zh-TW': `${astroDice.planet.symbol}${astroDice.planet.name['zh-TW']} × ${astroDice.sign.symbol} × H${astroDice.house.number}`, en: `${astroDice.planet.symbol}${astroDice.planet.name.en} × ${astroDice.sign.symbol} × H${astroDice.house.number}` }, oneLiner: { 'zh-TW': `焦點場域：${astroDice.house.area['zh-TW']}`, en: `Arena: ${astroDice.house.area.en}` } },

    // Holistic 23-28
    { id: 'school-19', number: 23, pillar: 'holistic', name: { 'zh-TW': '人類圖 [E23]', en: 'Human Design [E23]' }, keyTag: { 'zh-TW': `${humanDesign.type['zh-TW'].split(' ')[0]} · ${humanDesign.profile}`, en: `${humanDesign.typeCode} · ${humanDesign.profile}` }, oneLiner: { 'zh-TW': `內在權威「${humanDesign.authority['zh-TW'].split('（')[0]}」，${humanDesign.activeChannels.length} 條通道。`, en: `${humanDesign.authority.en.split('(')[0].trim()}, ${humanDesign.activeChannels.length} channel(s).` } },
    { id: 'school-20', number: 24, pillar: 'holistic', name: { 'zh-TW': '基因天命 [E24]', en: 'Gene Keys [E24]' }, keyTag: { 'zh-TW': `志業 #${geneKeys.spheres[0].gate}.${geneKeys.spheres[0].line} · 珍珠 #${pearlKey.gate}.${pearlKey.line}`, en: `Work #${geneKeys.spheres[0].gate} · Pearl #${pearlKey.gate}` }, oneLiner: { 'zh-TW': `轉化「${geneKeys.spheres[0].shadow['zh-TW']} → ${geneKeys.spheres[0].gift['zh-TW']}」。`, en: `${geneKeys.spheres[0].shadow.en} → ${geneKeys.spheres[0].gift.en}.` } },
    { id: 'school-21', number: 25, pillar: 'holistic', name: { 'zh-TW': '瑪雅十三月亮曆 [E25]', en: 'Mayan Calendar [E25]' }, keyTag: { 'zh-TW': `Kin ${mayan.kin} ${mayan.tone.name['zh-TW']}${mayan.seal.name['zh-TW']}`, en: `Kin ${mayan.kin} ${mayan.seal.name.en}` }, oneLiner: { 'zh-TW': `${mayan.wavespell.name['zh-TW']}波符｜${mayan.seal.keyword['zh-TW']}`, en: `${mayan.wavespell.name.en} Wavespell.` } },
    { id: 'school-22', number: 26, pillar: 'holistic', name: { 'zh-TW': '七大脈輪掃描 [E26]', en: '7 Chakras [E26]' }, keyTag: { 'zh-TW': `最旺：${chakras.dominantChakra['zh-TW'].split('（')[0]}`, en: `Peak: ${chakras.dominantChakra.en}` }, oneLiner: { 'zh-TW': `優先滋養「${chakras.needsCareChakra['zh-TW']}」。`, en: `Nourish ${chakras.needsCareChakra.en}.` } },
    { id: 'school-23', number: 27, pillar: 'holistic', name: { 'zh-TW': '九型 × 阿卡西 [E27]', en: 'Enneagram/Akashic [E27]' }, keyTag: { 'zh-TW': `${enneagramAkashic.typeName['zh-TW'].split(' ')[0]} (${enneagramAkashic.wing})`, en: `Type ${enneagramAkashic.wing}` }, oneLiner: { 'zh-TW': enneagramAkashic.akashicArchetype['zh-TW'], en: enneagramAkashic.akashicArchetype.en } },
    { id: 'school-24', number: 28, pillar: 'holistic', name: { 'zh-TW': '天使數字神諭 [E28]', en: 'Angel Oracle [E28]' }, keyTag: { 'zh-TW': `主頻 ${angelOracle.primaryNumber} · 輔頻 ${angelOracle.secondaryNumber}`, en: `Angel ${angelOracle.primaryNumber} / ${angelOracle.secondaryNumber}` }, oneLiner: { 'zh-TW': angelOracle.frequencyTitle['zh-TW'], en: angelOracle.frequencyTitle.en } },
  ];

  return {
    directAnswer,
    oneSentenceVerdict,
    threeDos,
    threeDonts,
    fourQuadrants,
    convergences,
    divergences,
    triPillarRollup,
    quarterlyRoadmap,
    schoolIndex,
  };
}


