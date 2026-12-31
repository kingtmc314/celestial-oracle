import { describe, expect, it } from 'vitest';
import { DEFAULT_CITY } from '../lib/cities';
import { runMasterPrediction } from '../lib/engines/master';
import { buildLifeTimeline, calibrateTimeline, UserLifeEvent } from '../lib/engines/lifeTimeline';
import { buildFortuneRange, calculateDailyFortune } from '../lib/engines/dailyFortune';
import { buildBioSeries, summarizeBio } from '../lib/engines/bioCycles';
import { buildPartnerReport, calculateCoupleDates, computeSynastryVisual } from '../lib/engines/synastryVisual';
import { simulateDecision } from '../lib/engines/decisionSim';
import { buildFamilyGraph, FamilyMemberInput, SAMPLE_FAMILY_MEMBERS } from '../lib/engines/familyGraph';
import { selectTimelinePosterHighlights } from '../lib/poster';
import { decryptVault, encryptVault, VaultProfile } from '../lib/vault';
import { PredictionInput } from '../lib/types';

const input: PredictionInput = {
  birthDate: '1990-05-03',
  birthTime: '08:00',
  city: DEFAULT_CITY,
  gender: 'female',
  ziHourRule: 'split',
  houseSystem: 'alcabitius',
  focusArea: 'decision',
  userQuestion: '今年適合啟動新事業合作嗎？',
  targetYear: 2026,
};

