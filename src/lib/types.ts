export type Locale = 'zh-TW' | 'en';

export interface BilingualText {
  'zh-TW': string;
  en: string;
}

export type Gender = 'male' | 'female';
export type CalendarType = 'solar' | 'lunar';
export type ZiHourRule = 'split' | 'nextDay';
export type HouseSystem = 'placidus' | 'wholeSign' | 'alcabitius';
export type DateSelectionPurpose =
  | 'general'
  | 'contract'
  | 'business'
  | 'moving'
  | 'romance'
  | 'wealth'
  | 'travel';
export type FocusArea =
  | 'overall'
  | 'career'
  | 'wealth'
  | 'love'
  | 'health'
  | 'decision'
  | 'annual';

export type CareerStage = 'employed' | 'entrepreneur' | 'transition' | 'freelance' | 'student' | 'executive';
export type RelationshipStatus = 'single' | 'dating' | 'married' | 'complicated';

export interface CityInfo {
  id: string;
  nameEn: string;
  nameZh: string;
  countryEn: string;
  countryZh: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface DrawnTarotInput {
  cardId: number;
  reversed: boolean;
  position: 'past' | 'present' | 'future' | 'advice' | 'outcome';
}

export interface DrawnRuneInput {
  runeId: number;
  reversed: boolean;
  position: 'past' | 'present' | 'future';
}

export interface CalibrationAnswers {
  decisionStyle?: 'gut' | 'emotional' | 'analytical' | 'wait';
  energyRhythm?: 'steady' | 'bursts' | 'guide' | 'reflective';
  majorTurningYear?: number | null;
  currentStressLevel?: 1 | 2 | 3 | 4 | 5;
}

export interface PartnerInput {
  enabled: boolean;
  label?: string; // e.g., Partner / Co-founder
  relationshipType: 'romance' | 'business' | 'family';
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
}

export interface PalmistryFaceInput {
  handShape?: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  headLine?: 'straight' | 'sloped' | 'forked';
  heartLine?: 'curved' | 'straight' | 'deep';
  fateLine?: 'clear' | 'broken' | 'faint';
  forehead?: 'broad' | 'rounded' | 'narrow';
  noseBridge?: 'highFull' | 'straightLean' | 'roundedTip';
  chinShape?: 'fullSquare' | 'pointed' | 'rounded';
}

export interface AstroDiceInput {
  planetIdx: number;
  signIdx: number;
  houseNum: number;
}

export interface LenormandDrawInput {
  cardIds: number[];
}

export interface CurrentRealityInput {
  personalityMood?: 'driven' | 'reflective' | 'anxious' | 'seekingChange' | 'balanced';
  healthFocus?: 'vital' | 'sleepFatigue' | 'digestion' | 'neckShoulder' | 'emotionalStress';
  wealthState?: 'tightDebt' | 'buildingSavings' | 'steady' | 'investingGrowth' | 'seekingBreakthrough';
  careerPulse?: 'rising' | 'bottleneck' | 'burnout' | 'officePolitics' | 'launchingNew';
  lovePulse?: 'seekingMatch' | 'harmonious' | 'communicationGap' | 'fadingSpark' | 'selfFocus';
  selfNote?: string;
}

export interface CurrentDimensionDiagnosis {
  id: 'personality' | 'health' | 'wealth' | 'career' | 'love';
  label: BilingualText;
  currentChoiceLabel: BilingualText;
  alignmentScore: number; // 0-100 how aligned current reality is with natal blueprint
  natalComparison: BilingualText;
  prescription: BilingualText;
}

export interface CurrentStateDiagnosis {
  provided: boolean;
  overallAlignment: number;
  headline: BilingualText;
  dimensions: CurrentDimensionDiagnosis[];
}

export interface PredictionInput {
  // Core Birth Info
  calendarType?: CalendarType; // default 'solar'
  lunarIsLeapMonth?: boolean; // used when calendarType === 'lunar'
  birthDate: string; // YYYY-MM-DD (Gregorian, or Lunar YYYY-MM-DD when calendarType==='lunar')
  birthTime: string; // HH:mm (24h local clock time)
  birthTimeUnknown?: boolean;
  birthTimeUncertaintyMinutes?: number;
  city: CityInfo;
  gender: Gender;

