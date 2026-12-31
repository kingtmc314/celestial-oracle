import { describe, expect, it } from 'vitest';
import { computeAstronomicalContext, getTropicalLongitude, angularDiff } from '../lib/engines/astronomy';
import { calculateBaZi } from '../lib/engines/bazi';
import { calculateZiWei } from '../lib/engines/ziwei';
import { calculateMayan } from '../lib/engines/mayan';
import { calculateNumerology } from '../lib/engines/numerology';
import { calculateNameology } from '../lib/engines/nameology';
import { calculateIChing } from '../lib/engines/iching';
import { TAROT_DECK } from '../lib/engines/tarot';
import { ELDER_FUTHARK } from '../lib/engines/runes';
import { RAVE_MANDALA_GATES, longitudeToGateLine } from '../lib/engines/humandesign';
import { runMasterPrediction } from '../lib/engines/master';
import { FEATURED_CITIES } from '../lib/cities';

const taipei = FEATURED_CITIES.find((c) => c.id === 'taipei')!;
const newYork = FEATURED_CITIES.find((c) => c.id === 'new-york')!;

describe('High-Precision Astronomical & Calendrical Core (< 0.005% tolerance)', () => {
  it('matches 2000 Vernal Equinox solar longitude to < 0.005% of 360°', () => {
    const lon = getTropicalLongitude('Sun', new Date('2000-03-20T07:35:00Z'));
    const errDeg = angularDiff(lon, 0);
    const errPct = (errDeg / 360) * 100;
    expect(errDeg).toBeLessThan(0.01);
    expect(errPct).toBeLessThan(0.005);
  });

  it('computes exact longitude offset and Equation of Time for True Solar Time', () => {
    // Nov 3 is near annual EoT peak (~ +16.3 min); Taipei 121.5654°E -> +6.26 min from 120°E
    const ctxNov = computeAstronomicalContext('2024-11-03', '12:00', taipei);
    expect(ctxNov.precision.longitudeCorrectionMinutes).toBeCloseTo(6.26, 1);
    expect(ctxNov.precision.equationOfTimeMinutes).toBeGreaterThan(15.5);
    expect(ctxNov.precision.equationOfTimeMinutes).toBeLessThan(17.0);

    // Feb 11 is near annual EoT trough (~ -14.3 min)
    const ctxFeb = computeAstronomicalContext('2024-02-11', '12:00', taipei);
    expect(ctxFeb.precision.equationOfTimeMinutes).toBeLessThan(-13.8);
    expect(ctxFeb.precision.equationOfTimeMinutes).toBeGreaterThan(-15.0);
  });

  it('detects historical IANA Daylight Saving Time accurately', () => {
    const summerNY = computeAstronomicalContext('1990-07-15', '12:00', newYork);
    expect(summerNY.precision.dstActive).toBe(true);
    expect(summerNY.precision.timezoneOffsetMinutes).toBe(-240);

    const winterNY = computeAstronomicalContext('1990-01-15', '12:00', newYork);
    expect(winterNY.precision.dstActive).toBe(false);
    expect(winterNY.precision.timezoneOffsetMinutes).toBe(-300);
  });

  it('solves Human Design 88.00000° Solar Arc within < 0.005% tolerance across decades', () => {
    for (const date of ['1975-08-22', '1990-05-15', '2000-01-01', '2024-09-23']) {
      const ctx = computeAstronomicalContext(date, '09:45', taipei);
      expect(ctx.precision.designArcErrorDeg).toBeLessThan(0.001);
      expect(ctx.precision.computationalTolerancePct).toBeLessThan(0.005);
    }
  });

  it('verifies Rave Mandala 64-gate completeness and exact 180° opposite symmetries', () => {
    expect(RAVE_MANDALA_GATES.length).toBe(64);
    expect(new Set(RAVE_MANDALA_GATES).size).toBe(64);
    expect(longitudeToGateLine(302.01).gate).toBe(41);
    expect(longitudeToGateLine(358.3).gate).toBe(25);
    expect(longitudeToGateLine(122.01).gate).toBe(31); // 180° opposite Gate 41
    expect(longitudeToGateLine(178.3).gate).toBe(46); // 180° opposite Gate 25
  });
});