describe('Advanced tools engines (local, zero-cloud)', () => {
  const report = runMasterPrediction(input);

  it('builds a 91-year life timeline with turning years and honest calibration', () => {
    const tl = buildLifeTimeline(report);
    expect(tl.length).toBe(91);
    expect(tl[0].year).toBe(1990);
    expect(tl[90].age).toBe(90);
    expect(tl.every((t) => t.score >= 38 && t.score <= 98)).toBe(true);
    const turningCount = tl.filter((t) => t.isTurning).length;
    expect(turningCount).toBeGreaterThanOrEqual(8);
    expect(turningCount / tl.length).toBeLessThanOrEqual(0.25); // selective, so calibration has a meaningful chance baseline
    // Saturn returns near age 29–30 for a 1990 birth chart: some event around 2019–2020
    expect(tl.slice(28, 32).some((t) => t.events.length > 0)).toBe(true);
    expect(tl[36].profectionHouse).toBe(1); // age 36 → 36 % 12 + 1

    const turning = tl.filter((t) => t.isTurning).map((t) => t.year);
    const events: UserLifeEvent[] = [
      { id: '1', year: turning[2], label: 'x', category: 'career', tone: 'up' },
      { id: '2', year: turning[4], label: 'y', category: 'love', tone: 'down' },
    ];
    const cal = calibrateTimeline(tl, events);
    expect(cal.total).toBe(2);
    expect(cal.timingHits).toBe(2); // events placed on turning years must match
    expect(calibrateTimeline(tl, []).total).toBe(0);
  });

  it('computes deterministic daily fortune, ranges and heatmap data', () => {
    const ctx = { bazi: report.bazi, astrology: report.astrology, birthMonth: 5, birthDay: 3 };
    const a = calculateDailyFortune(ctx, 2026, 12, 31);
    const b = calculateDailyFortune(ctx, 2026, 12, 31);
    expect(a).toEqual(b);
    expect(a.score).toBeGreaterThanOrEqual(30);
    expect(a.score).toBeLessThanOrEqual(97);
    expect(a.factors.length).toBeGreaterThan(0);
    const year = buildFortuneRange(ctx, new Date(2026, 0, 1), 365);
    expect(year.length).toBe(365);
    expect(year[0].dateStr).toBe('2026-01-01');
    expect(year[364].dateStr).toBe('2026-12-31');
    const scores = new Set(year.map((d) => d.score));
    expect(scores.size).toBeGreaterThan(8); // real variation, not a flat line
  });

  it('builds biorhythm + pressure series with correct classical periods', () => {
    const series = buildBioSeries('1990-05-03', new Date(1990, 4, 3), 60, report.astrology);
    expect(series[0].physical).toBe(0); // day 0 is a critical crossing
    expect(series[23].physical).toBe(0); // 23-day physical period
    expect(series.every((p) => p.composite >= 0 && p.composite <= 100)).toBe(true);
    const sum = summarizeBio(series);
    expect(sum.bestDays.length).toBe(3);
    expect(sum.bestDays[0].composite).toBeGreaterThanOrEqual(sum.lowDays[0].composite);
  });

  it('computes visual synastry between two full charts and couple-safe golden dates', () => {
    const partner = buildPartnerReport(input, {
      label: 'P',
      birthDate: '1988-11-21',
      birthTime: '19:30',
      timeUnknown: false,
      gender: 'male',
      relation: 'romance',
    });
    const syn = computeSynastryVisual(report, partner, 'A', 'P');
    expect(syn.radar.length).toBe(5);
    expect(syn.radar.every((r) => r.score >= 28 && r.score <= 96)).toBe(true);
    expect(syn.overall).toBeGreaterThanOrEqual(28);
    expect(syn.aspects.length).toBeGreaterThan(0);
    for (let i = 1; i < syn.aspects.length; i++) expect(syn.aspects[i].orb).toBeGreaterThanOrEqual(syn.aspects[i - 1].orb);
    // Symmetry sanity: swapping people keeps the same number of aspect hits
    const rev = computeSynastryVisual(partner, report, 'P', 'A');
    expect(rev.aspects.length).toBe(syn.aspects.length);

    const dates = calculateCoupleDates(report, partner, 'romance');
    expect(dates.topDates.length).toBe(5);
    expect(dates.conditionEcho.some((e) => e['zh-TW'].includes('雙人模式'))).toBe(true);
  });

  it('simulates A/B decisions reproducibly', () => {
    const r1 = simulateDecision(input, { label: '跳槽到新公司', focus: 'career' }, { label: '留任並爭取升遷', focus: 'career' });
    const r2 = simulateDecision(input, { label: '跳槽到新公司', focus: 'career' }, { label: '留任並爭取升遷', focus: 'career' });
    expect(r1.a.score).toBe(r2.a.score);
    expect(r1.b.score).toBe(r2.b.score);
    expect(['A', 'B', 'tie']).toContain(r1.winner);
    // Two options with the SAME length but different wording must produce a different cast
    expect(r1.a.castLines.map((l) => l['zh-TW']).join('|')).not.toBe(r1.b.castLines.map((l) => l['zh-TW']).join('|'));
    expect(r1.a.score).toBeGreaterThanOrEqual(20);
    expect(r1.margin).toBe(Math.abs(r1.a.score - r1.b.score));
  });

  it('encrypts and decrypts a profile vault, rejecting wrong passphrases', async () => {
    const profiles: VaultProfile[] = [{ id: 'p1', name: '媽媽', createdAt: '2026-12-31T00:00:00Z', input }];
    const file = await encryptVault(profiles, 'correct horse battery staple');
    expect(file).not.toContain('1990-05-03'); // ciphertext must not leak plaintext
    expect(file).not.toContain('媽媽');
    const back = await decryptVault(file, 'correct horse battery staple');
    expect(back[0].name).toBe('媽媽');
    expect(back[0].input.birthDate).toBe('1990-05-03');
    await expect(decryptVault(file, 'wrong pass')).rejects.toThrow('WRONG_PASSPHRASE');
    await expect(decryptVault('{"hello":1}', 'x')).rejects.toThrow('NOT_A_VAULT');
  });

  it('builds a multi-person family relationship graph with pairwise synergy and element balance', () => {
    const members: FamilyMemberInput[] = SAMPLE_FAMILY_MEMBERS.map((m, i) => ({ ...m, id: `m-${i}` }));
    const graph = buildFamilyGraph(report, '雅婷', members, input);
    expect(graph.nodes.length).toBe(4);
    expect(graph.edges.length).toBe(6); // C(4, 2) = 6 pairwise bonds
    expect(graph.edges.every((e) => e.score >= 28 && e.score <= 96)).toBe(true);
    // Edges sorted descending by compatibility score
    for (let i = 1; i < graph.edges.length; i++) {
      expect(graph.edges[i - 1].score).toBeGreaterThanOrEqual(graph.edges[i].score);
    }
    expect(graph.bestPair?.id).toBe(graph.edges[0].id);
    expect(graph.growthPair?.id).toBe(graph.edges[graph.edges.length - 1].id);
    const shareSum = Object.values(graph.elementShare).reduce((s, v) => s + v, 0);
    expect(shareSum).toBeGreaterThanOrEqual(98);
    expect(shareSum).toBeLessThanOrEqual(102);

    // Single-member edge case (just self)
    const solo = buildFamilyGraph(report, '雅婷', [], input);
    expect(solo.nodes.length).toBe(1);
    expect(solo.edges.length).toBe(0);
    expect(solo.bestPair).toBeNull();
  });

  it('curates timeline poster highlights cleanly for both full-life and 30-year windows', () => {
    const tl = buildLifeTimeline(report);
    const userEvents: UserLifeEvent[] = [
      { id: 'e1', year: 2018, label: '轉職升主管', category: 'career', tone: 'up' },
      { id: 'e2', year: 2022, label: '搬到新城市', category: 'move', tone: 'up' },
    ];
    const full = selectTimelinePosterHighlights(tl, 2026, 'full', userEvents);
    expect(full.windowSlice.length).toBe(91);
    expect(full.focusEntry.year).toBe(2026);
    expect(full.turningHighlights.length).toBe(4);
    expect(full.upcomingWindows.length).toBe(4);
    expect(full.upcomingWindows.every((u) => u.year >= 2026)).toBe(true);
    expect(full.displayedUserEvents.map((e) => e.year)).toEqual([2018, 2022]);
    expect(full.calibration.total).toBe(2);

    const win30 = selectTimelinePosterHighlights(tl, 2026, 'window30', []);
    expect(win30.windowSlice.length).toBe(31);
    expect(win30.windowSlice[0].year).toBe(2016);
    expect(win30.windowSlice[30].year).toBe(2046);
    expect(win30.displayedUserEvents.length).toBe(0);
  });
});
