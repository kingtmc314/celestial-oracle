import { astro } from 'iztro';
import { BilingualText, Gender, ZiHourRule, ZiWeiPalace, ZiWeiResult } from '../types';
import { buildZiWeiDeepPalaces } from './deepReadings';

/**
 * Converts True Solar Hour (0..23) into iztro timeIndex (0..12):
 * 0 = 早子時 (00:00-00:59), 1 = 丑 (01-02), ..., 11 = 亥 (21-22), 12 = 晚子時 (23:00-23:59)
 */
function hourToIztroTimeIndex(hour: number, ziHourRule: ZiHourRule): { dateOffsetDays: number; timeIndex: number } {
  if (hour === 23) {
    if (ziHourRule === 'nextDay') {
      return { dateOffsetDays: 1, timeIndex: 0 };
    }
    return { dateOffsetDays: 0, timeIndex: 12 };
  }
  if (hour === 0) return { dateOffsetDays: 0, timeIndex: 0 };
  return { dateOffsetDays: 0, timeIndex: Math.floor((hour + 1) / 2) };
}

const MUTAGEN_MAP: Record<string, { type: 'Lu' | 'Quan' | 'Ke' | 'Ji'; label: BilingualText; deep: BilingualText }> = {
  祿: {
    type: 'Lu',
    label: { 'zh-TW': '化祿（資源財源與順遂）', en: 'Hua Lu (Abundance & Flow)' },
    deep: { 'zh-TW': '化祿代表「情緣、財富、機會與不費力的好運」，落入此宮意味著此領域是你天然的聚寶盆與貴人泉源。', en: 'Hua Lu channels effortless flow, popularity, and financial upside into this palace.' },
  },
  權: {
    type: 'Quan',
    label: { 'zh-TW': '化權（掌權開創與執行）', en: 'Hua Quan (Authority & Drive)' },
    deep: { 'zh-TW': '化權代表「主導權、野心、專業威信與突破力」，你在這個領域極具掌控欲與成大事的實戰實力。', en: 'Hua Quan imparts executive authority, bold drive, and strong command over this area.' },
  },
  科: {
    type: 'Ke',
    label: { 'zh-TW': '化科（名聲貴人與智慧）', en: 'Hua Ke (Reputation & Wisdom)' },
    deep: { 'zh-TW': '化科代表「好口碑、專業認證、優雅風度與逢凶化吉的貴人」，能以知識與信譽贏得長期信任。', en: 'Hua Ke bestows reputation, scholarly distinction, and protective grace in crises.' },
  },
  忌: {
    type: 'Ji',
    label: { 'zh-TW': '化忌（執著課題與轉折點）', en: 'Hua Ji (Karmic Focus & Discipline)' },
    deep: { 'zh-TW': '化忌並非單純凶象，而是「深層執念與必修學分」——前期易有波折與操心，但只要深耕轉化，反而能收斂出最深厚的專業底蘊。', en: 'Hua Ji marks deep karmic devotion—early tests forge unmatched depth once mastered.' },
  },
};