describe('Eastern Metaphysics Precision (BaZi, Zi Wei, I Ching, Nameology)', () => {
  it('flips BaZi Year Pillar precisely across 2024 立春 (Lichun) boundary', () => {
    // 2024 Lichun occurred on Feb 4 at 16:26:53 UTC+8 (120°E)
    const before = computeAstronomicalContext('2024-02-04', '15:00', taipei);
    const after = computeAstronomicalContext('2024-02-04', '18:00', taipei);
    const bzBefore = calculateBaZi(before.trueSolarDate, 'male', 'split', 2026);
    const bzAfter = calculateBaZi(after.trueSolarDate, 'male', 'split', 2026);
    expect(`${bzBefore.pillars.year.stem}${bzBefore.pillars.year.branch}`).toBe('癸卯');
    expect(`${bzAfter.pillars.year.stem}${bzAfter.pillars.year.branch}`).toBe('甲辰');
  });

  it('honors 早子時 / 晚子時 (23:30) day pillar split rule', () => {
    const ctx = computeAstronomicalContext('1990-05-15', '23:30', taipei);
    const split = calculateBaZi(ctx.trueSolarDate, 'male', 'split', 2026);
    const nextDay = calculateBaZi(ctx.trueSolarDate, 'male', 'nextDay', 2026);
    expect(split.pillars.day.stem + split.pillars.day.branch).not.toBe(
      nextDay.pillars.day.stem + nextDay.pillars.day.branch
    );
    const sumEl = Object.values(split.fiveElements).reduce((a, b) => a + b, 0);
    expect(sumEl).toBe(100);
  });

  it('builds a valid 12-palace Zi Wei Dou Shu chart with Four Transformations', () => {
    const ctx = computeAstronomicalContext('1990-05-15', '12:30', taipei);
    const zw = calculateZiWei(ctx.trueSolarDate, 'male', 'split');
    expect(zw.palaces.length).toBe(12);
    expect(zw.palaces.filter((p) => p.isSoulPalace).length).toBe(1);
    expect(zw.palaces.filter((p) => p.isBodyPalace).length).toBe(1);
    expect(zw.fourTransformations.length).toBe(4);
  });

  it('computes authentic Kangxi Five-Grid Nameology & I Ching Hexagram transformations', () => {
    const nm = calculateNameology('陳明志');
    expect(nm.available).toBe(true);
    // 陳=16, 明=8, 志=7 -> Heaven=17, Human=24, Earth=15, Total=31
    expect(nm.fiveGrids?.heaven.strokes).toBe(17);
    expect(nm.fiveGrids?.human.strokes).toBe(24);
    expect(nm.fiveGrids?.earth.strokes).toBe(15);
    expect(nm.fiveGrids?.total.strokes).toBe(31);

    const ic = calculateIChing([9, 7, 7, 7, 7, 7], new Date());
    expect(ic.primary.number).toBe(1); // 乾為天
    expect(ic.changingLines).toEqual([1]);
    expect(ic.relating?.number).toBe(44); // 天風姤
  });
});

