import { FullPredictionReport, PredictionInput } from '../types';
import { computeAstronomicalContext } from './astronomy';
import { calculateBaZi } from './bazi';
import { calculateZiWei } from './ziwei';
import { calculateIChing } from './iching';
import { calculateQiMen } from './qimen';
import { calculateNameology } from './nameology';
import {
  calculateBoneWeight,
  calculateDaLiuRen,
  calculateFengShui,
  calculatePalmistryFace,
  calculateTiebanShenshu,
} from './easternLineages';
import { calculateAstrology } from './astrology';
import { calculateTarot } from './tarot';
import { calculateNumerology } from './numerology';
import { calculateRunes } from './runes';
import {
  calculateAstroDice,
  calculateKabbalah,
  calculateLenormand,
  calculateVedic,
} from './westernLineages';
import { calculateHumanDesign } from './humandesign';
import { calculateGeneKeys } from './genekeys';
import { calculateMayan } from './mayan';
import {
  calculateAngelOracle,
  calculateChakras,
  calculateEnneagramAkashic,
} from './holisticLineages';
import { runSensitivityAudit, synthesizeAllSystems } from './synthesis';

/**
 * Runs all 24 Eastern (10), Western (8), and Holistic (6) metaphysical schools
 * 100% locally in RAM with VSOP87 astronomical precision (< 0.005% computational tolerance).
 */
export function runMasterPrediction(input: PredictionInput): FullPredictionReport {
  const effectiveTime = input.birthTimeUnknown ? '12:00' : input.birthTime || '12:00';
  const targetYear = input.targetYear || new Date().getFullYear();

  // 1. High-Precision Astronomical & True Solar Time Core
  const astroCtx = computeAstronomicalContext(
    input.birthDate,
    effectiveTime,
    input.city,
    input.calendarType || 'solar',
    Boolean(input.lunarIsLeapMonth)
  );
  const resolvedGregorianDate = astroCtx.precision.resolvedGregorianDate;

  const seedKey = `${resolvedGregorianDate}|${effectiveTime}|${input.city.id}|${input.focusArea}|${input.userQuestion || ''}|${targetYear}`;

  // 2. Eastern Metaphysics & Divination — 10 Complete Lineages (中式命理與術數十大門派)
  const bazi = calculateBaZi(astroCtx.trueSolarDate, input.gender, input.ziHourRule, targetYear);
  const ziwei = calculateZiWei(astroCtx.trueSolarDate, input.gender, input.ziHourRule, targetYear);
  const iching = calculateIChing(input.ichingCoins, astroCtx.trueSolarDate, (input.userQuestion || '').length);
  const qimen = calculateQiMen(astroCtx.trueSolarDate);
  const nameology = calculateNameology(input.chineseName);
  const daLiuRen = calculateDaLiuRen(astroCtx.trueSolarDate, astroCtx.precision.solarLongitudeDeg, bazi);
  const tieban = calculateTiebanShenshu(astroCtx.trueSolarDate, bazi, targetYear);
  const boneWeight = calculateBoneWeight(astroCtx.trueSolarDate);
  const fengShui = calculateFengShui(astroCtx.trueSolarDate, input.gender, targetYear);
  const palmistryFace = calculatePalmistryFace(input.palmistryFace, bazi);

  // 3. Western Occult & Astrology — 8 Complete Lineages (西洋占星與神秘學八大門派)
  const astrology = calculateAstrology(astroCtx, input.city.lat, input.houseSystem, targetYear);
  const vedic = calculateVedic(astrology, astroCtx.utcDate, targetYear);
  const tarot = calculateTarot(input.tarotDraw, seedKey);
  const lenormand = calculateLenormand(input.lenormandDraw, seedKey + '|lenormand');
  const numerology = calculateNumerology(resolvedGregorianDate, input.englishName, targetYear);
  const kabbalah = calculateKabbalah(astrology, numerology);
  const runes = calculateRunes(input.runeDraw, seedKey);
  const astroDice = calculateAstroDice(input.astroDice, seedKey + '|dice');

  // 4. Modern Holistic Mind-Body-Spirit — 6 Complete Lineages (新興身心靈六大門派)
  const humanDesign = calculateHumanDesign(astroCtx);
  const geneKeys = calculateGeneKeys(humanDesign);
  const mayan = calculateMayan(resolvedGregorianDate);
  const chakras = calculateChakras(bazi, humanDesign, input.calibration?.currentStressLevel || 3);
  const enneagramAkashic = calculateEnneagramAkashic(numerology, astrology, input.enneagramSelfHint);
  const angelOracle = calculateAngelOracle(numerology, mayan, targetYear);

  // 5. Birth-Time Boundary Sensitivity Audit & 24-School Cross-System Triangulation
  const sensitivityWarnings = runSensitivityAudit(
    { ...input, birthTime: effectiveTime },
    resolvedGregorianDate,
    bazi,
    astrology,
    humanDesign,
    targetYear
  );

  const synthesis = synthesizeAllSystems(
    {
      input: { ...input, birthTime: effectiveTime, targetYear },
      resolvedGregorianDate,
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
      astrology,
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
    },
    sensitivityWarnings
  );

  const latDir = input.city.lat >= 0 ? 'N' : 'S';
  const lngDir = input.city.lng >= 0 ? 'E' : 'W';

  return {
    generatedAtIso: new Date().toISOString(),
    inputEcho: {
      birthDate: astroCtx.precision.convertedFromLunar
        ? `${resolvedGregorianDate} (Lunar ${input.birthDate}${input.lunarIsLeapMonth ? ' 閏' : ''})`
        : resolvedGregorianDate,
      birthTime: input.birthTimeUnknown ? '12:00 (Unknown)' : effectiveTime,
      cityName: { 'zh-TW': `${input.city.nameZh}, ${input.city.countryZh}`, en: `${input.city.nameEn}, ${input.city.countryEn}` },
      coordinates: `${Math.abs(input.city.lat).toFixed(4)}°${latDir}, ${Math.abs(input.city.lng).toFixed(4)}°${lngDir}`,
      gender: input.gender,
      focusArea: input.focusArea,
      userQuestion: input.userQuestion,
      targetYear,
      careerStage: input.careerStage,
      relationshipStatus: input.relationshipStatus,
      mbti: input.mbti,
    },
    precision: astroCtx.precision,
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
    astrology,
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
    synthesis,
  };
}
