import * as Astronomy from 'astronomy-engine';
import { AstrologyResult } from '../types';
import { angularDiff, getTropicalLongitude } from './astronomy';

export interface BioPoint {
  dateStr: string;
  physical: number; // -100..100
  emotional: number;
  intellectual: number;
  moon: number; // 0..100 illumination
  pressure: number; // 0..100 slow-planet hard-aspect pressure on natal Sun/Moon/ASC
  composite: number; // 0..100
}

export interface BioSummary {
  bestDays: BioPoint[];
  lowDays: BioPoint[];
  criticalDays: { dateStr: string; cycles: string[] }[];
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

const PRESSURE_PLANETS = [
  { id: 'Saturn', w: 1.0 },
  { id: 'Pluto', w: 1.2 },
  { id: 'Uranus', w: 0.8 },
  { id: 'Neptune', w: 0.6 },
];

/**
 * Classical 23/28/33-day biorhythms (physical / emotional / intellectual), Moon illumination,
 * and a transit-pressure curve (slow planets hard-aspecting natal Sun/Moon/Ascendant).
 * Biorhythm is a traditional heuristic, not a clinical model — it is labelled as such in the UI.
 */
export function buildBioSeries(
  birthDate: string,
  start: Date,
  days: number,
  astrology: AstrologyResult
): BioPoint[] {
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const birthUtc = Date.UTC(by, bm - 1, bd);
  const natal = [
    astrology.planets.find((p) => p.id === 'Sun')?.longitude,
    astrology.planets.find((p) => p.id === 'Moon')?.longitude,
    astrology.ascendant.longitude,
  ].filter((v): v is number => typeof v === 'number');

  const out: BioPoint[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const y = d.getFullYear();
    const m = d.getMonth();
    const dd = d.getDate();
    const t = Math.round((Date.UTC(y, m, dd) - birthUtc) / 86400000);
    const phys = Math.sin((2 * Math.PI * t) / 23) * 100;
    const emo = Math.sin((2 * Math.PI * t) / 28) * 100;
    const intel = Math.sin((2 * Math.PI * t) / 33) * 100;

    const noon = new Date(Date.UTC(y, m, dd, 4, 0, 0));
    const moon = Astronomy.Illumination(Astronomy.Body.Moon, noon).phase_fraction * 100;

    let pressure = 0;
    for (const pl of PRESSURE_PLANETS) {
      const lon = getTropicalLongitude(pl.id, noon);
      for (const n of natal) {
        const diff = angularDiff(lon, n);
        for (const ang of [0, 90, 180]) {
          const orb = Math.abs(diff - ang);
          if (orb <= 3) pressure += pl.w * (1 - orb / 3) * 28;
        }
      }
    }
    pressure = Math.min(100, pressure);

    const composite = Math.max(0, Math.min(100, 50 + phys * 0.18 + emo * 0.18 + intel * 0.14 - pressure * 0.28));
    out.push({
      dateStr: `${y}-${pad(m + 1)}-${pad(dd)}`,
      physical: Math.round(phys) || 0,
      emotional: Math.round(emo) || 0,
      intellectual: Math.round(intel) || 0,
      moon: Math.round(moon),
      pressure: Math.round(pressure),
      composite: Math.round(composite),
    });
  }
  return out;
}

export function summarizeBio(series: BioPoint[]): BioSummary {
  const sorted = [...series].sort((a, b) => b.composite - a.composite);
  const critical: BioSummary['criticalDays'] = [];
  for (let i = 1; i < series.length; i++) {
    const cycles: string[] = [];
    const a = series[i - 1];
    const b = series[i];
    if (a.physical * b.physical <= 0) cycles.push('physical');
    if (a.emotional * b.emotional <= 0) cycles.push('emotional');
    if (a.intellectual * b.intellectual <= 0) cycles.push('intellectual');
    if (cycles.length >= 2) critical.push({ dateStr: b.dateStr, cycles });
  }
  return { bestDays: sorted.slice(0, 3), lowDays: sorted.slice(-3).reverse(), criticalDays: critical.slice(0, 6) };
}