export function calculateZiWei(
  trueSolarDate: Date,
  gender: Gender,
  ziHourRule: ZiHourRule,
  targetYear?: number
): ZiWeiResult {
  const hour = trueSolarDate.getUTCHours();
  const { dateOffsetDays, timeIndex } = hourToIztroTimeIndex(hour, ziHourRule);

  const adjDate = new Date(trueSolarDate.getTime() + dateOffsetDays * 86400000);
  const dateStr = `${adjDate.getUTCFullYear()}-${adjDate.getUTCMonth() + 1}-${adjDate.getUTCDate()}`;
  const genderZh = gender === 'male' ? '男' : '女';

  // Run iztro in both zh-TW and en-US to guarantee authoritative localized terminology
  const zhChart = astro.bySolar(dateStr, timeIndex, genderZh, true, 'zh-TW');
  const enChart = astro.bySolar(dateStr, timeIndex, gender, true, 'en-US');

  const fourTransformations: ZiWeiResult['fourTransformations'] = [];

  const palaces: ZiWeiPalace[] = zhChart.palaces.map((pZh, idx) => {
    const pEn = enChart.palaces[idx];
    const majorStars = pZh.majorStars.map((sZh, sIdx) => {
      const sEn = pEn?.majorStars[sIdx];
      const mutagenZh = sZh.mutagen || '';
      if (mutagenZh && MUTAGEN_MAP[mutagenZh]) {
        fourTransformations.push({
          type: MUTAGEN_MAP[mutagenZh].type,
          label: MUTAGEN_MAP[mutagenZh].label,
          star: { 'zh-TW': sZh.name, en: sEn?.name || sZh.name },
          palace: {
            'zh-TW': pZh.name.endsWith('宮') ? pZh.name : `${pZh.name}宮`,
            en: `${pEn?.name || pZh.name} Palace`,
          },
          deepMeaning: MUTAGEN_MAP[mutagenZh].deep,
        });
      }
      return {
        nameZh: sZh.name,
        nameEn: sEn?.name || sZh.name,
        brightness: sZh.brightness || undefined,
        mutagen: mutagenZh || undefined,
      };
    });

    const minorStars = pZh.minorStars.map((sZh, sIdx) => {
      const sEn = pEn?.minorStars[sIdx];
      const mutagenZh = sZh.mutagen || '';
      if (mutagenZh && MUTAGEN_MAP[mutagenZh]) {
        fourTransformations.push({
          type: MUTAGEN_MAP[mutagenZh].type,
          label: MUTAGEN_MAP[mutagenZh].label,
          star: { 'zh-TW': sZh.name, en: sEn?.name || sZh.name },
          palace: {
            'zh-TW': pZh.name.endsWith('宮') ? pZh.name : `${pZh.name}宮`,
            en: `${pEn?.name || pZh.name} Palace`,
          },
          deepMeaning: MUTAGEN_MAP[mutagenZh].deep,
        });
      }
      return {
        nameZh: sZh.name,
        nameEn: sEn?.name || sZh.name,
      };
    });

    return {
      index: pZh.index,
      nameZh: pZh.name,
      nameEn: pEn?.name || pZh.name,
      heavenlyStem: pZh.heavenlyStem,
      earthlyBranch: pZh.earthlyBranch,
      isBodyPalace: pZh.isBodyPalace,
      isSoulPalace: pZh.name === '命宮',
      majorStars,
      minorStars,
      decadalRange: pZh.decadal.range as [number, number],
    };
  });

  const soulPalace = palaces.find((p) => p.isSoulPalace) || palaces[0];
  const bodyPalace = palaces.find((p) => p.isBodyPalace) || palaces[0];
  const soulStarsZh =
    soulPalace.majorStars.length > 0
      ? soulPalace.majorStars.map((s) => `${s.nameZh}${s.brightness ? `(${s.brightness})` : ''}`).join('、')
      : '空宮（借對宮遷移宮主星為用）';
  const soulStarsEn =
    soulPalace.majorStars.length > 0
      ? soulPalace.majorStars.map((s) => s.nameEn).join(' + ')
      : 'Empty Palace (borrows opposite Travel Palace stars)';

  const lu = fourTransformations.find((f) => f.type === 'Lu');
  const ji = fourTransformations.find((f) => f.type === 'Ji');

      const bodyPalaceZh = bodyPalace.nameZh.endsWith('宮') ? bodyPalace.nameZh : `${bodyPalace.nameZh}宮`;
      const keyPalaceReadings = buildZiWeiDeepPalaces(palaces);

      // Decadal (大限) & Yearly (流年飛星四化) Horoscope via iztro
      const yearNum = targetYear || new Date().getFullYear();
      let horoscope: ZiWeiResult['horoscope'];
      try {
        const hZh = zhChart.horoscope(`${yearNum}-06-15`);
        const labels = ['化祿', '化權', '化科', '化忌'];
        const decMut = (hZh.decadal.mutagen || []).map((star: string, idx: number) => ({
          type: labels[idx] || '四化',
          star,
        }));
        const yrMut = (hZh.yearly.mutagen || []).map((star: string, idx: number) => ({
          type: labels[idx] || '四化',
          star,
        }));
        horoscope = {
          targetYear: yearNum,
          nominalAge: hZh.age.nominalAge,
          decadalGanZhi: `${hZh.decadal.heavenlyStem}${hZh.decadal.earthlyBranch}`,
          decadalMutagen: decMut,
          yearlyGanZhi: `${hZh.yearly.heavenlyStem}${hZh.yearly.earthlyBranch}`,
          yearlyMutagen: yrMut,
          flyingStarSummary: {
            'zh-TW': `${yearNum} 年（虛歲 ${hZh.age.nominalAge} 歲）：大限行「${hZh.decadal.heavenlyStem}${hZh.decadal.earthlyBranch}」大限四化為 ${decMut.map((m) => `${m.star}${m.type}`).join('、')}；流年行「${hZh.yearly.heavenlyStem}${hZh.yearly.earthlyBranch}」流年飛星四化引動「${yrMut[0]?.star}化祿（年度財源順點）」與「${yrMut[3]?.star}化忌（年度收斂留意處）」。`,
            en: `${yearNum} (Age ${hZh.age.nominalAge}): Decadal ${hZh.decadal.heavenlyStem}${hZh.decadal.earthlyBranch} activates ${decMut.map((m) => `${m.star} (${m.type})`).join(', ')}; Annual ${hZh.yearly.heavenlyStem}${hZh.yearly.earthlyBranch} Flying Stars activate ${yrMut[0]?.star} (Lu · Flow) and ${yrMut[3]?.star} (Ji · Caution).`,
          },
        };
      } catch {
        horoscope = undefined;
      }

      return {
        fiveElementsClass: { 'zh-TW': zhChart.fiveElementsClass, en: enChart.fiveElementsClass },
        soulStar: { 'zh-TW': zhChart.soul, en: enChart.soul },
        bodyStar: { 'zh-TW': zhChart.body, en: enChart.body },
        soulPalaceBranch: soulPalace.earthlyBranch,
        bodyPalaceName: { 'zh-TW': `身宮落${bodyPalaceZh}`, en: `Body Palace in ${bodyPalace.nameEn}` },
        palaces,
        fourTransformations,
        horoscope,
        keyPalaceReadings,
        summary: {
          'zh-TW': `紫微斗數命盤為「${zhChart.fiveElementsClass}」，命宮坐「${soulPalace.heavenlyStem}${soulPalace.earthlyBranch}」主星「${soulStarsZh}」，${bodyPalaceZh}為後天身宮。${lu ? `生年化祿落${lu.palace['zh-TW']}（${lu.star['zh-TW']}），為天然資源財庫；` : ''}${ji ? `化忌落${ji.palace['zh-TW']}（${ji.star['zh-TW']}），代表一生最執著且須深耕轉化的核心課題。` : ''}`,
          en: `Zi Wei Dou Shu chart is ${enChart.fiveElementsClass}. Soul Palace sits at ${soulPalace.heavenlyStem}${soulPalace.earthlyBranch} governed by ${soulStarsEn}, with Body Palace in ${bodyPalace.nameEn}. ${lu ? `Natal Hua Lu (${lu.star.en}) blesses your ${lu.palace.en}; ` : ''}${ji ? `Hua Ji (${ji.star.en}) in ${ji.palace.en} marks your deepest karmic mastery point.` : ''}`,
        },
      };
}
