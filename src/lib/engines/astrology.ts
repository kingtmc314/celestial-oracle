import { AstroAspect, AstrologyResult, BilingualText, HouseSystem, PlanetPosition } from '../types';
import {
  angularDiff,
  AstronomicalContext,
  computeHouses,
  getTropicalLongitude,
  isPlanetRetrograde,
  normDeg,
} from './astronomy';
import { buildAstrologyDeepInsights } from './deepReadings';

const SIGNS: {
  name: BilingualText;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
}[] = [
  { name: { 'zh-TW': '牡羊座', en: 'Aries' }, symbol: '♈', element: 'Fire', modality: 'Cardinal' },
  { name: { 'zh-TW': '金牛座', en: 'Taurus' }, symbol: '♉', element: 'Earth', modality: 'Fixed' },
  { name: { 'zh-TW': '雙子座', en: 'Gemini' }, symbol: '♊', element: 'Air', modality: 'Mutable' },
  { name: { 'zh-TW': '巨蟹座', en: 'Cancer' }, symbol: '♋', element: 'Water', modality: 'Cardinal' },
  { name: { 'zh-TW': '獅子座', en: 'Leo' }, symbol: '♌', element: 'Fire', modality: 'Fixed' },
  { name: { 'zh-TW': '處女座', en: 'Virgo' }, symbol: '♍', element: 'Earth', modality: 'Mutable' },
  { name: { 'zh-TW': '天秤座', en: 'Libra' }, symbol: '♎', element: 'Air', modality: 'Cardinal' },
  { name: { 'zh-TW': '天蠍座', en: 'Scorpio' }, symbol: '♏', element: 'Water', modality: 'Fixed' },
  { name: { 'zh-TW': '射手座', en: 'Sagittarius' }, symbol: '♐', element: 'Fire', modality: 'Mutable' },
  { name: { 'zh-TW': '摩羯座', en: 'Capricorn' }, symbol: '♑', element: 'Earth', modality: 'Cardinal' },
  { name: { 'zh-TW': '水瓶座', en: 'Aquarius' }, symbol: '♒', element: 'Air', modality: 'Fixed' },
  { name: { 'zh-TW': '雙魚座', en: 'Pisces' }, symbol: '♓', element: 'Water', modality: 'Mutable' },
];

const PLANETS_META: { id: string; name: BilingualText; symbol: string }[] = [
  { id: 'Sun', name: { 'zh-TW': '太陽', en: 'Sun' }, symbol: '☉' },
  { id: 'Moon', name: { 'zh-TW': '月亮', en: 'Moon' }, symbol: '☽' },
  { id: 'Mercury', name: { 'zh-TW': '水星', en: 'Mercury' }, symbol: '☿' },
  { id: 'Venus', name: { 'zh-TW': '金星', en: 'Venus' }, symbol: '♀' },
  { id: 'Mars', name: { 'zh-TW': '火星', en: 'Mars' }, symbol: '♂' },
  { id: 'Jupiter', name: { 'zh-TW': '木星', en: 'Jupiter' }, symbol: '♃' },
  { id: 'Saturn', name: { 'zh-TW': '土星', en: 'Saturn' }, symbol: '♄' },
  { id: 'Uranus', name: { 'zh-TW': '天王星', en: 'Uranus' }, symbol: '♅' },
  { id: 'Neptune', name: { 'zh-TW': '海王星', en: 'Neptune' }, symbol: '♆' },
  { id: 'Pluto', name: { 'zh-TW': '冥王星', en: 'Pluto' }, symbol: '♇' },
  { id: 'NorthNode', name: { 'zh-TW': '北交點', en: 'True Node' }, symbol: '☊' },
];