describe('Western & Holistic Systems (Mayan, Numerology, Tarot, Runes, Full Master Run)', () => {
  it('verifies Dreamspell Mayan Calendar historical anchors', () => {
    expect(calculateMayan('1987-07-26').kin).toBe(34);
    expect(calculateMayan('2012-12-21').kin).toBe(207);
    expect(calculateMayan('2000-02-29').kin).toBeGreaterThan(0);
  });

  it('verifies Pythagorean Numerology & complete Tarot/Rune decks', () => {
    const num = calculateNumerology('1982-11-09', 'Alex Chen', 2026);
    expect(num.lifePath).toBe(22); // Master number 22 preserved!
    expect(TAROT_DECK.length).toBe(78);
    expect(ELDER_FUTHARK.length).toBe(24);
  });

  it('executes full 12-system master synthesis with boundary sensitivity check', () => {
    const report = runMasterPrediction({
      birthDate: '1992-08-18',
      birthTime: '14:55', // Near 15:00 boundary -> triggers sensitivity check
      city: taipei,
      gender: 'female',
      englishName: 'Grace Lin',
      chineseName: '林雅婷',
      ziHourRule: 'split',
      houseSystem: 'placidus',
      focusArea: 'career',
      userQuestion: 'Should I expand my venture this year?',
      targetYear: 2026,
      calibration: {
        decisionStyle: 'emotional',
        energyRhythm: 'steady',
        majorTurningYear: 2020,
        currentStressLevel: 2,
      },
    });

    expect(report.precision.computationalTolerancePct).toBeLessThan(0.005);
    expect(report.synthesis.domains.length).toBe(6);
    expect(report.synthesis.overallResonanceScore).toBeGreaterThanOrEqual(75);
    expect(report.qimen.palaces.length).toBe(9);
    expect(report.qimen.domainVectors.length).toBe(4);
    expect(report.geneKeys.spheres.length).toBe(7);
    expect(report.astrology.planets.length).toBe(11);
    expect(report.astrology.planetInsights.length).toBe(8);
    expect(report.ziwei.keyPalaceReadings.length).toBe(6);
    expect(report.humanDesign.centerInsights.length).toBe(9);
    expect(report.synthesis.monthlyForecast.length).toBe(12);
    expect(report.synthesis.luckyBlueprint.topIndustries.length).toBeGreaterThan(0);
    expect(report.synthesis.sensitivityWarnings.length).toBeGreaterThan(0);
  });

  it('converts Chinese Lunar birthdays accurately and computes MBTI cross-check + 2-person Synastry', () => {
    // Lunar 1990-01-01 (Chinese New Year 1990) = Gregorian 1990-01-27
    const report = runMasterPrediction({
      calendarType: 'lunar',
      lunarIsLeapMonth: false,
      birthDate: '1990-01-01',
      birthTime: '09:30',
      city: taipei,
      gender: 'male',
      careerStage: 'entrepreneur',
      relationshipStatus: 'dating',
      mbti: 'INTJ',
      partner: {
        enabled: true,
        label: 'Co-Founder',
        relationshipType: 'business',
        birthDate: '1991-06-15',
        gender: 'female',
      },
      ziHourRule: 'split',
      houseSystem: 'placidus',
      focusArea: 'career',
      targetYear: 2026,
    });

    expect(report.precision.convertedFromLunar).toBe(true);
    expect(report.precision.resolvedGregorianDate).toBe('1990-01-27');
    expect(report.synthesis.mbtiCrossCheck?.['zh-TW']).toContain('INTJ');
    expect(report.synthesis.synastry?.available).toBe(true);
    expect(report.synthesis.synastry?.overallScore).toBeGreaterThanOrEqual(58);
  });

  it('executes all 24 metaphysical schools plus 5-dimension Current Reality Alignment Diagnosis', () => {
    const report = runMasterPrediction({
      birthDate: '1992-08-18',
      birthTime: '10:30',
      city: taipei,
      gender: 'female',
      ziHourRule: 'split',
      houseSystem: 'placidus',
      focusArea: 'overall',
      targetYear: 2026,
      palmistryFace: {
        handShape: 'wood',
        headLine: 'forked',
        noseBridge: 'highFull',
      },
      currentReality: {
        personalityMood: 'anxious',
        healthFocus: 'sleepFatigue',
        wealthState: 'seekingBreakthrough',
        careerPulse: 'launchingNew',
        lovePulse: 'harmonious',
        selfNote: 'Preparing Q4 launch while improving sleep',
      },
    });

    // Verify all 12 newly added schools + Zi Wei Flying Star Horoscope
    expect(report.ziwei.horoscope?.yearlyMutagen.length).toBe(4);
    expect(report.daLiuRen.fourLessons.length).toBe(4);
    expect(report.daLiuRen.threeTransmissions.length).toBe(3);
    expect(report.tieban.clauses.length).toBe(3);
    expect(report.boneWeight.totalLiang).toBeGreaterThan(2.0);
    expect(report.fengShui.flyingStarsGrid.length).toBe(9);
    expect(report.fengShui.centerFlyingStar).toBe(1); // 2026 exact Xuan Kong Star 1 White Center!
    expect(report.palmistryFace.userProvided).toBe(true);
    expect(report.vedic.ayanamsaDeg).toBeGreaterThan(23.5);
    expect(report.vedic.dashas.length).toBe(9);
    expect(report.lenormand.cards.length).toBe(5);
    expect(report.kabbalah.dominantSephirah.number).toBeGreaterThanOrEqual(1);
    expect(report.astroDice.house.number).toBeGreaterThanOrEqual(1);
    expect(report.chakras.chakras.length).toBe(7);
    expect(report.enneagramAkashic.enneagramType).toBeGreaterThanOrEqual(1);
    expect(report.angelOracle.primaryNumber.length).toBeGreaterThanOrEqual(3);

    // Verify 5-dimension Current Reality Alignment Diagnostic & Master Digest Rollup
    expect(report.synthesis.currentStateDiagnosis?.provided).toBe(true);
    expect(report.synthesis.currentStateDiagnosis?.dimensions.length).toBe(5);
    expect(report.synthesis.masterDigest.threeDos.length).toBe(3);
    expect(report.synthesis.masterDigest.threeDonts.length).toBe(3);
    expect(report.synthesis.masterDigest.triPillarRollup.length).toBe(6);
    expect(report.synthesis.masterDigest.quarterlyRoadmap.length).toBe(4);
    expect(report.synthesis.masterDigest.schoolIndex.length).toBe(28);
  });

  it('computes Alcabitius houses, exact Solar Return (<0.001°), Profections, Firdaria, San Shi United, Heluo/Meihua & Auspicious Dates', () => {
    const taipei = {
      id: 'TW-Taipei',
      nameEn: 'Taipei',
      nameZh: '台北',
      countryEn: 'Taiwan',
      countryZh: '台灣',
      lat: 25.033,
      lng: 121.5654,
      timezone: 'Asia/Taipei',
    };

    const report = runMasterPrediction({
      birthDate: '1990-05-03',
      birthTime: '08:00',
      city: taipei,
      gender: 'female',
      chineseName: '陳雅婷',
      englishName: 'Ya-Ting Chen',
      ziHourRule: 'split',
      houseSystem: 'alcabitius',
      focusArea: 'decision',
      userQuestion: '今年適不適合啟動新事業合作？',
      targetYear: 2026,
    });

    // 1. Alcabitius 12-house cusps & Solar Return < 0.001° precision
    expect(report.astrology.houseSystem).toBe('alcabitius');
    expect(report.astrology.houseCusps.length).toBe(12);
    expect(report.westernPredictive.solarReturn.longitudeErrorDeg).toBeLessThan(0.001);
    expect(report.westernPredictive.profection.ageInTargetYear).toBe(36);
    expect(report.westernPredictive.profection.profectedHouse).toBe(1); // 36 % 12 + 1 = 1st house!
    expect(report.westernPredictive.firdaria.majorLord.en.length).toBeGreaterThan(2);

    // 2. San Shi United & Heluo/Meihua
    expect(report.sanShiExtended.taiyi.bureauNumber).toBeGreaterThanOrEqual(1);
    expect(report.sanShiExtended.taiyi.bureauNumber).toBeLessThanOrEqual(72);
    expect(report.sanShiExtended.sanShiUnited.harmonyScore).toBeGreaterThanOrEqual(68);
    expect(report.heluoMeihua.heluo.yuantangLine).toBeGreaterThanOrEqual(1);
    expect(report.heluoMeihua.heluo.yuantangLine).toBeLessThanOrEqual(6);
    expect(report.heluoMeihua.meihua.changingLine).toBeGreaterThanOrEqual(1);

    // 3. Personalized Auspicious Date Selector
    expect(report.auspiciousDates.purpose).toBe('contract'); // derived from focusArea='decision'
    expect(report.auspiciousDates.topDates.length).toBe(5);
    expect(report.auspiciousDates.conditionEcho.length).toBeGreaterThanOrEqual(3);
    expect(report.auspiciousDates.topDates[0].score).toBeGreaterThanOrEqual(
      report.auspiciousDates.topDates[4].score
    );

    // 4. Provenance Audit, Rectification Matrix & Direct Answer + Non-Averaged Divergences
    expect(report.audit.zeroCloudVerified).toBe(true);
    expect(report.audit.techniqueCards.length).toBe(28);
    expect(report.audit.techniqueCards[0].citeId).toBe('E1');
    expect(report.audit.techniqueCards[27].citeId).toBe('E28');
    expect(report.audit.rectificationCandidates.length).toBe(5);
    expect(report.synthesis.masterDigest.directAnswer.hasCustomQuestion).toBe(true);
    expect(report.synthesis.masterDigest.directAnswer.citations.length).toBeGreaterThanOrEqual(4);
    expect(report.synthesis.masterDigest.fourQuadrants.opportunities.length).toBe(2);
    expect(report.synthesis.masterDigest.divergences.length).toBeGreaterThanOrEqual(1);
  });

  it('flags setting conflicts honestly when birth time is unknown or in late Zi hour', () => {
    const hk = {
      id: 'HK-HongKong',
      nameEn: 'Hong Kong',
      nameZh: '香港',
      countryEn: 'Hong Kong',
      countryZh: '香港',
      lat: 22.3193,
      lng: 114.1694,
      timezone: 'Asia/Hong_Kong',
    };

    const unknownReport = runMasterPrediction({
      birthDate: '1993-11-18',
      birthTime: '12:00',
      birthTimeUnknown: true,
      city: hk,
      gender: 'male',
      ziHourRule: 'split',
      houseSystem: 'placidus',
      focusArea: 'overall',
      targetYear: 2026,
    });

    expect(unknownReport.audit.dataCompletenessPct).toBeLessThan(80);
    expect(unknownReport.audit.settingConflicts.some((c) => c.severity === 'critical')).toBe(true);
    expect(unknownReport.audit.techniqueCards.find((c) => c.citeId === 'E5')?.status).toBe('skipped');
    expect(unknownReport.audit.techniqueCards.find((c) => c.citeId === 'E2')?.status).toBe('degraded');

    const lateZiReport = runMasterPrediction({
      birthDate: '1993-11-18',
      birthTime: '23:30',
      city: hk,
      gender: 'male',
      ziHourRule: 'split',
      houseSystem: 'placidus',
      focusArea: 'overall',
      targetYear: 2026,
    });
    expect(
      lateZiReport.audit.settingConflicts.some((c) => c.title['zh-TW'].includes('晚子時'))
    ).toBe(true);
  });
});