  // Optional Identity & Life Context
  englishName?: string;
  chineseName?: string;
  careerStage?: CareerStage;
  relationshipStatus?: RelationshipStatus;
  mbti?: string; // e.g. 'INTJ', 'ENFP'
  partner?: PartnerInput;

  // Calculation Precision Options
  ziHourRule: ZiHourRule;
  houseSystem: HouseSystem;
  southernHemisphereAdjustment?: boolean;

  // Tactical Divination & Query
  focusArea: FocusArea;
  userQuestion?: string;
  targetYear?: number;
  tarotDraw?: DrawnTarotInput[];
  ichingCoins?: number[];
  runeDraw?: DrawnRuneInput[];
  lenormandDraw?: LenormandDrawInput;
  astroDice?: AstroDiceInput;
  palmistryFace?: PalmistryFaceInput;
  enneagramSelfHint?: number;
  currentReality?: CurrentRealityInput;

  // Optional Calibration for Rectification
  calibration?: CalibrationAnswers;
}

export interface PrecisionMetrics {
  utcIso: string;
  localClockIso: string;
  resolvedGregorianDate: string;
  convertedFromLunar: boolean;
  timezoneOffsetMinutes: number;
  dstActive: boolean;
  longitudeCorrectionMinutes: number;
  equationOfTimeMinutes: number;
  trueSolarTimeIso: string;
  trueSolarTimeDisplay: string;
  julianDayUT: number;
  solarLongitudeDeg: number;
  designSolarLongitudeDeg: number;
  designUtcIso: string;
  designArcErrorDeg: number;
  computationalTolerancePct: number;
  ephemerisModel: string;
}

export interface SensitivityWarning {
  severity: 'info' | 'warning' | 'critical';
  system: BilingualText;
  title: BilingualText;
  detail: BilingualText;
}

// 1. BaZi (八字)
export interface BaZiPillar {
  label: BilingualText;
  stem: string;
  branch: string;
  stemElement: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  branchElement: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  stemYinYang: 'Yang' | 'Yin';
  tenGod: BilingualText;
  hiddenStems: { stem: string; element: string; tenGod: BilingualText }[];
  naYin: BilingualText;
  lifeStage: BilingualText;
}

export interface DaYunCycle {
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  stem: string;
  branch: string;
  element: string;
  isCurrent: boolean;
  tenGodLabel: BilingualText;
  rating: 'peak' | 'favorable' | 'balanced' | 'tempering';
  commentary: BilingualText;
}

export interface BaZiResult {
  lunarDateStr: string;
  zodiac: BilingualText;
  solarTerm: { current: BilingualText; next: BilingualText; daysSinceTerm: number };
  pillars: {
    year: BaZiPillar;
    month: BaZiPillar;
    day: BaZiPillar;
    hour: BaZiPillar;
  };
  dayMaster: {
    stem: string;
    element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
    yinYang: 'Yang' | 'Yin';
    strengthScore: number;
    strengthLabel: BilingualText;
    archetype: BilingualText;
  };
  geJu: {
    name: BilingualText;
    description: BilingualText;
  };
  fiveElements: Record<'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water', number>;
  favorableElements: ('Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water')[];
  unfavorableElements: ('Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water')[];
  suitableIndustries: BilingualText[];
  daYun: DaYunCycle[];
  annualPillar: {
    year: number;
    stem: string;
    branch: string;
    interaction: BilingualText;
    branchDynamics: BilingualText[]; // 刑沖合害 detection against natal 4 branches
  };
  shenSha: BilingualText[];
  deepNarrative: BilingualText;
  summary: BilingualText;
}

// 2. Zi Wei Dou Shu (紫微斗數)
export interface ZiWeiPalace {
  index: number;
  nameZh: string;
  nameEn: string;
  heavenlyStem: string;
  earthlyBranch: string;
  isBodyPalace: boolean;
  isSoulPalace: boolean;
  majorStars: { nameZh: string; nameEn: string; brightness?: string; mutagen?: string }[];
  minorStars: { nameZh: string; nameEn: string }[];
  decadalRange: [number, number];
}

export interface ZiWeiPalaceDeepNote {
  palaceKey: string;
  palaceName: BilingualText;
  starsDisplay: BilingualText;
  interpretation: BilingualText;
}

export interface ZiWeiResult {
  fiveElementsClass: BilingualText;
  soulStar: BilingualText;
  bodyStar: BilingualText;
  soulPalaceBranch: string;
  bodyPalaceName: BilingualText;
  palaces: ZiWeiPalace[];
  fourTransformations: {
    type: 'Lu' | 'Quan' | 'Ke' | 'Ji';
    label: BilingualText;
    star: BilingualText;
    palace: BilingualText;
    deepMeaning: BilingualText;
  }[];
  horoscope?: {
    targetYear: number;
    nominalAge: number;
    decadalGanZhi: string;
    decadalMutagen: { type: string; star: string }[];
    yearlyGanZhi: string;
    yearlyMutagen: { type: string; star: string }[];
    flyingStarSummary: BilingualText;
  };
  keyPalaceReadings: ZiWeiPalaceDeepNote[]; // 命宮, 官祿, 財帛, 夫妻, 遷移, 福德
  summary: BilingualText;
}

// 3. I Ching (易經六爻 / 梅花易數)
export interface HexagramInfo {
  number: number;
  binary: string;
  nameZh: string;
  nameEn: string;
  upperTrigram: BilingualText;
  lowerTrigram: BilingualText;
  judgment: BilingualText;
  image: BilingualText;
  element: string;
  fortuneTone: 'auspicious' | 'balanced' | 'cautious' | 'transformative';
}

export interface IChingResult {
  method: 'coins' | 'meihua';
  lines: number[];
  changingLines: number[];
  primary: HexagramInfo;
  nuclear: HexagramInfo;
  relating: HexagramInfo | null;
  tiYongAnalysis: BilingualText;
  movingLineGuidance: BilingualText;
  summary: BilingualText;
}

// 4. Qi Men Dun Jia (奇門遁甲)
export interface QiMenPalace {
  palaceNum: number;
  direction: BilingualText;
  trigram: BilingualText;
  heavenStem: string;
  earthStem: string;
  star: BilingualText;
  door: BilingualText;
  deity: BilingualText;
  auspiciousness: 'auspicious' | 'neutral' | 'caution';
}

export interface QiMenResult {
  dunType: 'Yang' | 'Yin';
  juNumber: number;
  solarTerm: BilingualText;
  dutyStar: BilingualText;
  dutyDoor: BilingualText;
  bestDirection: BilingualText;
  cautionDirection: BilingualText;
  palaces: QiMenPalace[];
  domainVectors: { domain: BilingualText; direction: BilingualText; reading: BilingualText }[];
  summary: BilingualText;
}

// 5. Nameology (姓名學)
export interface NameologyGridItem {
  label: BilingualText;
  strokes: number;
  element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  luck: 'Great' | 'Good' | 'Mixed' | 'Caution';
  meaning: BilingualText;
}

export interface NameologyResult {
  available: boolean;
  fullName: string;
  characterStrokes: { char: string; strokes: number; source: 'kangxi' | 'estimated' }[];
  fiveGrids?: {
    heaven: NameologyGridItem;
    human: NameologyGridItem;
    earth: NameologyGridItem;
    outer: NameologyGridItem;
    total: NameologyGridItem;
  };
  sanCai?: {
    combination: string;
    harmony: BilingualText;
  };
  summary: BilingualText;
}

// 6. Western Natal Astrology (西洋占星)
export interface PlanetPosition {
  id: string;
  name: BilingualText;
  symbol: string;
  longitude: number;
  signIndex: number;
  sign: BilingualText;
  signSymbol: string;
  degreeInSign: number;
  house: number;
  retrograde: boolean;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
}

export interface AstroAspect {
  planetA: string;
  planetB: string;
  type: 'Conjunction' | 'Sextile' | 'Square' | 'Trine' | 'Opposition';
  label: BilingualText;
  angle: number;
  orb: number;
  harmonious: boolean;
}

export interface PlanetDeepInsight {
  planetId: string;
  title: BilingualText;
  placement: BilingualText;
  interpretation: BilingualText;
}

export interface AstrologyResult {
  houseSystem: HouseSystem;
  ascendant: { longitude: number; sign: BilingualText; degreeInSign: number; symbol: string };
  midheaven: { longitude: number; sign: BilingualText; degreeInSign: number; symbol: string };
  houseCusps: number[];
  planets: PlanetPosition[];
  aspects: AstroAspect[];
  elementsBalance: Record<'Fire' | 'Earth' | 'Air' | 'Water', number>;
  modalitiesBalance: Record<'Cardinal' | 'Fixed' | 'Mutable', number>;
  currentTransits: {
    transitPlanet: BilingualText;
    natalPlanet: BilingualText;
    aspect: BilingualText;
    orb: number;
    theme: BilingualText;
  }[];
  planetInsights: PlanetDeepInsight[];
  aspectNarratives: BilingualText[];
  summary: BilingualText;
}

// 7. Tarot (塔羅牌)
export interface TarotCardReading {
  id: number;
  name: BilingualText;
  arcana: 'Major' | 'Minor';
  suit?: BilingualText;
  reversed: boolean;
  position: BilingualText;
  keywords: BilingualText;
  interpretation: BilingualText;
  energyScore: number;
}

export interface TarotResult {
  cards: TarotCardReading[];
  overallEnergy: BilingualText;
  summary: BilingualText;
}

// 8. Numerology (生命靈數)
export interface NumerologyResult {
  lifePath: number;
  birthdayNumber: number;
  personalYear: number;
  expressionNumber: number | null;
  soulUrgeNumber: number | null;
  personalityNumber: number | null;
  maturityNumber: number | null;
  masterNumbers: number[];
  gridCounts: Record<number, number>;
  activeLines: BilingualText[];
  missingNumbers: number[];
  missingNumberLessons: BilingualText[];
  lifePathProfile: BilingualText;
  personalYearTheme: BilingualText;
  summary: BilingualText;
}

// 9. Runes (盧恩符文)
export interface RuneReading {
  id: number;
  symbol: string;
  name: BilingualText;
  phonetic: string;
  reversed: boolean;
  position: BilingualText;
  meaning: BilingualText;
  advice: BilingualText;
}

export interface RunesResult {
  drawn: RuneReading[];
  summary: BilingualText;
}

// 10. Human Design (人類圖)
export interface GateActivation {
  planet: string;
  planetLabel: BilingualText;
  longitude: number;
  gate: number;
  line: number;
}

export type CenterId =
  | 'Head'
  | 'Ajna'
  | 'Throat'
  | 'G'
  | 'Heart'
  | 'Sacral'
  | 'SolarPlexus'
  | 'Spleen'
  | 'Root';

export interface CenterDeepNote {
  center: CenterId;
  name: BilingualText;
  defined: boolean;
  theme: BilingualText;
  guidance: BilingualText;
}

export interface HumanDesignResult {
  type: BilingualText;
  typeCode: 'Manifestor' | 'Generator' | 'Manifesting Generator' | 'Projector' | 'Reflector';
  strategy: BilingualText;
  authority: BilingualText;
  profile: string;
  profileLabel: BilingualText;
  definition: BilingualText;
  notSelfTheme: BilingualText;
  signature: BilingualText;
  incarnationCross: BilingualText;
  definedCenters: CenterId[];
  openCenters: CenterId[];
  centerInsights: CenterDeepNote[];
  activeChannels: {
    id: string;
    gates: [number, number];
    centers: [CenterId, CenterId];
    name: BilingualText;
  }[];
  personalityActivations: GateActivation[];
  designActivations: GateActivation[];
  summary: BilingualText;
}

// 11. Gene Keys (基因天命)
export interface GeneKeySphere {
  sphere: BilingualText;
  sequence: 'Activation' | 'Venus' | 'Pearl';
  gate: number;
  line: number;
  shadow: BilingualText;
  gift: BilingualText;
  siddhi: BilingualText;
}

export interface GeneKeysResult {
  spheres: GeneKeySphere[];
  summary: BilingualText;
}

// 12. Mayan Calendar (瑪雅十三月亮曆)
export interface MayanResult {
  kin: number;
  tone: { number: number; name: BilingualText; keyword: BilingualText };
  seal: { number: number; name: BilingualText; color: 'Red' | 'White' | 'Blue' | 'Yellow'; keyword: BilingualText };
  wavespell: { sealNumber: number; name: BilingualText };
  isGapDay: boolean;
  oracle: {
    guide: BilingualText;
    analog: BilingualText;
    antipode: BilingualText;
    occult: BilingualText;
  };
  thirteenMoonDate: BilingualText;
  summary: BilingualText;
}

// 12-Month Forecast (逐月流月詳批)
export interface MonthlyForecastItem {
  monthIndex: number; // 1..12 (Gregorian Jan..Dec of targetYear)
  monthLabel: BilingualText;
  solarTermWindow: BilingualText;
  ganZhi: string; // e.g., 庚寅
  tenGod: BilingualText;
  personalMonthNum: number; // 1..9
  score: number; // 45..98
  tier: 'peak' | 'favorable' | 'steady' | 'caution';
  focusDomain: BilingualText;
  highlights: BilingualText;
  actionTip: BilingualText;
}

// Lucky Lifestyle & Remedies Blueprint (專屬開運與行動藍圖)
export interface LuckyBlueprint {
  powerColors: { name: BilingualText; hex: string }[];
  luckyNumbers: number[];
  primeDirections: BilingualText[];
  mentorArchetypes: BilingualText; // 貴人生肖與星座
  topIndustries: BilingualText[];
  dailyRitual: BilingualText;
}

// Optional 2-Person Synastry / Compatibility (雙人合盤分析)
export interface SynastryResult {
  available: boolean;
  relationshipType: 'romance' | 'business' | 'family';
  partnerLabel: string;
  partnerBirthDate: string;
  overallScore: number; // 0-100
  baziHarmony: BilingualText;
  astrologySynergy: BilingualText;
  mayanConnection: BilingualText;
  numerologyMatch: BilingualText;
  strengths: BilingualText[];
  watchouts: BilingualText[];
  verdict: BilingualText;
}

// Cross-System Synthesis
export interface DomainSynthesis {
  id: 'identity' | 'career' | 'wealth' | 'love' | 'health' | 'timing';
  title: BilingualText;
  resonanceScore: number;
  momentumScore: number;
  convergingSignals: { system: BilingualText; signal: BilingualText }[];
  tensions: BilingualText[];
  deepAnalysis: BilingualText; // Rich multi-paragraph grandmaster analysis
  strengths: BilingualText[];
  blindSpots: BilingualText[];
  concreteSteps: BilingualText[];
  masterGuidance: BilingualText;
}

export interface CalibrationFeedback {
  provided: boolean;
  alignmentScore: number;
  rectificationNotes: BilingualText[];
}

export interface TriPillarRollupRow {
  domainId: 'identity' | 'career' | 'wealth' | 'love' | 'health' | 'timing';
  domainLabel: BilingualText;
  consensusCount: number; // e.g., 21 out of 24 schools agreeing
  easternSummary: BilingualText; // 10 Eastern schools distilled
  westernSummary: BilingualText; // 8 Western schools distilled
  holisticSummary: BilingualText; // 6 Holistic schools distilled
  unifiedVerdict: BilingualText; // 1 crisp plain-language takeaway
}

export interface QuarterlyStrategy {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  label: BilingualText;
  avgScore: number;
  stance: BilingualText; // e.g. 進攻突破 / 佈局蓄能 / 收割變現 / 穩守復盤
  summary: BilingualText;
}

export interface SchoolIndexItem {
  id: string;
  number: number;
  pillar: 'eastern' | 'western' | 'holistic';
  name: BilingualText;
  keyTag: BilingualText;
  oneLiner: BilingualText;
}

export interface DirectQuestionVerdict {
  hasCustomQuestion: boolean;
  questionLabel: BilingualText;
  stance: 'strong_go' | 'strategic_go' | 'cautious_wait' | 'pivot_needed';
  stanceLabel: BilingualText;
  confidencePct: number;
  directAnswer: BilingualText;
  bestWindow: BilingualText;
  citations: string[]; // e.g. ['E1', 'E2', 'E11', 'E19']
}

export interface HeCanDivergenceItem {
  topic: BilingualText;
  sideA: { school: BilingualText; citeId: string; stance: BilingualText };
  sideB: { school: BilingualText; citeId: string; stance: BilingualText };
  resolutionAdvice: BilingualText;
}

export interface FourQuadrantStrategy {
  opportunities: { text: BilingualText; citations: string[] }[];
  risks: { text: BilingualText; citations: string[] }[];
  timingWindows: { text: BilingualText; citations: string[] }[];
  actionDirectives: { text: BilingualText; citations: string[] }[];
}

export interface MasterDigest {
  directAnswer: DirectQuestionVerdict;
  oneSentenceVerdict: BilingualText;
  threeDos: BilingualText[];
  threeDonts: BilingualText[];
  fourQuadrants: FourQuadrantStrategy;
  convergences: { text: BilingualText; citations: string[] }[];
  divergences: HeCanDivergenceItem[];
  triPillarRollup: TriPillarRollupRow[];
  quarterlyRoadmap: QuarterlyStrategy[];
  schoolIndex: SchoolIndexItem[]; // All 28 schools distilled into 1-line index cards
}

export interface SynthesisResult {
  overallResonanceScore: number;
  archetypeTitle: BilingualText;
  executiveSummary: BilingualText;
  mbtiCrossCheck?: BilingualText;
  domains: DomainSynthesis[];
  monthlyForecast: MonthlyForecastItem[];
  luckyBlueprint: LuckyBlueprint;
  synastry?: SynastryResult;
  topConvergences: BilingualText[];
  actionPlan: { timeframe: BilingualText; action: BilingualText }[];
  calibration: CalibrationFeedback;
  currentStateDiagnosis?: CurrentStateDiagnosis;
  masterDigest: MasterDigest;
  sensitivityWarnings: SensitivityWarning[];
}

// --- NEW EASTERN LINEAGES (Schools 6–10) ---
export interface DaLiuRenResult {
  monthGeneral: BilingualText;
  hourBranch: string;
  keTi: BilingualText;
  fourLessons: { label: BilingualText; upper: string; lower: string; deity: BilingualText }[];
  threeTransmissions: {
    stage: BilingualText;
    branch: string;
    deity: BilingualText;
    sixRelation: BilingualText;
    meaning: BilingualText;
  }[];
  summary: BilingualText;
}

export interface TiebanResult {
  taiXuanTotal: number;
  quarterHourKe: number;
  preHeavenHexagram: BilingualText;
  postHeavenHexagram: BilingualText;
  clauses: { code: number; category: BilingualText; verse: BilingualText; explanation: BilingualText }[];
  summary: BilingualText;
}

export interface BoneWeightResult {
  totalLiang: number;
  weightDisplayZh: string;
  breakdown: { year: number; month: number; day: number; hour: number };
  tier: BilingualText;
  poem: BilingualText;
  interpretation: BilingualText;
  summary: BilingualText;
}

export interface FengShuiResult {
  mingGuaNumber: number;
  mingGuaName: BilingualText;
  group: 'East' | 'West';
  auspiciousDirections: { star: BilingualText; direction: BilingualText; use: BilingualText }[];
  inauspiciousDirections: { star: BilingualText; direction: BilingualText; remedy: BilingualText }[];
  targetYear: number;
  centerFlyingStar: number;
  flyingStarsGrid: {
    palaceNum: number;
    direction: BilingualText;
    starNum: number;
    starName: BilingualText;
    quality: 'auspicious' | 'neutral' | 'caution';
    advice: BilingualText;
  }[];
  summary: BilingualText;
}

export interface PalmistryFaceResult {
  userProvided: boolean;
  archetype: BilingualText;
  palmInsights: BilingualText[];
  faceInsights: BilingualText[];
  crossValidation: BilingualText;
  summary: BilingualText;
}

// --- NEW WESTERN OCCULT LINEAGES (Schools 12, 14, 16, 18) ---
export interface VedicDashaPeriod {
  lord: BilingualText;
  startYear: number;
  endYear: number;
  years: number;
  isCurrent: boolean;
  theme: BilingualText;
}

export interface VedicResult {
  ayanamsaDeg: number;
  siderealSun: { sign: BilingualText; degree: number };
  siderealMoon: { sign: BilingualText; degree: number };
  siderealAscendant: { sign: BilingualText; degree: number };
  nakshatra: {
    number: number;
    name: BilingualText;
    pada: number;
    ruler: BilingualText;
    symbol: BilingualText;
    traits: BilingualText;
  };
  dashas: VedicDashaPeriod[];
  currentDashaSummary: BilingualText;
  summary: BilingualText;
}

export interface LenormandResult {
  cards: {
    id: number;
    name: BilingualText;
    symbol: string;
    keywords: BilingualText;
    tone: 'positive' | 'neutral' | 'challenge';
  }[];
  pairSynthesis: BilingualText[];
  summary: BilingualText;
}

export interface KabbalahResult {
  dominantSephirah: {
    number: number;
    name: BilingualText;
    hebrew: string;
    pillar: 'Mercy' | 'Severity' | 'Equilibrium';
    planet: BilingualText;
    theme: BilingualText;
  };
  pillarScores: Record<'Mercy' | 'Severity' | 'Equilibrium', number>;
  soulPath: BilingualText;
  sephirothActivation: Record<number, number>;
  summary: BilingualText;
}

export interface AstroDiceResult {
  planet: { name: BilingualText; symbol: string; meaning: BilingualText };
  sign: { name: BilingualText; symbol: string; style: BilingualText };
  house: { number: number; area: BilingualText };
  combinedOracle: BilingualText;
}

// --- NEW HOLISTIC LINEAGES (Schools 22–24) ---
export interface ChakraItem {
  id: string;
  name: BilingualText;
  sanskrit: string;
  colorHex: string;
  score: number;
  status: BilingualText;
  remedy: BilingualText;
}

export interface ChakraResult {
  chakras: ChakraItem[];
  dominantChakra: BilingualText;
  needsCareChakra: BilingualText;
  summary: BilingualText;
}

export interface EnneagramAkashicResult {
  enneagramType: number;
  wing: string;
  typeName: BilingualText;
  coreDesire: BilingualText;
  coreFear: BilingualText;
  growthArrow: BilingualText;
  stressArrow: BilingualText;
  akashicArchetype: BilingualText;
  soulContract: BilingualText;
  pastLifeGift: BilingualText;
  summary: BilingualText;
}

export interface AngelOracleResult {
  primaryNumber: string;
  secondaryNumber: string;
  frequencyTitle: BilingualText;
  message: BilingualText;
  affirmation: BilingualText;
  summary: BilingualText;
}

// --- NEW EXTENDED CLASSICAL & PREDICTIVE ENGINES (Horosa-Inspired Audit & Timing Upgrade) ---
export interface WesternPredictiveResult {
  targetYear: number;
  solarReturn: {
    exactTimestampUtc: string;
    exactLocalDisplay: string;
    longitudeErrorDeg: number;
    ascendantSign: BilingualText;
    midheavenSign: BilingualText;
    sunHouse: number;
    moonSign: BilingualText;
    annualTheme: BilingualText;
  };
  profection: {
    ageInTargetYear: number;
    profectedHouse: number;
    profectedSign: BilingualText;
    timeLord: BilingualText;
    timeLordNatalHouse: number;
    houseTheme: BilingualText;
    verdict: BilingualText;
  };
  firdaria: {
    sect: 'day' | 'night';
    sectLabel: BilingualText;
    majorLord: BilingualText;
    majorRange: string;
    subLord: BilingualText;
    subRange: string;
    meaning: BilingualText;
  };
  solarArcAndTransits: {
    solarArcDeg: number;
    directedSunSign: BilingualText;
    activeTransits: {
      transitPlanet: BilingualText;
      aspect: BilingualText;
      natalPoint: BilingualText;
      orbDeg: number;
      tone: 'harmonious' | 'challenge' | 'intense';
      interpretation: BilingualText;
    }[];
  };
  summary: BilingualText;
}

export interface SanShiExtendedResult {
  taiyi: {
    accumulatedYears: number;
    bureauNumber: number;
    palaceName: BilingualText;
    hostCount: number; // 主算
    guestCount: number; // 客算
    stance: BilingualText;
    macroVerdict: BilingualText;
  };
  jinkou: {
    renYuan: string; // 人元
    guiShen: BilingualText; // 貴神
    jiangShen: string; // 將神
    diFen: string; // 地分
    elementFlow: BilingualText;
    verdict: BilingualText;
  };
  sanShiUnited: {
    harmonyScore: number;
    heavenEarthHumanVerdict: BilingualText;
    strategicDirective: BilingualText;
  };
  summary: BilingualText;
}

export interface HeluoMeihuaResult {
  heluo: {
    heavenNumber: number; // 天數
    earthNumber: number; // 地數
    preHeavenHexagram: BilingualText;
    postHeavenHexagram: BilingualText;
    yuantangLine: number; // 1..6 元堂爻
    lifeTone: BilingualText;
  };
  meihua: {
    upperTrigram: BilingualText;
    lowerTrigram: BilingualText;
    tiElement: BilingualText; // 體卦五行
    yongElement: BilingualText; // 用卦五行
    tiYongRelation: BilingualText;
    changingLine: number;
    mutualHexagram: BilingualText;
    outcomeVerdict: BilingualText;
  };
  summary: BilingualText;
}

export interface AuspiciousDateCandidate {
  dateStr: string; // YYYY-MM-DD
  weekdayLabel: BilingualText;
  lunarDateZh: string;
  dayGanZhi: string;
  zhiXing: string; // 建除十二神
  xiu: string; // 二十八宿
  chongSha: string; // 沖煞
  pengZu: string;
  yi: string[];
  ji: string[];
  bestHours: string[]; // e.g. ['辰時 (07-09)', '巳時 (09-11)']
  lunarPhaseLabel: BilingualText;
  score: number;
  reasons: BilingualText[];
}

export interface AuspiciousDatesResult {
  purpose: DateSelectionPurpose;
  purposeLabel: BilingualText;
  scanWindow: string;
  conditionEcho: BilingualText[]; // Transparent "條件按此理解" echo
  topDates: AuspiciousDateCandidate[];
  avoidDates: {
    dateStr: string;
    dayGanZhi: string;
    reason: BilingualText;
  }[];
  summary: BilingualText;
}

export interface SettingAuditEntry {
  key: string;
  label: BilingualText;
  value: BilingualText;
  source: 'user' | 'place' | 'default';
}

export interface SettingConflictWarning {
  severity: 'info' | 'warning' | 'critical';
  title: BilingualText;
  detail: BilingualText;
  affectedSchools: string[];
}

export interface TechniqueProvenanceCard {
  citeId: string; // E1 .. E28
  schoolId: string; // DOM anchor id
  pillar: 'eastern' | 'western' | 'holistic';
  name: BilingualText;
  convention: BilingualText; // 採用口徑/流派規則
  engineSource: BilingualText; // 實測算源
  status: 'verified' | 'degraded' | 'skipped';
  statusNote: BilingualText;
  evidenceQuote: BilingualText; // 盤面核心鐵證
}

export interface RectificationCandidate {
  offsetLabel: BilingualText;
  testTime: string;
  baziHourPillar: string;
  ziweiMingStars: string;
  ascendantSign: BilingualText;
  archetypeClue: BilingualText;
  isCurrent: boolean;
}

export interface AuditProvenanceReport {
  runFingerprint: string;
  engineVersion: string;
  zeroCloudVerified: boolean;
  dataCompletenessPct: number;
  missingFacts: BilingualText[];
  settingsAudit: SettingAuditEntry[];
  settingConflicts: SettingConflictWarning[];
  techniqueCards: TechniqueProvenanceCard[];
  rectificationCandidates: RectificationCandidate[];
  limitations: BilingualText[];
}

export interface FullPredictionReport {
  generatedAtIso: string;
  inputEcho: {
    birthDate: string;
    birthTime: string;
    cityName: BilingualText;
    coordinates: string;
    gender: Gender;
    focusArea: FocusArea;
    userQuestion?: string;
    targetYear: number;
    careerStage?: CareerStage;
    relationshipStatus?: RelationshipStatus;
    mbti?: string;
  };
  precision: PrecisionMetrics;
  // Eastern (13)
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
  // Western (9)
  astrology: AstrologyResult;
  westernPredictive: WesternPredictiveResult;
  vedic: VedicResult;
  tarot: TarotResult;
  lenormand: LenormandResult;
  numerology: NumerologyResult;
  kabbalah: KabbalahResult;
  runes: RunesResult;
  astroDice: AstroDiceResult;
  // Holistic (6)
  humanDesign: HumanDesignResult;
  geneKeys: GeneKeysResult;
  mayan: MayanResult;
  chakras: ChakraResult;
  enneagramAkashic: EnneagramAkashicResult;
  angelOracle: AngelOracleResult;
  // Provenance & Audit Center
  audit: AuditProvenanceReport;
  // Grand Synthesis
  synthesis: SynthesisResult;
}