const ASPECT_DEFS: {
  type: AstroAspect['type'];
  angle: number;
  maxOrb: number;
  harmonious: boolean;
  label: BilingualText;
}[] = [
  { type: 'Conjunction', angle: 0, maxOrb: 8, harmonious: true, label: { 'zh-TW': '合相 0°', en: 'Conjunction 0°' } },
  { type: 'Sextile', angle: 60, maxOrb: 5, harmonious: true, label: { 'zh-TW': '六分相 60°', en: 'Sextile 60°' } },
  { type: 'Square', angle: 90, maxOrb: 7, harmonious: false, label: { 'zh-TW': '四分相 90°', en: 'Square 90°' } },
  { type: 'Trine', angle: 120, maxOrb: 7, harmonious: true, label: { 'zh-TW': '三分相 120°', en: 'Trine 120°' } },
  { type: 'Opposition', angle: 180, maxOrb: 8, harmonious: false, label: { 'zh-TW': '對分相 180°', en: 'Opposition 180°' } },
];

function findHouse(lon: number, cusps: number[]): number {
  const nLon = normDeg(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = normDeg(end - start);
    const offset = normDeg(nLon - start);
    if (offset < span) return i + 1;
  }
  return 1;
}

export function calculateAstrology(
  ctx: AstronomicalContext,
  latitudeDeg: number,
  houseSystem: HouseSystem,
  targetYear: number
): AstrologyResult {
  const { ascendant, midheaven, cusps } = computeHouses(
    ctx.ramcDeg,
    ctx.obliquityDeg,
    latitudeDeg,
    houseSystem
  );

  const ascSign = SIGNS[Math.floor(ascendant / 30) % 12];
  const mcSign = SIGNS[Math.floor(midheaven / 30) % 12];

  const planets: PlanetPosition[] = PLANETS_META.map((pm) => {
    const lon = getTropicalLongitude(pm.id, ctx.utcDate);
    const signIndex = Math.floor(lon / 30) % 12;
    const sign = SIGNS[signIndex];
    return {
      id: pm.id,
      name: pm.name,
      symbol: pm.symbol,
      longitude: Number(lon.toFixed(4)),
      signIndex,
      sign: sign.name,
      signSymbol: sign.symbol,
      degreeInSign: Number((lon % 30).toFixed(2)),
      house: findHouse(lon, cusps),
      retrograde: isPlanetRetrograde(pm.id, ctx.utcDate),
      element: sign.element,
      modality: sign.modality,
    };
  });

  // Compute major natal aspects (Sun through Pluto)
  const aspects: AstroAspect[] = [];
  for (let i = 0; i < 10; i++) {
    for (let j = i + 1; j < 10; j++) {
      const a = planets[i];
      const b = planets[j];
      const diff = angularDiff(a.longitude, b.longitude);
      for (const ad of ASPECT_DEFS) {
        const orb = Math.abs(diff - ad.angle);
        if (orb <= ad.maxOrb) {
          aspects.push({
            planetA: a.id,
            planetB: b.id,
            type: ad.type,
            label: ad.label,
            angle: ad.angle,
            orb: Number(orb.toFixed(2)),
            harmonious: ad.harmonious,
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  // Elements & Modalities distribution (weighted: Sun/Moon/ASC=2, others=1)
  const elementsBalance: Record<'Fire' | 'Earth' | 'Air' | 'Water', number> = {
    Fire: 0,
    Earth: 0,
    Air: 0,
    Water: 0,
  };
  const modalitiesBalance: Record<'Cardinal' | 'Fixed' | 'Mutable', number> = {
    Cardinal: 0,
    Fixed: 0,
    Mutable: 0,
  };
  for (const p of planets.slice(0, 10)) {
    const w = p.id === 'Sun' || p.id === 'Moon' ? 2 : 1;
    elementsBalance[p.element] += w;
    modalitiesBalance[p.modality] += w;
  }
  elementsBalance[ascSign.element] += 2;
  modalitiesBalance[ascSign.modality] += 2;

  // Target-year major outer-planet transits (Jupiter, Saturn, Uranus, Neptune, Pluto vs Natal Sun/Moon/Venus/Mars/MC)
  const transitDate = new Date(Date.UTC(targetYear, 5, 21, 12, 0, 0));
  const outerIds = ['Jupiter', 'Saturn', 'Uranus', 'Pluto'];
  const personalTargets = planets.filter((p) => ['Sun', 'Moon', 'Venus', 'Mars', 'Jupiter'].includes(p.id));
  const currentTransits: AstrologyResult['currentTransits'] = [];

  for (const oid of outerIds) {
    const tLon = getTropicalLongitude(oid, transitDate);
    const tMeta = PLANETS_META.find((m) => m.id === oid)!;
    for (const natal of personalTargets) {
      const diff = angularDiff(tLon, natal.longitude);
      for (const ad of ASPECT_DEFS) {
        const orb = Math.abs(diff - ad.angle);
        if (orb <= 4.5) {
          const themeZh =
            oid === 'Jupiter'
              ? `流年木星${ad.label['zh-TW']}本命${natal.name['zh-TW']}：擴張機遇、貴人資源與格局放大`
              : oid === 'Saturn'
              ? `流年土星${ad.label['zh-TW']}本命${natal.name['zh-TW']}：結構考驗、責任升級與長期築基`
              : oid === 'Uranus'
              ? `流年天王星${ad.label['zh-TW']}本命${natal.name['zh-TW']}：突破創新、意外轉折與自由解放`
              : `流年冥王星${ad.label['zh-TW']}本命${natal.name['zh-TW']}：深層蛻變、權力重構與涅槃升級`;
          const themeEn =
            oid === 'Jupiter'
              ? `Transit Jupiter ${ad.type} natal ${natal.name.en}: expansion, opportunity & tailwind`
              : oid === 'Saturn'
              ? `Transit Saturn ${ad.type} natal ${natal.name.en}: structural mastery, commitment & maturity`
              : oid === 'Uranus'
              ? `Transit Uranus ${ad.type} natal ${natal.name.en}: breakthrough innovation & liberation`
              : `Transit Pluto ${ad.type} natal ${natal.name.en}: deep transformation & empowerment`;

          currentTransits.push({
            transitPlanet: tMeta.name,
            natalPlanet: natal.name,
            aspect: ad.label,
            orb: Number(orb.toFixed(2)),
            theme: { 'zh-TW': themeZh, en: themeEn },
          });
          break;
        }
      }
    }
  }
  currentTransits.sort((a, b) => a.orb - b.orb);

  const sun = planets[0];
  const moon = planets[1];
  const domEl = (Object.entries(elementsBalance).sort((a, b) => b[1] - a[1])[0][0]) as keyof typeof elementsBalance;
  const elZhMap = { Fire: '火象', Earth: '土象', Air: '風象', Water: '水象' };

  const baseResult: AstrologyResult = {
    houseSystem,
    ascendant: {
      longitude: Number(ascendant.toFixed(4)),
      sign: ascSign.name,
      degreeInSign: Number((ascendant % 30).toFixed(2)),
      symbol: ascSign.symbol,
    },
    midheaven: {
      longitude: Number(midheaven.toFixed(4)),
      sign: mcSign.name,
      degreeInSign: Number((midheaven % 30).toFixed(2)),
      symbol: mcSign.symbol,
    },
    houseCusps: cusps.map((c) => Number(c.toFixed(4))),
    planets,
    aspects: aspects.slice(0, 14),
    elementsBalance,
    modalitiesBalance,
    currentTransits: currentTransits.slice(0, 6),
    planetInsights: [],
    aspectNarratives: [],
    summary: {
      'zh-TW': `西洋本命星盤核心：太陽「${sun.sign['zh-TW']}」(${sun.house}宮)、月亮「${moon.sign['zh-TW']}」(${moon.house}宮)、上升「${ascSign.name['zh-TW']}」、天頂「${mcSign.name['zh-TW']}」，星盤以「${elZhMap[domEl]}元素」為主導。${currentTransits[0] ? `${targetYear} 核心行運：${currentTransits[0].theme['zh-TW']}。` : ''}`,
      en: `Western Natal Triad: Sun in ${sun.sign.en} (H${sun.house}), Moon in ${moon.sign.en} (H${moon.house}), Ascendant ${ascSign.name.en}, Midheaven ${mcSign.name.en} (${domEl}-dominant chart). ${currentTransits[0] ? `${targetYear} Lead Transit: ${currentTransits[0].theme.en}.` : ''}`,
    },
  };
  const { planetInsights, aspectNarratives } = buildAstrologyDeepInsights(baseResult);
  baseResult.planetInsights = planetInsights;
  baseResult.aspectNarratives = aspectNarratives;
  return baseResult;
}
