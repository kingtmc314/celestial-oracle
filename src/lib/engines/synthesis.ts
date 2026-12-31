import {
  AngelOracleResult,
  AstroDiceResult,
  AstrologyResult,
  AuspiciousDatesResult,
  BaZiResult,
  BilingualText,
  BoneWeightResult,
  CalibrationAnswers,
  ChakraResult,
  DaLiuRenResult,
  DomainSynthesis,
  EnneagramAkashicResult,
  FengShuiResult,
  FocusArea,
  GeneKeysResult,
  HeluoMeihuaResult,
  HumanDesignResult,
  IChingResult,
  KabbalahResult,
  LenormandResult,
  MayanResult,
  NameologyResult,
  NumerologyResult,
  PalmistryFaceResult,
  PredictionInput,
  QiMenResult,
  RunesResult,
  SanShiExtendedResult,
  SensitivityWarning,
  SynthesisResult,
  TarotResult,
  TiebanResult,
  VedicResult,
  WesternPredictiveResult,
  ZiWeiResult,
} from '../types';
import { computeAstronomicalContext } from './astronomy';
import { calculateBaZi } from './bazi';
import { calculateAstrology } from './astrology';
import { calculateHumanDesign } from './humandesign';
import {
  buildCurrentStateDiagnosis,
  buildLuckyBlueprint,
  buildMasterDigest,
  calculateMonthlyForecast,
  calculateSynastry,
} from './deepReadings';

interface EngineBundle {
  input: PredictionInput;
  resolvedGregorianDate: string;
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
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function runSensitivityAudit(
  input: PredictionInput,
  resolvedGregorianDate: string,
  baseBaZi: BaZiResult,
  baseAstro: AstrologyResult,
  baseHD: HumanDesignResult,
  targetYear: number
): SensitivityWarning[] {
  const warnings: SensitivityWarning[] = [];
  const deltaMin = input.birthTimeUnknown
    ? 60
    : Math.max(15, input.birthTimeUncertaintyMinutes || 15);

  const [hStr, mStr] = input.birthTime.split(':');
  const baseMinutes = parseInt(hStr || '12', 10) * 60 + parseInt(mStr || '0', 10);

  const shiftTimeStr = (offsetMin: number): { dateStr: string; timeStr: string } => {
    const [y, mo, d] = resolvedGregorianDate.split('-').map(Number);
    const total = baseMinutes + offsetMin;
    const dt = new Date(Date.UTC(y, mo - 1, d, 0, 0, 0) + total * 60000);
    const pad = (v: number) => String(v).padStart(2, '0');
    return {
      dateStr: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
      timeStr: `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`,
    };
  };

  let hourPillarFlips = false;
  let risingSignFlips = false;
  let hdTypeOrProfileFlips = false;

  for (const offset of [-deltaMin, deltaMin]) {
    const shifted = shiftTimeStr(offset);
    const ctx = computeAstronomicalContext(shifted.dateStr, shifted.timeStr, input.city, 'solar', false);
    const altBaZi = calculateBaZi(ctx.trueSolarDate, input.gender, input.ziHourRule, targetYear);
    const altAstro = calculateAstrology(ctx, input.city.lat, input.houseSystem, targetYear);
    const altHD = calculateHumanDesign(ctx);

    if (
      altBaZi.pillars.hour.stem !== baseBaZi.pillars.hour.stem ||
      altBaZi.pillars.hour.branch !== baseBaZi.pillars.hour.branch
    ) {
      hourPillarFlips = true;
    }
    if (altAstro.ascendant.sign.en !== baseAstro.ascendant.sign.en) {
      risingSignFlips = true;
    }
    if (altHD.typeCode !== baseHD.typeCode || altHD.profile !== baseHD.profile) {
      hdTypeOrProfileFlips = true;
    }
  }

  if (input.birthTimeUnknown) {
    warnings.push({
      severity: 'critical',
      system: { 'zh-TW': '時柱／紫微／上升點', en: 'Hour Pillar / Zi Wei / Ascendant' },
      title: { 'zh-TW': '未提供確切出生時間（以正午基準推算）', en: 'Exact Birth Time Unknown (Noon Baseline Used)' },
      detail: {
        'zh-TW': '八字時柱、紫微斗數十二宮與西洋占星上升點／宮位高度依賴準確出生時分；日柱、流年、生命靈數、瑪雅曆與大部分行星落座仍保持高準確度。建議日後調閱出生證明以啟用完整定盤。',
        en: 'BaZi Hour Pillar, Zi Wei 12 Palaces, and Western Ascendant/Houses depend strongly on exact birth time. Day Pillar, planetary signs, Numerology, and Mayan Kin remain rock-solid.',
      },
    });
  } else {
    if (hourPillarFlips) {
      warnings.push({
        severity: 'warning',
        system: { 'zh-TW': '八字時柱・紫微斗數', en: 'BaZi Hour Pillar · Zi Wei Dou Shu' },
        title: { 'zh-TW': `真太陽時接近時辰交界（±${deltaMin} 分鐘內可能換柱）`, en: `True Solar Time Near Shichen Boundary (±${deltaMin} min)` },
        detail: {
          'zh-TW': `您的真太陽時接近兩小時時辰切換邊界，若出生證明記錄有 ±${deltaMin} 分鐘誤差，時柱與紫微命宮可能位移。建議配合第四步定盤題目交叉確認。`,
          en: `Your True Solar Time sits close to a 2-hour Chinese Shichen boundary. A ±${deltaMin} min variance on your birth certificate could shift the Hour Pillar and Zi Wei Soul Palace.`,
        },
      });
    }
    if (risingSignFlips) {
      warnings.push({
        severity: 'warning',
        system: { 'zh-TW': '西洋占星上升點', en: 'Western Ascendant & Houses' },
        title: { 'zh-TW': `上升星座位於交界度數（±${deltaMin} 分鐘內可能換座）`, en: `Ascendant Near Sign Cusp (±${deltaMin} min)` },
        detail: {
          'zh-TW': `上升點平均每 4 分鐘移動 1°，目前位於 ${baseAstro.ascendant.sign['zh-TW']} ${baseAstro.ascendant.degreeInSign}°，建議核實準確分秒。`,
          en: `Ascendant moves ~1° every 4 minutes; yours sits at ${baseAstro.ascendant.degreeInSign}° ${baseAstro.ascendant.sign.en}. Confirming exact birth minutes sharpens house cusps.`,
        },
      });
    }
    if (hdTypeOrProfileFlips) {
      warnings.push({
        severity: 'warning',
        system: { 'zh-TW': '人類圖類型／人生角色', en: 'Human Design Type / Profile' },
        title: { 'zh-TW': `人類圖閘門或爻線接近切換點（±${deltaMin} 分鐘敏感）`, en: `Human Design Gate/Line Near Transition (±${deltaMin} min)` },
        detail: {
          'zh-TW': '太陽或月亮剛好接近閘門／爻線交界，建議對照人類圖策略與內在權威的真實體感進行確認。',
          en: 'Sun or Moon sits close to a Gate/Line boundary; compare the Strategy & Authority description against your lived experience.',
        },
      });
    }
  }

  if (warnings.length === 0) {
    warnings.push({
      severity: 'info',
      system: { 'zh-TW': '全系統邊界穩定性檢查', en: 'All-System Boundary Stability Audit' },
      title: { 'zh-TW': `±${deltaMin} 分鐘容錯測試通過：核心命盤結構完全穩定`, en: `±${deltaMin} min Perturbation Passed: Core Chart Structure Fully Stable` },
      detail: {
        'zh-TW': `經前後 ±${deltaMin} 分鐘壓力測試，您的八字四柱、紫微時辰、西洋上升星座與人類圖類型／角色均未發生跳變，結構置信度極高。`,
        en: `Across ±${deltaMin} min perturbation tests, your BaZi Four Pillars, Zi Wei hour index, Western Ascendant sign, and Human Design Type/Profile remain invariant.`,
      },
    });
  }

  return warnings;
}

function evaluateCalibration(
  cal: CalibrationAnswers | undefined,
  hd: HumanDesignResult,
  bazi: BaZiResult,
  astro: AstrologyResult
): SynthesisResult['calibration'] {
  if (!cal || (!cal.decisionStyle && !cal.energyRhythm && !cal.majorTurningYear)) {
    return {
      provided: false,
      alignmentScore: 0,
      rectificationNotes: [
        {
          'zh-TW': '未填寫定盤校準問卷（可於第四步補充以進一步驗證出生時辰契合度）。',
          en: 'Rectification check not provided (optional in Step 4 to cross-verify birth-time fit).',
        },
      ],
    };
  }

  let hits = 0;
  let total = 0;
  const notes: BilingualText[] = [];

  if (cal.decisionStyle) {
    total++;
    const authEn = hd.authority.en.toLowerCase();
    const matched =
      (cal.decisionStyle === 'emotional' && authEn.includes('emotional')) ||
      (cal.decisionStyle === 'gut' && (authEn.includes('sacral') || authEn.includes('splenic'))) ||
      (cal.decisionStyle === 'analytical' && astro.elementsBalance.Air + astro.elementsBalance.Earth >= 6) ||
      (cal.decisionStyle === 'wait' && (hd.typeCode === 'Projector' || hd.typeCode === 'Reflector' || authEn.includes('emotional')));
    if (matched) {
      hits++;
      notes.push({
        'zh-TW': `決策風格與人類圖「${hd.authority['zh-TW'].split('（')[0]}」及星盤元素高度吻合，支持目前出生時辰定盤。`,
        en: `Your decision style aligns cleanly with your Human Design ${hd.authority.en.split('(')[0].trim()} and chart elements, supporting current birth-time accuracy.`,
      });
    } else {
      notes.push({
        'zh-TW': `您的日常決策習慣偏向後天訓練模式，建議回歸人類圖「${hd.authority['zh-TW'].split('（')[0]}」做為重大抉擇的最後校準。`,
        en: `Your habitual decision style shows conditioning; experiment with leaning back into your natural ${hd.authority.en.split('(')[0].trim()} on major choices.`,
      });
    }
  }

  if (cal.energyRhythm) {
    total++;
    const matched =
      (cal.energyRhythm === 'steady' && (hd.typeCode === 'Generator' || bazi.dayMaster.strengthScore >= 52)) ||
      (cal.energyRhythm === 'bursts' && (hd.typeCode === 'Manifestor' || hd.typeCode === 'Manifesting Generator')) ||
      (cal.energyRhythm === 'guide' && hd.typeCode === 'Projector') ||
      (cal.energyRhythm === 'reflective' && (hd.typeCode === 'Reflector' || bazi.dayMaster.strengthScore <= 45));
    if (matched) {
      hits++;
      notes.push({
        'zh-TW': `能量作息節律與人類圖「${hd.type['zh-TW']}」及八字日主強弱（${bazi.dayMaster.strengthScore}分）一致，定盤吻合度高。`,
        en: `Your energy cadence matches your Human Design ${hd.type.en} and BaZi Day Master vitality (${bazi.dayMaster.strengthScore}/100).`,
      });
    } else {
      notes.push({
        'zh-TW': `能量節奏與本命薦骨／日主設定略有張力，請檢視是否有過勞透支，或微調出生時分做比對。`,
        en: `Mild contrast between your reported rhythm and natal energy blueprint—check for burnout or verify birth minutes if near a boundary.`,
      });
    }
  }

  if (cal.majorTurningYear && cal.majorTurningYear > 1940) {
    total++;
    const nearDaYunShift = bazi.daYun.some((dy) => Math.abs(dy.startYear - cal.majorTurningYear!) <= 1);
    if (nearDaYunShift) {
      hits++;
      notes.push({
        'zh-TW': `您提供的關鍵轉折年份（${cal.majorTurningYear}）精準落在八字十年大運換運交界前後 ±1 年，強有力驗證了時辰與大運起運點！`,
        en: `Your pivotal life year (${cal.majorTurningYear}) lands within ±1 year of a BaZi 10-year Da Yun shift—strong empirical confirmation of your birth chart timing!`,
      });
    } else {
      notes.push({
        'zh-TW': `您提供的轉折年份（${cal.majorTurningYear}）屬於流年與行運觸發事件，已納入流年節奏校準。`,
        en: `Your pivotal year (${cal.majorTurningYear}) aligns with annual/transit activation and has been factored into timing calibration.`,
      });
    }
  }

  const alignmentScore = total > 0 ? clamp(62 + (hits / total) * 34, 60, 97) : 78;
  return { provided: true, alignmentScore, rectificationNotes: notes };
}

function buildMbtiCrossCheck(
  mbti: string | undefined,
  astro: AstrologyResult,
  hd: HumanDesignResult,
  bazi: BaZiResult
): BilingualText | undefined {
  if (!mbti || mbti.length !== 4) return undefined;
  const m = mbti.toUpperCase();
  const isE = m[0] === 'E';
  const isN = m[1] === 'N';
  const isT = m[2] === 'T';
  const isJ = m[3] === 'J';

  const fireAir = astro.elementsBalance.Fire + astro.elementsBalance.Air;
  const earthWater = astro.elementsBalance.Earth + astro.elementsBalance.Water;

  const zhParts = [
    `【MBTI × 12系統心理交叉校驗（${m}）】`,
    isE
      ? `外向（E）傾向配合你星盤${fireAir >= earthWater ? '較旺的火風外放能量' : '土水沉澱底蘊，屬於「外熱內沉」的社交型策略家'}；`
      : `內向（I）傾向與人類圖「${hd.type['zh-TW'].split(' ')[0]}」形成高深度專注護城河，獨處思考是你最強的充電開關；`,
    isN
      ? `直覺（N）呼應八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」的宏觀格局與基因天命高頻洞見，善於提前看見趨勢；`
      : `實感（S）能把星盤與靈數的龐大藍圖落實成可執行 SOP 與穩定現金流；`,
    isT
      ? `理性決策（T）雖能精準拆解利弊，但在關係與關鍵抉擇仍建議多參考人類圖「${hd.authority['zh-TW'].split('（')[0]}」的身體訊號；`
      : `情感價值（F）賦予你極高共情與品牌號召力，須搭配清晰界線避免過度承擔他人情緒；`,
    isJ
      ? `結構規劃（J）讓你極適合把握本報告的 12 流月高峰窗做年度衝刺。`
      : `彈性應變（P）讓你特別擅長在流年變動與奇門轉折期抓住意外藍海機遇。`,
  ];

  const enParts = [
    `[MBTI × Metaphysics Cross-Check (${m})]`,
    isE
      ? `Extraversion (E) pairs with your ${fireAir >= earthWater ? 'Fire/Air outward vitality' : 'Earth/Water depth, giving you composed strategic charisma'}.`
      : `Introversion (I) reinforces deep solitary focus aligned with your Human Design ${hd.typeCode} architecture.`,
    isN
      ? `Intuition (N) amplifies pattern foresight across your ${bazi.geJu.name.en} and Gene Keys.`
      : `Sensing (S) grounds your broader astrological vision into disciplined execution.`,
    isT
      ? `Thinking (T) sharpens logic—combine it with ${hd.authority.en.split('(')[0].trim()} for truly balanced decisions.`
      : `Feeling (F) elevates empathy and relational charisma—anchor it with firm energetic boundaries.`,
    isJ
      ? `Judging (J) excels at scheduling key milestones onto the 12-Month Peak Windows below.`
      : `Perceiving (P) excels at pivoting swiftly to capture emerging opportunities during transit shifts.`,
  ];

  return { 'zh-TW': zhParts.join(' '), en: enParts.join(' ') };
}

export function synthesizeAllSystems(
  bundle: EngineBundle,
  sensitivityWarnings: SensitivityWarning[]
): SynthesisResult {
  const {
    input,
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
  } = bundle;

  const targetYear = input.targetYear || new Date().getFullYear();

  const EL_ZH: Record<string, string> = {
    Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水',
  };
  const favZhStr = bazi.favorableElements.map((e) => EL_ZH[e] || e).join('、');

  const tarotAvg =
    tarot.cards.reduce((a, c) => a + c.energyScore, 0) / Math.max(1, tarot.cards.length);
  const ichingBonus =
    iching.primary.fortuneTone === 'auspicious'
      ? 14
      : iching.primary.fortuneTone === 'transformative'
      ? 6
      : iching.primary.fortuneTone === 'balanced'
      ? 4
      : -6;

  const sun = astrology.planets[0];
  const moon = astrology.planets[1];
  const mercury = astrology.planets[2];
  const venus = astrology.planets[3];
  const mars = astrology.planets[4];
  const jupiter = astrology.planets[5];
  const saturn = astrology.planets[6];
  const soulPalace = ziwei.palaces.find((p) => p.isSoulPalace) || ziwei.palaces[0];
  const careerPalace = ziwei.palaces.find((p) => p.nameZh === '官祿') || ziwei.palaces[4];
  const wealthPalace = ziwei.palaces.find((p) => p.nameZh === '財帛') || ziwei.palaces[8];
  const spousePalace = ziwei.palaces.find((p) => p.nameZh === '夫妻') || ziwei.palaces[10];
  const healthPalace = ziwei.palaces.find((p) => p.nameZh === '疾厄') || ziwei.palaces[5];
  const currentDaYun = bazi.daYun.find((d) => d.isCurrent);

  const starNamesZh = (p: typeof soulPalace) =>
    p.majorStars.length > 0 ? p.majorStars.map((s) => s.nameZh).join('、') : '借對宮星曜';
  const starNamesEn = (p: typeof soulPalace) =>
    p.majorStars.length > 0 ? p.majorStars.map((s) => s.nameEn).join(' + ') : 'Borrowed opposite stars';

  // Context snippets if user provided career stage / relationship status
  const careerContextZh: Record<string, string> = {
    employed: '針對你目前的在職階段，建議將天賦轉化為部門內不可替代的專業護城河，鎖定流月高分期爭取晉升或高能見度核心專案。',
    entrepreneur: '針對你的創業／經營階段，你的命盤最忌事必躬親消耗精力，應善用奇門開門與生門方位尋找互補合夥人，聚焦高毛利核心產品。',
    transition: '正值職涯轉折／跳槽期的你，請對照下方 12 流月曲線，將面試、簽約與新事業啟動排在評分 ≥ 78 的高峰月，可大幅放大起薪與舞台層級。',
    freelance: '針對你的自由業／一人公司定位，善用個人品牌、高單價顧問與數位複利產品，將人類圖通道與基因天賦直接變現。',
    executive: '身處管理決策層的你，核心槓桿在於用人格局、跨部門整合與風險前瞻，依循人類圖內在權威做大決策將無往不利。',
    student: '現階段正是打下十年大運地基的黃金儲備期，建議優先深化與喜用五行相合的跨界硬技能與語言／證照籌碼。',
  };
  const careerContextEn: Record<string, string> = {
    employed: 'For your current employed role, convert your unique gifts into an irreplaceable internal moat and pitch for promotion during your peak monthly windows.',
    entrepreneur: 'As a founder/owner, protect your energy from micromanagement—leverage complementary partners and concentrate on high-margin signature offerings.',
    transition: 'During your career pivot, time key interviews, offers, and launches onto the ≥ 78 score months in the 12-Month Forecast below for maximum leverage.',
    freelance: 'As an independent specialist, productize your expertise into scalable IP and high-trust retainers aligned with your Gene Keys.',
    executive: 'At the leadership tier, your highest ROI lies in talent selection, strategic alignment, and filtering pivotal calls through your Human Design Authority.',
    student: 'You are in a foundational compounding window—invest heavily in rare skills aligned with your favorable BaZi elements.',
  };

  const loveContextZh: Record<string, string> = {
    single: '目前單身的你，最容易在與你「金星元素」及「喜用五行」相關的專業社群、進修課程或旅途中遇見高頻對象；切忌因寂寞降低價值觀標準。',
    dating: '目前穩定交往中的你們，正處於深化信任與檢驗長期生活節奏的階段，誠實討論金錢觀、未來藍圖與彼此獨處需求將讓感情大幅升溫。',
    married: '已婚／長期伴侶階段的關鍵在於「維持獨立魅力與共同成長目標」，定期安排不受外界干擾的兩人儀式能有效化解日常瑣事磨損。',
    complicated: '面對現階段較為膠著或未明朗的關係，多系統一致建議「先收回過度投射的情緒能量、建立清晰底線」，讓對方用實際行動回應而非單方面內耗。',
  };
  const loveContextEn: Record<string, string> = {
    single: 'While single, your highest-resonance matches appear in communities tied to your Venus sign and favorable elements—hold firm to core standards.',
    dating: 'In your dating chapter, transparent conversations around lifestyle pacing, money values, and personal space will accelerate deep trust.',
    married: 'In committed partnership, pairing shared long-term goals with intentional protected autonomy keeps vitality high.',
    complicated: 'In an unclear dynamic, pull back excess emotional over-giving, set calm boundaries, and observe concrete actions before investing further.',
  };

  // 1. Identity & Soul Blueprint
  const identityDomain: DomainSynthesis = {
    id: 'identity',
    title: { 'zh-TW': '核心天賦與命格原型', en: 'Core Archetype & Innate Gifts' },
    resonanceScore: clamp(84 + (humanDesign.activeChannels.length > 1 ? 6 : 2) + (numerology.activeLines.length > 0 ? 4 : 0), 75, 96),
    momentumScore: clamp(78 + bazi.dayMaster.strengthScore * 0.15, 68, 95),
    convergingSignals: [
      { system: { 'zh-TW': '八字格局', en: 'BaZi Structure' }, signal: { 'zh-TW': `${bazi.dayMaster.archetype['zh-TW']}｜${bazi.geJu.name['zh-TW']}`, en: `${bazi.dayMaster.archetype.en} | ${bazi.geJu.name.en}` } },
      {
        system: { 'zh-TW': '紫微斗數', en: 'Zi Wei' },
        signal: {
          'zh-TW': `命宮主星「${starNamesZh(soulPalace)}」（${ziwei.fiveElementsClass['zh-TW']}）｜${ziwei.bodyPalaceName['zh-TW']}`,
          en: `Soul Palace: ${starNamesEn(soulPalace)} (${ziwei.fiveElementsClass.en}) | ${ziwei.bodyPalaceName.en}`,
        },
      },
      {
        system: { 'zh-TW': '西洋占星', en: 'Astrology' },
        signal: {
          'zh-TW': `太陽${sun.sign['zh-TW']}(${sun.house}宮) × 月亮${moon.sign['zh-TW']}(${moon.house}宮) × 上升${astrology.ascendant.sign['zh-TW']} × 水星${mercury.sign['zh-TW']}`,
          en: `Sun ${sun.sign.en} (H${sun.house}) × Moon ${moon.sign.en} (H${moon.house}) × Rising ${astrology.ascendant.sign.en}`,
        },
      },
      {
        system: { 'zh-TW': '人類圖 / 基因天命', en: 'Human Design / Gene Keys' },
        signal: {
          'zh-TW': `${humanDesign.type['zh-TW']} ${humanDesign.profile}｜志業天賦「${geneKeys.spheres[0].gift['zh-TW']}」→ 高頻「${geneKeys.spheres[0].siddhi['zh-TW']}」`,
          en: `${humanDesign.type.en} (${humanDesign.profile}) · Life’s Work Gift: ${geneKeys.spheres[0].gift.en}`,
        },
      },
      {
        system: { 'zh-TW': '生命靈數 / 瑪雅曆', en: 'Numerology / Mayan' },
        signal: {
          'zh-TW': `主命數 ${numerology.lifePath} × Kin ${mayan.kin} ${mayan.tone.name['zh-TW']}${mayan.seal.name['zh-TW']}（${mayan.wavespell.name['zh-TW']}波符）`,
          en: `Life Path ${numerology.lifePath} × Kin ${mayan.kin} (${mayan.tone.name.en} ${mayan.seal.name.en})`,
        },
      },
      {
        system: { 'zh-TW': '印度吠陀 / 稱骨 / 卡巴拉 / 九型阿卡西', en: 'Vedic / Bone Weight / Kabbalah / Enneagram' },
        signal: {
          'zh-TW': `吠陀月宿「${vedic.nakshatra.name['zh-TW']}」× 稱骨「${boneWeight.weightDisplayZh}」× 卡巴拉「${kabbalah.dominantSephirah.name['zh-TW']}」× ${enneagramAkashic.typeName['zh-TW']} (${enneagramAkashic.wing})`,
          en: `Vedic ${vedic.nakshatra.name.en} × ${boneWeight.totalLiang} Liang × Kabbalah ${kabbalah.dominantSephirah.name.en} × ${enneagramAkashic.typeName.en} (${enneagramAkashic.wing})`,
        },
      },
    ],
    tensions: [
      {
        'zh-TW': `外在展現（上升${astrology.ascendant.sign['zh-TW']}）與內在基因陰影「${geneKeys.spheres[0].shadow['zh-TW']}」形成修煉張力；覺察此陰影即能解鎖高階天賦「${geneKeys.spheres[0].gift['zh-TW']}」。`,
        en: `Your outer persona (${astrology.ascendant.sign.en} Rising) meets your Gene Key shadow (${geneKeys.spheres[0].shadow.en}); transforming that friction unlocks ${geneKeys.spheres[0].gift.en}.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `將東方八字「${bazi.geJu.name['zh-TW']}」、紫微命宮「${starNamesZh(soulPalace)}」與西洋本命日／月／上升星盤疊加比對，你是一個內核極具辨識度的複合型人才。對外你展現出「上升${astrology.ascendant.sign['zh-TW']}」的氣場與「水星${mercury.sign['zh-TW']}」的思考表達力，對內則需要「月亮${moon.sign['zh-TW']}」的情感滋養與深度安全感。\n\n在能量運作底層，人類圖「${humanDesign.type['zh-TW']}（${humanDesign.profile}）」加上瑪雅「Kin ${mayan.kin} ${mayan.seal.name['zh-TW']}」明確指出：你最強的狀態並非盲目追逐外界標準，而是透過「${humanDesign.strategy['zh-TW']}」啟動天賦通道，並將人生志業鎖鑰第 ${geneKeys.spheres[0].gate}.${geneKeys.spheres[0].line} 號從「${geneKeys.spheres[0].shadow['zh-TW']}」淬鍊成「${geneKeys.spheres[0].gift['zh-TW']}」。`,
      en: `Overlaying your Eastern BaZi (${bazi.geJu.name.en}) and Zi Wei Soul Palace (${starNamesEn(soulPalace)}) with your Western Sun/Moon/Rising triad reveals a distinctly layered archetype. Outwardly you project ${astrology.ascendant.sign.en} poise and ${mercury.sign.en} intellect, while inwardly thriving on ${moon.sign.en} emotional depth.\n\nAt the energetic core, your Human Design ${humanDesign.type.en} (${humanDesign.profile}) and Mayan Kin ${mayan.kin} (${mayan.seal.name.en}) confirm that peak performance emerges not from forcing external molds, but from honoring ${humanDesign.strategy.en} and elevating Gene Key ${geneKeys.spheres[0].gate}.${geneKeys.spheres[0].line} from ${geneKeys.spheres[0].shadow.en} into ${geneKeys.spheres[0].gift.en}.`,
    },
    strengths: [
      { 'zh-TW': `高維整合力：兼具「${bazi.dayMaster.stem}${EL_ZH[bazi.dayMaster.element]}」底氣與主命數 ${numerology.lifePath} 的核心天命動能。`, en: `Integrative Edge: Pairs ${bazi.dayMaster.stem} (${bazi.dayMaster.element}) core with Life Path ${numerology.lifePath} purpose.` },
      { 'zh-TW': `天賦通道穩定：人類圖已接通 ${humanDesign.activeChannels.length} 條固定通道，形成他人難以複製的專屬風格。`, en: `Defined Talent Channels: ${humanDesign.activeChannels.length} active channel(s) create an unmistakable signature edge.` },
      { 'zh-TW': `瑪雅共時天賦：「${mayan.seal.keyword['zh-TW']}」讓你具備獨到的直覺切入角度。`, en: `Mayan Catalyst: ${mayan.seal.keyword.en} offers an original lens on challenges.` },
    ],
    blindSpots: [
      { 'zh-TW': `防範非自己陷阱：當出現「${humanDesign.notSelfTheme['zh-TW']}」訊號，代表正在偏離自身軌道。`, en: `Watch Not-Self Signal: ${humanDesign.notSelfTheme.en} warns you are forcing out of alignment.` },
      { 'zh-TW': `土星考驗（落第${saturn.house}宮）：早期在此領域易過度自我要求或晚熟，堅持深耕後反成最強護城河。`, en: `Saturn in House ${saturn.house}: early self-criticism matures into lasting mastery through patience.` },
    ],
    concreteSteps: [
      { 'zh-TW': `所有重大抉擇前強制套用人類圖「${humanDesign.authority['zh-TW'].split('（')[0]}」做最終把關。`, en: `Filter every major choice through ${humanDesign.authority.en.split('(')[0].trim()}.` },
      { 'zh-TW': `建立「個人天賦說明書」：把最能讓你進入心流的 3 件事列為每週核心 60% 時間投入。`, en: `Dedicate 60% of weekly deep work to the 3 activities that trigger natural flow.` },
    ],
    masterGuidance: {
      'zh-TW': `跨系統高度共振指出：你的核心優勢在於結合「${bazi.dayMaster.stem}日主」本質與人類圖「${humanDesign.strategy['zh-TW']}」運作模式。切勿模仿他人節奏，依循「${humanDesign.authority['zh-TW'].split('（')[0]}」決策將讓你的天賦發揮倍增效應。`,
      en: `All three pillars converge clearly: your peak edge combines your ${bazi.dayMaster.stem} (${bazi.dayMaster.element}) essence with your Human Design Strategy (${humanDesign.strategy.en}). Honoring ${humanDesign.authority.en.split('(')[0].trim()} prevents burnout and compounds your natural gifts.`,
    },
  };

  // 2. Career & Calling
  const careerDomain: DomainSynthesis = {
    id: 'career',
    title: { 'zh-TW': '事業格局與職涯策略', en: 'Career Trajectory & Leadership' },
    resonanceScore: clamp(82 + (astrology.aspects.filter((a) => a.harmonious).length > 4 ? 7 : 3), 74, 95),
    momentumScore: clamp(74 + ichingBonus * 0.6 + tarotAvg * 6, 58, 96),
    convergingSignals: [
      {
        system: { 'zh-TW': '八字月柱與大運', en: 'BaZi Career & Da Yun' },
        signal: {
          'zh-TW': `事業門戶「${bazi.pillars.month.stem}${bazi.pillars.month.branch}（${bazi.pillars.month.tenGod['zh-TW']}）」，喜用五行「${favZhStr}」${currentDaYun ? `，現處「${currentDaYun.stem}${currentDaYun.branch}」大運` : ''}`,
          en: `Career Gate ${bazi.pillars.month.stem}${bazi.pillars.month.branch} (${bazi.pillars.month.tenGod.en}); favorable: ${bazi.favorableElements.join(', ')}`,
        },
      },
      {
        system: { 'zh-TW': '紫微官祿宮', en: 'Zi Wei Career Palace' },
        signal: {
          'zh-TW': `官祿宮主星「${starNamesZh(careerPalace)}」`,
          en: `Career Palace governed by ${starNamesEn(careerPalace)}`,
        },
      },
      {
        system: { 'zh-TW': '西洋占星天頂', en: 'Astrology Midheaven' },
        signal: {
          'zh-TW': `天頂落「${astrology.midheaven.sign['zh-TW']}」，木星落第 ${jupiter.house} 宮（幸運擴張舞台），土星落第 ${saturn.house} 宮（權威築基）`,
          en: `Midheaven in ${astrology.midheaven.sign.en}; Jupiter expands House ${jupiter.house}, Saturn anchors House ${saturn.house}`,
        },
      },
      {
        system: { 'zh-TW': '奇門遁甲開門 / 風水八宅', en: 'Qi Men & Feng Shui BaZhai' },
        signal: {
          'zh-TW': `事業開拓方位「${qimen.domainVectors[0]?.direction['zh-TW'] || qimen.bestDirection['zh-TW']}」｜八宅本命「${fengShui.mingGuaName['zh-TW']}」生氣位「${fengShui.auspiciousDirections[0]?.direction['zh-TW']}」`,
          en: `Qi Men vector: ${qimen.domainVectors[0]?.direction.en || qimen.bestDirection.en} | BaZhai ${fengShui.mingGuaName.en} Sheng Qi: ${fengShui.auspiciousDirections[0]?.direction.en}`,
        },
      },
      {
        system: { 'zh-TW': '印度吠陀 120 年大運 (Mahadasha)', en: 'Vedic Vimshottari Mahadasha' },
        signal: vedic.currentDashaSummary,
      },
    ],
    tensions: [
      {
        'zh-TW': `火星落${mars.sign['zh-TW']}（第${mars.house}宮）驅動力強，須留意與人類圖非自己主題「${humanDesign.notSelfTheme['zh-TW']}」的拉扯，避免為證明自己而接下錯配任務。`,
        en: `Mars in ${mars.sign.en} (House ${mars.house}) brings strong ambition—guard against your Not-Self trap (${humanDesign.notSelfTheme.en}) by selecting only aligned arenas.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `你的事業總體格局由八字「${bazi.geJu.name['zh-TW']}」、紫微官祿宮「${starNamesZh(careerPalace)}」與西洋天頂「${astrology.midheaven.sign['zh-TW']}」共同定調。這組黃金三角意味著你最適合走「專業不可替代性＋系統影響力」路線，最適配的五大五行賽道為「${bazi.suitableIndustries.slice(0, 2).map((i) => i['zh-TW']).join('；')}」。\n\n${input.careerStage ? careerContextZh[input.careerStage] : `配合你目前的十年大運與 ${targetYear} 年流年能量，今年事業上最關鍵的勝出原則是「深度聚焦＋借勢貴人」，優先承接與木星第 ${jupiter.house} 宮領域相關的成長專案。`}${nameology.available ? ` 此外，你的姓名學人格數理 ${nameology.fiveGrids?.human.strokes}（${nameology.fiveGrids?.human.meaning['zh-TW']}）亦為中年事業地位提供穩固支撐。` : ''}`,
      en: `Your career architecture is anchored by BaZi ${bazi.geJu.name.en}, Zi Wei Career Palace (${starNamesEn(careerPalace)}), and Western Midheaven in ${astrology.midheaven.sign.en}. Your highest-ROI domains align with ${bazi.suitableIndustries.slice(0, 2).map((i) => i.en).join('; ')}.\n\n${input.careerStage ? careerContextEn[input.careerStage] : `Across ${targetYear}, pair deep focus with strategic allies, prioritizing opportunities touching your Jupiter House ${jupiter.house} expansion arena.`}`,
    },
    strengths: [
      { 'zh-TW': `木星第 ${jupiter.house} 宮紅利：在該領域最容易獲得貴人青睞與跨級跳躍機會。`, en: `Jupiter in House ${jupiter.house}: natural tailwind for mentors and exponential upside.` },
      { 'zh-TW': `八字喜用賽道清晰：選對「${favZhStr}」屬性產業與職能，同樣努力可獲倍數回報。`, en: `Clear Element Fit: roles in ${bazi.favorableElements.join('/')} sectors multiply your career ROI.` },
    ],
    blindSpots: [
      { 'zh-TW': '避免因過度承擔低槓桿雜務或討好型接案，稀釋你在核心專業上的品牌定價權。', en: 'Avoid diluting your premium positioning with misaligned low-leverage busywork.' },
      { 'zh-TW': `留意 ${targetYear} 年地支互動提醒：${bazi.annualPillar.branchDynamics[0]['zh-TW'].split('：')[0]}。`, en: `Watch ${targetYear} branch dynamics: ${bazi.annualPillar.branchDynamics[0].en.split(':')[0]}.` },
    ],
    concreteSteps: [
      { 'zh-TW': `優先深耕賽道：${bazi.suitableIndustries[0]['zh-TW']}。`, en: `Prioritize domain: ${bazi.suitableIndustries[0].en}.` },
      { 'zh-TW': `重要談判、求職或發布新品，盡量安排在下方「12 流月高峰月」並向奇門吉方「${qimen.bestDirection['zh-TW'].split('（')[0]}」拓展人脈。`, en: `Time pivotal launches/negotiations during the peak months in the 12-Month Forecast below.` },
    ],
    masterGuidance: {
      'zh-TW': `事業突破點在於對齊「${astrology.midheaven.sign['zh-TW']}」天頂定位與基因天命「${geneKeys.spheres[0].gift['zh-TW']}」，並善用奇門「${qimen.bestDirection['zh-TW'].split('（')[0]}」方向的貴人與合作資源。`,
      en: `Position your career around your ${astrology.midheaven.sign.en} Midheaven calling and Gene Keys Gift of ${geneKeys.spheres[0].gift.en}, leveraging allies aligned with Qi Men’s ${qimen.bestDirection.en}.`,
    },
  };

  // 3. Wealth & Prosperity
  const pearlKey = geneKeys.spheres.find((s) => s.sequence === 'Pearl') || geneKeys.spheres[0];
  const luTransform = ziwei.fourTransformations.find((f) => f.type === 'Lu');
  const wealthDomain: DomainSynthesis = {
    id: 'wealth',
    title: { 'zh-TW': '財富磁場與資源顯化', en: 'Wealth Architecture & Prosperity' },
    resonanceScore: clamp(80 + (luTransform ? 8 : 3), 72, 94),
    momentumScore: clamp(72 + (numerology.personalYear === 8 || numerology.personalYear === 1 ? 12 : 4) + tarotAvg * 5, 55, 95),
    convergingSignals: [
      {
        system: { 'zh-TW': '紫微財帛宮與化祿', en: 'Zi Wei Wealth & Hua Lu' },
        signal: {
          'zh-TW': `財帛宮主星「${starNamesZh(wealthPalace)}」；生年化祿落「${luTransform?.palace['zh-TW'] || '本命'}（${luTransform?.star['zh-TW'] || ''}）」為天然財源口`,
          en: `Wealth Palace: ${starNamesEn(wealthPalace)}; natal Hua Lu activates ${luTransform?.palace.en || 'core chart'}`,
        },
      },
      {
        system: { 'zh-TW': '基因天命珍珠序列', en: 'Gene Keys Pearl' },
        signal: {
          'zh-TW': `繁榮密碼第 ${pearlKey.gate}.${pearlKey.line} 號：活出「${pearlKey.gift['zh-TW']}」即開啟豐盛磁場`,
          en: `Pearl Key ${pearlKey.gate}.${pearlKey.line}: prosperity flows when embodying ${pearlKey.gift.en}`,
        },
      },
      {
        system: { 'zh-TW': '八字與奇門生門', en: 'BaZi & Qi Men Life Door' },
        signal: {
          'zh-TW': `${bazi.annualPillar.interaction['zh-TW']} 生門財位落「${qimen.domainVectors[1]?.direction['zh-TW'] || qimen.bestDirection['zh-TW']}」。`,
          en: `${bazi.annualPillar.interaction.en} Qi Men Life Door favors ${qimen.domainVectors[1]?.direction.en || qimen.bestDirection.en}.`,
        },
      },
    ],
    tensions: [
      {
        'zh-TW': `切忌在珍珠陰影「${pearlKey.shadow['zh-TW']}」焦慮狀態下追高投資；宜建立結構化資產配置與長期複利紀律。`,
        en: `Avoid high-risk financial moves triggered by your Pearl Shadow (${pearlKey.shadow.en}); build structured long-term compounding instead.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `從紫微財帛宮「${starNamesZh(wealthPalace)}」、生年化祿落點「${luTransform?.palace['zh-TW'] || '本命'}」與八字財星結構綜合研判，你的財富成長曲線屬於「專業價值放大＋長期複利蓄水池」型。你真正能賺到大錢的密碼，不在於盲目跟風短期炒作，而在於把基因天命珍珠鎖鑰第 ${pearlKey.gate}.${pearlKey.line} 號的天賦「${pearlKey.gift['zh-TW']}」轉化為可規模化的產品、權益或高階資產配置。\n\n在 ${targetYear} 年（個人流年數 ${numerology.personalYear}），建議將資金切分為「60% 穩健核心資產 ＋ 25% 喜用五行相關成長配置 ＋ 15% 危機機會現金緩衝」，在流月高分窗穩步佈局、在警戒月嚴守止損與合約審核。`,
      en: `Synthesizing your Zi Wei Wealth Palace (${starNamesEn(wealthPalace)}), natal Hua Lu in ${luTransform?.palace.en || 'core chart'}, and BaZi wealth balance shows your prosperity grows best through specialized high-trust value and compounding assets rather than hype speculation. Activating Pearl Key ${pearlKey.gate}.${pearlKey.line} (${pearlKey.gift.en}) is your strongest financial magnet.\n\nFor ${targetYear} (Personal Year ${numerology.personalYear}), organize capital into a disciplined 60% core foundation / 25% growth aligned with your favorable elements / 15% liquid reserve.`,
    },
    strengths: [
      { 'zh-TW': `天然財庫入口：生年化祿加持「${luTransform?.palace['zh-TW'] || '本命宮位'}」，從此領域切入最易變現。`, en: `Natural Prosperity Channel: Hua Lu blesses your ${luTransform?.palace.en || 'core sector'}.` },
      { 'zh-TW': `珍珠天賦「${pearlKey.gift['zh-TW']}」具備長期複利與口碑溢價效應。`, en: `Pearl Gift (${pearlKey.gift.en}) drives durable reputation and pricing power.` },
    ],
    blindSpots: [
      { 'zh-TW': `情緒性消費或因人情擔保造成的暗耗；遇大型投資務必執行 48 小時冷靜覆核。`, en: 'Guard against emotional spending or informal favors; enforce a 48-hour audit on major commitments.' },
      { 'zh-TW': `警惕珍珠陰影「${pearlKey.shadow['zh-TW']}」誘發的短視套利決策。`, en: `Watch out for short-sighted bets driven by ${pearlKey.shadow.en}.` },
    ],
    concreteSteps: [
      { 'zh-TW': '建立自動儲蓄與核心投資定投系統，先鎖定長期淨資產再規劃彈性支出。', en: 'Automate core wealth compounding before discretionary allocation.' },
      { 'zh-TW': `善用奇門生門方位（${qimen.domainVectors[1]?.direction['zh-TW'] || '吉方'}）與「${favZhStr}」五行相關資產配置。`, en: `Focus financial deals toward Qi Men’s Life Door vector and ${bazi.favorableElements.join('/')} sectors.` },
    ],
    masterGuidance: {
      'zh-TW': `多系統共識顯示你的最佳財富模型偏向「專業品牌與長期複利」而非短線博弈。聚焦八字喜用領域並對齊珍珠天賦「${pearlKey.gift['zh-TW']}」，${targetYear} 年（流年數 ${numerology.personalYear}）宜把握精準佈局窗口。`,
      en: `Cross-system convergence favors specialized value creation and compounding assets over speculative bets. Aligning with your Pearl Gift (${pearlKey.gift.en}) during Personal Year ${numerology.personalYear} optimizes financial return.`,
    },
  };

  // 4. Love & Relationships
  const venusKey = geneKeys.spheres.find((s) => s.sequence === 'Venus') || geneKeys.spheres[4];
  const loveDomain: DomainSynthesis = {
    id: 'love',
    title: { 'zh-TW': '感情姻緣與核心關係', en: 'Love, Resonance & Partnerships' },
    resonanceScore: clamp(81 + (humanDesign.definition.en.includes('Split') ? 6 : 3), 73, 94),
    momentumScore: clamp(73 + (venus.element === moon.element ? 8 : 3) + tarotAvg * 4, 58, 94),
    convergingSignals: [
      {
        system: { 'zh-TW': '西洋占星金月配置', en: 'Venus & Moon' },
        signal: {
          'zh-TW': `金星${venus.sign['zh-TW']}（第${venus.house}宮）× 月亮${moon.sign['zh-TW']}（第${moon.house}宮）`,
          en: `Venus in ${venus.sign.en} (H${venus.house}) × Moon in ${moon.sign.en} (H${moon.house})`,
        },
      },
      {
        system: { 'zh-TW': '紫微夫妻宮', en: 'Zi Wei Spouse Palace' },
        signal: {
          'zh-TW': `夫妻宮主星「${starNamesZh(spousePalace)}」`,
          en: `Spouse Palace: ${starNamesEn(spousePalace)}`,
        },
      },
      {
        system: { 'zh-TW': '基因天命金星序列', en: 'Gene Keys Venus' },
        signal: {
          'zh-TW': `情感吸引鎖鑰第 ${venusKey.gate}.${venusKey.line} 號（陰影「${venusKey.shadow['zh-TW']}」→ 天賦「${venusKey.gift['zh-TW']}」）`,
          en: `Attraction Sphere Key ${venusKey.gate}.${venusKey.line} (${venusKey.shadow.en} → ${venusKey.gift.en})`,
        },
      },
    ],
    tensions: [
      {
        'zh-TW': `在親密關係中須留意「${venusKey.shadow['zh-TW']}」模式重演，保持真誠邊界與情緒透明是關係長青關鍵。`,
        en: `Watch for recurring ${venusKey.shadow.en} patterns in close bonds; transparent boundaries unlock lasting intimacy.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `你的情感底層邏輯由「金星${venus.sign['zh-TW']}（審美與心動開關）」、「月亮${moon.sign['zh-TW']}（深層安全感需求）」與紫微夫妻宮「${starNamesZh(spousePalace)}」交織而成。你真正渴望的絕非浮於表面的短暫火花，而是一段既能尊重你「${humanDesign.definition['zh-TW'].split('（')[0]}」自主空間、又能在精神價值上深度對話的靈魂盟友關係。\n\n${input.relationshipStatus ? loveContextZh[input.relationshipStatus] : `透過轉化基因天命金星序列的「${venusKey.shadow['zh-TW']} → ${venusKey.gift['zh-TW']}」，你將從過度試探或隱忍轉為成熟自在的高品質親密連結。`}`,
      en: `Your relational architecture weaves together Venus in ${venus.sign.en} (attraction), Moon in ${moon.sign.en} (emotional sanctuary), and Zi Wei Spouse Palace (${starNamesEn(spousePalace)}). You thrive in an alliance that respects your ${humanDesign.definition.en.split('(')[0].trim()} autonomy while offering genuine intellectual and soulful depth.\n\n${input.relationshipStatus ? loveContextEn[input.relationshipStatus] : `Transmuting Gene Keys Venus Key ${venusKey.gate} (${venusKey.shadow.en} → ${venusKey.gift.en}) shifts relationship dynamics from friction into lasting resonance.`}`,
    },
    strengths: [
      { 'zh-TW': `獨特情感磁場：金星${venus.sign['zh-TW']}結合基因天賦「${venusKey.gift['zh-TW']}」，具長久吸引力。`, en: `Authentic Magnetism: Venus in ${venus.sign.en} paired with Gift of ${venusKey.gift.en}.` },
      { 'zh-TW': `奇門六合貴人方位「${qimen.domainVectors[3]?.direction['zh-TW'] || '吉方'}」有助增進情感與人脈和合。`, en: `Qi Men Six-Harmony sector (${qimen.domainVectors[3]?.direction.en || 'favorable'}) supports warm connection.` },
    ],
    blindSpots: [
      { 'zh-TW': '避免把未說出口的期待當作對方的默認考題，直接而溫和地表達需求最有效。', en: 'State emotional needs warmly and directly rather than expecting mind-reading.' },
      { 'zh-TW': `當月亮${moon.sign['zh-TW']}缺乏安全感時容易過度防備或反覆試探。`, en: `When ${moon.sign.en} Moon feels unsettled, avoid defensive withdrawal or over-testing.` },
    ],
    concreteSteps: [
      { 'zh-TW': '建立「每週高品質深度對話 30 分鐘」或「清晰伴侶篩選三條不可妥協底線」。', en: 'Define 3 non-negotiable relationship standards or protect a weekly 30-min deep check-in.' },
      { 'zh-TW': '尊重彼此的能量中心節奏，情緒高漲時先冷靜 2 小時再溝通核心議題。', en: 'Respect each other’s emotional wave—pause during spikes before discussing delicate matters.' },
    ],
    masterGuidance: {
      'zh-TW': `你最契合的伴侶與夥伴，是能尊重你「${humanDesign.definition['zh-TW'].split('（')[0]}」獨立空間，同時在價值觀上與你「金星${venus.sign['zh-TW']}」深度共振的人。`,
      en: `Your most fulfilling bonds honor your Human Design (${humanDesign.definition.en.split('(')[0].trim()}) space while resonating authentically with your Venus in ${venus.sign.en}.`,
    },
  };

  // 5. Health & Vitality
  const weakestEl = (Object.entries(bazi.fiveElements).sort((a, b) => a[1] - b[1])[0][0]) as string;
  const strongestEl = (Object.entries(bazi.fiveElements).sort((a, b) => b[1] - a[1])[0][0]) as string;
  const elOrganZh: Record<string, string> = {
    Wood: '肝膽疏泄、眼睛疲勞與神經舒壓',
    Fire: '心血管循環、心火燥熱與睡眠品質',
    Earth: '脾胃消化、代謝濕氣與飲食定時',
    Metal: '肺部呼吸道、鼻敏皮膚與肩頸放鬆',
    Water: '腎氣儲備、腰背疲勞與深度修復睡眠',
  };
  const elOrganEn: Record<string, string> = {
    Wood: 'liver/nervous-system decompression & eye rest',
    Fire: 'cardiovascular balance & deep sleep cadence',
    Earth: 'digestion, metabolism & grounded meal routines',
    Metal: 'respiratory vitality, skin & structured recovery',
    Water: 'adrenal/kidney recovery & restorative sleep',
  };
  const healthDomain: DomainSynthesis = {
    id: 'health',
    title: { 'zh-TW': '身心能量與養生調頻', en: 'Vitality, Nervous System & Wellness' },
    resonanceScore: clamp(83 + (humanDesign.openCenters.length >= 3 ? 6 : 2), 75, 95),
    momentumScore: clamp(76 + (input.calibration?.currentStressLevel ? (5 - input.calibration.currentStressLevel) * 4 : 4), 56, 94),
    convergingSignals: [
      {
        system: { 'zh-TW': '八字五行平衡', en: 'BaZi Five Elements' },
        signal: {
          'zh-TW': `五行最旺「${EL_ZH[strongestEl] || strongestEl}」、相對偏弱「${EL_ZH[weakestEl] || weakestEl}」，養生重點在「${elOrganZh[weakestEl]}」`,
          en: `Strongest ${strongestEl}, lightest ${weakestEl} — prioritize ${elOrganEn[weakestEl]}`,
        },
      },
      {
        system: { 'zh-TW': '紫微疾厄宮', en: 'Zi Wei Health Palace' },
        signal: {
          'zh-TW': `疾厄宮坐「${starNamesZh(healthPalace)}」`,
          en: `Health Palace: ${starNamesEn(healthPalace)}`,
        },
      },
      {
        system: { 'zh-TW': '人類圖空白能量中心 / 七大脈輪', en: 'Human Design & 7 Chakras' },
        signal: {
          'zh-TW': `共 ${humanDesign.openCenters.length} 個開放中心；脈輪最強「${chakras.dominantChakra['zh-TW']}」，優先滋養「${chakras.needsCareChakra['zh-TW']}」`,
          en: `${humanDesign.openCenters.length} open center(s); strongest ${chakras.dominantChakra.en}, care priority: ${chakras.needsCareChakra.en}`,
        },
      },
    ],
    tensions: [
      {
        'zh-TW': `當偏旺的「${EL_ZH[strongestEl] || strongestEl}」能量過度亢奮時易忽略身體警訊，維持穩定作息比事後補救更有效。`,
        en: `Excess ${strongestEl} momentum can mask subtle fatigue signals—preventive pacing beats recovery sprints.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `中醫五行命理（偏旺${EL_ZH[strongestEl]}、偏弱${EL_ZH[weakestEl]}）與人類圖「${humanDesign.definedCenters.length} 有定義／${humanDesign.openCenters.length} 開放中心」共同指向一個關鍵健康法則：你的消耗大多不是來自單純體力，而是「神經系統長期吸收他人焦慮與睡眠節律紊亂」。\n\n日常保養請重點守護「${elOrganZh[weakestEl]}」，並把人類圖的滿足指標「${humanDesign.signature['zh-TW'].split(' ')[0]}」當作每日能量儀表板：一旦連續三天出現「${humanDesign.notSelfTheme['zh-TW'].split(' ')[0]}」，就應立刻啟動減壓與睡眠修復機制。`,
      en: `Traditional Five-Element balance (strong ${strongestEl}, lighter ${weakestEl}) and your Human Design (${humanDesign.definedCenters.length} defined / ${humanDesign.openCenters.length} open centers) highlight a clear somatic pattern: fatigue stems primarily from nervous-system overstimulation and absorbed external pressure.\n\nProtect ${elOrganEn[weakestEl]} proactively, using your Human Design Signature (${humanDesign.signature.en}) vs Not-Self (${humanDesign.notSelfTheme.en}) as your daily vitality gauge.`,
    },
    strengths: [
      { 'zh-TW': `體感覺察敏銳：能透過情緒與睡眠品質提早察覺身心失衡訊號。`, en: 'High Somatic Awareness: early mood and sleep shifts alert you well before burnout.' },
    ],
    blindSpots: [
      { 'zh-TW': `睡前滑手機或帶工作情緒入睡，會讓 ${humanDesign.openCenters.length} 個開放中心整晚無法真正關機。`, en: `Late-night screens keep your ${humanDesign.openCenters.length} open center(s) wired overnight.` },
    ],
    concreteSteps: [
      { 'zh-TW': `每晚睡前 30 分鐘離線留白（閱讀／拉伸／泡腳），重點調理「${elOrganZh[weakestEl]}」。`, en: `Protect a 30-min offline wind-down nightly supporting ${elOrganEn[weakestEl]}.` },
      { 'zh-TW': '每週安排至少 2 次規律有氧或親近大自然步行，釋放累積壓力激素。', en: 'Schedule 2+ weekly outdoor movement sessions to discharge accumulated cortisol.' },
    ],
    masterGuidance: {
      'zh-TW': `建議每週安排固定「能量歸零時段」，針對八字偏弱五行加強「${elOrganZh[weakestEl]}」，並透過人類圖「${humanDesign.signature['zh-TW'].split(' ')[0]}」指標檢視身心是否處於順流。`,
      en: `Protect weekly decompression rituals supporting ${elOrganEn[weakestEl]}, using your Human Design Signature (${humanDesign.signature.en}) as your real-time somatic health gauge.`,
    },
  };

  // 6. Tactical Timing & Forecast
  const monthlyForecast = calculateMonthlyForecast(bazi, numerology, targetYear);
  const peakMonths = [...monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 3);
  const cautionMonths = [...monthlyForecast].sort((a, b) => a.score - b.score).slice(0, 2);

  const timingDomain: DomainSynthesis = {
    id: 'timing',
    title: { 'zh-TW': `${targetYear} 流年時機與即時占卜共識`, en: `${targetYear} Timing & Live Divination Consensus` },
    resonanceScore: clamp(79 + Math.abs(tarotAvg) * 5 + (iching.primary.fortuneTone === 'auspicious' ? 6 : 2), 72, 95),
    momentumScore: clamp(70 + ichingBonus + tarotAvg * 7, 50, 97),
    convergingSignals: [
      {
        system: { 'zh-TW': '易經占卦', en: 'I Ching' },
        signal: {
          'zh-TW': `本卦「${iching.primary.nameZh}」${iching.relating ? ` → 變卦「${iching.relating.nameZh}」` : ''}（${iching.tiYongAnalysis['zh-TW'].split('：')[0]}）`,
          en: `${iching.primary.nameEn}${iching.relating ? ` → ${iching.relating.nameEn}` : ''} (${iching.tiYongAnalysis.en.split(':')[0]})`,
        },
      },
      {
        system: { 'zh-TW': '塔羅牌陣', en: 'Tarot' },
        signal: {
          'zh-TW': `${tarot.overallEnergy['zh-TW']}（結果牌：${tarot.cards[tarot.cards.length - 1].name['zh-TW']}）`,
          en: `${tarot.overallEnergy.en} (Outcome: ${tarot.cards[tarot.cards.length - 1].name.en})`,
        },
      },
      {
        system: { 'zh-TW': '北歐盧恩', en: 'Elder Futhark' },
        signal: {
          'zh-TW': `當下樞紐「${runes.drawn[1]?.symbol || runes.drawn[0].symbol} ${runes.drawn[1]?.name['zh-TW'] || runes.drawn[0].name['zh-TW']}」`,
          en: `Present Pivot: ${runes.drawn[1]?.symbol || runes.drawn[0].symbol} ${runes.drawn[1]?.name.en || runes.drawn[0].name.en}`,
        },
      },
      {
        system: { 'zh-TW': '大六壬 / 雷諾曼 / 占星骰 / 天使數字', en: 'Da Liu Ren / Lenormand / AstroDice / Angel' },
        signal: {
          'zh-TW': `大六壬「${daLiuRen.keTi['zh-TW'].split('（')[0]}」× 雷諾曼核心「${lenormand.cards[2].symbol}${lenormand.cards[2].name['zh-TW']}」× 占星骰「${astroDice.planet.symbol}${astroDice.sign.symbol} H${astroDice.house.number}」× 天使數字 ${angelOracle.primaryNumber}`,
          en: `Da Liu Ren ${daLiuRen.keTi.en} × Lenormand Pivot ${lenormand.cards[2].name.en} × AstroDice ${astroDice.planet.symbol}${astroDice.sign.symbol} H${astroDice.house.number} × Angel ${angelOracle.primaryNumber}`,
        },
      },
      {
        system: { 'zh-TW': '年度流月高峰', en: 'Annual Peak Months' },
        signal: {
          'zh-TW': `${targetYear} 黃金高峰月：${peakMonths.map((m) => `${m.monthLabel['zh-TW']}(${m.score}分)`).join('、')}｜宜守月：${cautionMonths.map((m) => m.monthLabel['zh-TW']).join('、')}`,
          en: `${targetYear} Peak Months: ${peakMonths.map((m) => `${m.monthLabel.en} (${m.score})`).join(', ')} | Caution: ${cautionMonths.map((m) => m.monthLabel.en).join(', ')}`,
        },
      },
    ],
    tensions: [
      {
        'zh-TW': `奇門警示方向「${qimen.cautionDirection['zh-TW']}」與 ${cautionMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 不宜情緒化硬推，重大簽約宜雙重覆核。`,
        en: `Avoid forcing moves aligned with Qi Men’s caution sector (${qimen.cautionDirection.en}) or during ${cautionMonths.map((m) => m.monthLabel.en).join(' & ')}.`,
      },
    ],
    deepAnalysis: {
      'zh-TW': `將 ${targetYear} 全年宏觀週期（八字流年「${bazi.annualPillar.stem}${bazi.annualPillar.branch}」＋個人流年數 ${numerology.personalYear}＋外行星行運）與當下四大即時占卜（易經「${iching.primary.nameZh}」、塔羅「${tarot.cards[tarot.cards.length - 1].name['zh-TW']}」、盧恩「${runes.drawn[1]?.name['zh-TW'] || runes.drawn[0].name['zh-TW']}」、奇門「${qimen.dunType === 'Yang' ? '陽' : '陰'}遁${qimen.juNumber}局」）合參，今年的節奏十分明確：\n\n請把年度最重要的一到兩個決策（升遷談判、投資重倉、簽約創業或關係推進）集中排在 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 這三個高分順風月；而在 ${cautionMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 則採取「複盤優化＋現金守成」策略，即可全年穩居主動權。`,
      en: `Triangulating your ${targetYear} macro cycles (BaZi ${bazi.annualPillar.stem}${bazi.annualPillar.branch}, Personal Year ${numerology.personalYear}, outer-planet transits) with all four live tactical oracles (I Ching ${iching.primary.nameEn}, Tarot ${tarot.cards[tarot.cards.length - 1].name.en}, Rune ${runes.drawn[1]?.name.en || runes.drawn[0].name.en}, Qi Men Ju ${qimen.juNumber}) reveals a crisp yearly cadence:\n\nConcentrate your boldest launches, offers, and deals inside ${peakMonths.map((m) => m.monthLabel.en).join(', ')}, while using ${cautionMonths.map((m) => m.monthLabel.en).join(' & ')} for auditing, recovery, and quiet preparation.`,
    },
    strengths: [
      { 'zh-TW': `易經體用分析：${iching.tiYongAnalysis['zh-TW']}`, en: `I Ching Ti-Yong: ${iching.tiYongAnalysis.en}` },
    ],
    blindSpots: [
      { 'zh-TW': '避免在運勢低谷月因為焦慮而倉促簽下長期綁定合約或盲目換賽道。', en: 'Avoid locking into long-term commitments out of impatience during lower-score months.' },
    ],
    concreteSteps: [
      { 'zh-TW': `立即在行事曆標記 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 為「年度關鍵發力窗」。`, en: `Mark ${peakMonths.map((m) => m.monthLabel.en).join(', ')} on your calendar as prime execution windows.` },
      { 'zh-TW': `配合塔羅指引：${tarot.cards[tarot.cards.length - 1].interpretation['zh-TW']}`, en: `Apply Tarot counsel: ${tarot.cards[tarot.cards.length - 1].interpretation.en}` },
    ],
    masterGuidance: {
      'zh-TW': `即時占卜（易經＋塔羅＋盧恩＋奇門）與年度流年（八字＋占星＋靈數）呈現清晰行動脈絡：以「${iching.primary.image['zh-TW']}」為心法，把握 ${targetYear} 年流年數 ${numerology.personalYear} 的關鍵躍遷期。`,
      en: `Live tactical oracles (I Ching, Tarot, Runes, Qi Men) converge with your ${targetYear} macro cycles (BaZi, Transits, Personal Year ${numerology.personalYear}): embody ${iching.primary.image.en} and act decisively on high-resonance windows.`,
    },
  };

  const domains: DomainSynthesis[] = [
    identityDomain,
    careerDomain,
    wealthDomain,
    loveDomain,
    healthDomain,
    timingDomain,
  ];

  const overallResonanceScore = clamp(
    domains.reduce((acc, d) => acc + d.resonanceScore, 0) / domains.length,
    75,
    96
  );

  const focusTagZh: Record<FocusArea, string> = {
    overall: '全盤總覽',
    career: '事業躍遷',
    wealth: '財富顯化',
    love: '關係和合',
    health: '身心平衡',
    decision: '關鍵決策',
    annual: `${targetYear} 流年佈局`,
  };

  const archetypeTitle: BilingualText = {
    'zh-TW': `${bazi.dayMaster.stem}日主 × ${sun.sign['zh-TW']} × ${humanDesign.type['zh-TW'].split(' ')[0]}（Kin ${mayan.kin} ${mayan.seal.name['zh-TW']}）`,
    en: `${bazi.dayMaster.stem} (${bazi.dayMaster.element}) × ${sun.sign.en} Sun × ${humanDesign.typeCode} (Kin ${mayan.kin} ${mayan.seal.name.en})`,
  };

  const executiveSummary: BilingualText = {
    'zh-TW': `經 28 大全門派（中式 13 派含三式合一／河洛梅花／黃金擇日、西洋 9 派含太陽返照／小限／法達、身心靈 6 派）高精度合參（跨系統共識度 ${overallResonanceScore}%），您屬於極具辨識度的「${archetypeTitle['zh-TW']}」格局（八字「${bazi.geJu.name['zh-TW'].split('（')[0]}」・稱骨「${boneWeight.weightDisplayZh}」・吠陀月宿「${vedic.nakshatra.name['zh-TW']}」）。針對「${focusTagZh[input.focusArea]}」，各派指出：順應人類圖「${humanDesign.strategy['zh-TW']}」與八字喜用「${favZhStr}」，配合西洋小限第 ${westernPredictive.profection.profectedHouse} 宮（${westernPredictive.profection.timeLord['zh-TW']}）、三式合一（共振 ${sanShiExtended.sanShiUnited.harmonyScore}%）與首選吉日 ${auspiciousDates.topDates[0]?.dateStr}，把握 ${targetYear} 年黃金高峰月「${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')}」即可迎來高維突破。`,
    en: `Across all 28 Eastern (13), Western (9), and Holistic (6) schools (${overallResonanceScore}% resonance), your unified blueprint forms ${archetypeTitle.en}. Aligning Human Design (${humanDesign.strategy.en}), favorable BaZi elements (${bazi.favorableElements.join(', ')}), House ${westernPredictive.profection.profectedHouse} Profection, San Shi United (${sanShiExtended.sanShiUnited.harmonyScore}%), and top Golden Date ${auspiciousDates.topDates[0]?.dateStr} concentrates maximum leverage in ${peakMonths.map((m) => m.monthLabel.en).join(', ')}.`,
  };

  const topConvergences: BilingualText[] = [
    {
      'zh-TW': `【天賦定錨】八字日主「${bazi.dayMaster.stem}${EL_ZH[bazi.dayMaster.element] || bazi.dayMaster.element}（${bazi.geJu.name['zh-TW'].split('（')[0]}）」、西洋太陽「${sun.sign['zh-TW']}」與基因天命「${geneKeys.spheres[0].gift['zh-TW']}」三方交匯，鎖定核心競爭力。`,
      en: `[Core Edge] BaZi (${bazi.dayMaster.stem} · ${bazi.geJu.name.en}), Sun in ${sun.sign.en}, and Gene Key Gift (${geneKeys.spheres[0].gift.en}) converge on your highest-leverage talent.`,
    },
    {
      'zh-TW': `【決策校準】以人類圖「${humanDesign.authority['zh-TW'].split('（')[0]}」作為最終過濾器，並結合奇門吉方「${qimen.bestDirection['zh-TW'].split('（')[0]}」行動，大幅降低誤判風險。`,
      en: `[Decision Filter] Combine Human Design ${humanDesign.authority.en.split('(')[0].trim()} with Qi Men’s prime vector (${qimen.bestDirection.en}) to minimize costly detours.`,
    },
    {
      'zh-TW': `【即時與流月共識】易經「${iching.primary.nameZh}」、塔羅「${tarot.cards[tarot.cards.length - 1].name['zh-TW']}」與盧恩「${runes.drawn[1]?.name['zh-TW'] || runes.drawn[0].name['zh-TW']}」同步呼應 ${targetYear} 流年數 ${numerology.personalYear}（高峰月：${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')}）。`,
      en: `[Tactical & Monthly Alignment] I Ching (${iching.primary.nameEn}), Tarot (${tarot.cards[tarot.cards.length - 1].name.en}), and Rune (${runes.drawn[1]?.name.en || runes.drawn[0].name.en}) reinforce ${targetYear} Personal Year ${numerology.personalYear} (Peak: ${peakMonths.map((m) => m.monthLabel.en).join(', ')}).`,
    },
  ];

  const actionPlan: SynthesisResult['actionPlan'] = [
    {
      timeframe: { 'zh-TW': '未來 7–14 天（即時校正）', en: 'Next 7–14 Days (Immediate Alignment)' },
      action: {
        'zh-TW': `依循易經「${iching.primary.nameZh}」與盧恩「${runes.drawn[1]?.symbol || runes.drawn[0].symbol}」提醒：${runes.drawn[1]?.advice['zh-TW'] || runes.drawn[0].advice['zh-TW']}`,
        en: `Act on I Ching (${iching.primary.nameEn}) & Rune (${runes.drawn[1]?.symbol || runes.drawn[0].symbol}) counsel: ${runes.drawn[1]?.advice.en || runes.drawn[0].advice.en}`,
      },
    },
    {
      timeframe: { 'zh-TW': '未來 1–3 個月（佈局推進）', en: 'Next 1–3 Months (Strategic Execution)' },
      action: {
        'zh-TW': `鎖定「${astrology.midheaven.sign['zh-TW']}」天頂與紫微化祿所在宮位資源，主動開啟與八字喜用五行（${favZhStr}）相合的關鍵專案或合作。`,
        en: `Focus resources around your ${astrology.midheaven.sign.en} Midheaven & Zi Wei Hua Lu sector, advancing ventures aligned with your favorable ${bazi.favorableElements.join('/')} elements.`,
      },
    },
    {
      timeframe: { 'zh-TW': `${targetYear} 年度主軸（長線複利）`, en: `${targetYear} Annual Horizon (Compounding Mastery)` },
      action: {
        'zh-TW': `在 ${peakMonths.map((m) => m.monthLabel['zh-TW']).join('、')} 重手推進核心目標，並持續轉化基因鎖鑰「${geneKeys.spheres[0].shadow['zh-TW']} → ${geneKeys.spheres[0].gift['zh-TW']}」。`,
        en: `Execute major milestones during ${peakMonths.map((m) => m.monthLabel.en).join(', ')} while transmuting Gene Key ${geneKeys.spheres[0].gate} (${geneKeys.spheres[0].shadow.en} → ${geneKeys.spheres[0].gift.en}).`,
      },
    },
  ];

  const luckyBlueprint = buildLuckyBlueprint(bazi, qimen, astrology, numerology, humanDesign);
  const synastry = calculateSynastry(input.partner, bazi, astrology, mayan, numerology, targetYear);
  const mbtiCrossCheck = buildMbtiCrossCheck(input.mbti, astrology, humanDesign, bazi);
  const calibration = evaluateCalibration(input.calibration, humanDesign, bazi, astrology);
  const currentStateDiagnosis = buildCurrentStateDiagnosis(
    input.currentReality,
    bazi,
    astrology,
    humanDesign,
    chakras,
    vedic,
    monthlyForecast
  );
  const masterDigest = buildMasterDigest({
    targetYear,
    focusArea: input.focusArea,
    userQuestion: input.userQuestion,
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
  });

  return {
    overallResonanceScore,
    archetypeTitle,
    executiveSummary,
    mbtiCrossCheck,
    domains,
    monthlyForecast,
    luckyBlueprint,
    synastry,
    topConvergences,
    actionPlan,
    calibration,
    currentStateDiagnosis,
    masterDigest,
    sensitivityWarnings,
  };
}
