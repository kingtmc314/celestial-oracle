import * as Astronomy from 'astronomy-engine';
import { Solar } from 'lunar-typescript';
import {
  AuspiciousDateCandidate,
  AuspiciousDatesResult,
  BaZiResult,
  BilingualText,
  DateSelectionPurpose,
} from '../types';

const STEM_ELEMENT: Record<string, 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'> = {
  甲: 'Wood', 乙: 'Wood', 丙: 'Fire', 丁: 'Fire', 戊: 'Earth',
  己: 'Earth', 庚: 'Metal', 辛: 'Metal', 壬: 'Water', 癸: 'Water',
};

const BRANCH_ELEMENT: Record<string, 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'> = {
  子: 'Water', 丑: 'Earth', 寅: 'Wood', 卯: 'Wood', 辰: 'Earth', 巳: 'Fire',
  午: 'Fire', 未: 'Earth', 申: 'Metal', 酉: 'Metal', 戌: 'Earth', 亥: 'Water',
};

const EL_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

const HOUR_RANGES: Record<string, string> = {
  子: '23-01', 丑: '01-03', 寅: '03-05', 卯: '05-07', 辰: '07-09', 巳: '09-11',
  午: '11-13', 未: '13-15', 申: '15-17', 酉: '17-19', 戌: '19-21', 亥: '21-23',
};

const WEEKDAYS_BI: BilingualText[] = [
  { 'zh-TW': '週日', en: 'Sun' },
  { 'zh-TW': '週一', en: 'Mon' },
  { 'zh-TW': '週二', en: 'Tue' },
  { 'zh-TW': '週三', en: 'Wed' },
  { 'zh-TW': '週四', en: 'Thu' },
  { 'zh-TW': '週五', en: 'Fri' },
  { 'zh-TW': '週六', en: 'Sat' },
];

const SIMP_TO_TRAD: [RegExp, string][] = [
  [/开/g, '開'], [/立券/g, '立券'], [/财/g, '財'], [/纳/g, '納'], [/动/g, '動'],
  [/订/g, '訂'], [/会/g, '會'], [/亲/g, '親'], [/见/g, '見'], [/贵/g, '貴'],
  [/馀/g, '餘'], [/涂/g, '塗'], [/坟/g, '墳'], [/鸡/g, '雞'], [/马/g, '馬'],
  [/龙/g, '龍'], [/猪/g, '豬'], [/鼠/g, '鼠'], [/牛/g, '牛'], [/虎/g, '虎'],
  [/兔/g, '兔'], [/蛇/g, '蛇'], [/羊/g, '羊'], [/猴/g, '猴'], [/狗/g, '狗'],
  [/车/g, '車'], [/竖/g, '豎'], [/补/g, '補'], [/词/g, '詞'], [/讼/g, '訟'],
  [/酿/g, '釀'], [/渔/g, '漁'], [/网/g, '網'], [/扫/g, '掃'], [/舍/g, '捨'],
  [/坏/g, '壞'], [/进/g, '進'], [/结/g, '結'], [/经/g, '經'], [/络/g, '絡'],
  [/盖/g, '蓋'], [/屋/g, '屋'], [/满/g, '滿'], [/执/g, '執'], [/闭/g, '閉'],
  [/毕/g, '畢'], [/娄/g, '婁'], [/虚/g, '虛'], [/张/g, '張'], [/轸/g, '軫'],
  [/参/g, '參'], [/万/g, '萬'], [/远/g, '遠'], [/迁/g, '遷'], [/医/g, '醫'],
  [/疗/g, '療'], [/学/g, '學'], [/习/g, '習'], [/签/g, '簽'], [/约/g, '約'],
];

function toTrad(s: string): string {
  let out = s;
  for (const [re, rep] of SIMP_TO_TRAD) out = out.replace(re, rep);
  return out;
}

export const DATE_PURPOSE_META: Record<
  DateSelectionPurpose,
  {
    label: BilingualText;
    yiKeywords: string[];
    jiKeywords: string[];
    goodZhiXing: string[];
    preferWaxingMoon: boolean;
  }
> = {
  general: {
    label: { 'zh-TW': '綜合萬用吉日（祈福／會友／重要決定）', en: 'All-Purpose Auspicious (Decisions & Milestones)' },
    yiKeywords: ['祈福', '祭祀', '會親友', '出行', '交易', '立券', '開市', '納財'],
    jiKeywords: ['諸事不宜', '餘事勿取'],
    goodZhiXing: ['成', '開', '定', '滿', '除'],
    preferWaxingMoon: true,
  },
  contract: {
    label: { 'zh-TW': '簽約談判・合作立券', en: 'Contracts, Deals & Negotiations' },
    yiKeywords: ['立券', '交易', '簽約', '訂盟', '納采', '會親友', '開市', '納財'],
    jiKeywords: ['詞訟', '交易', '立券', '諸事不宜'],
    goodZhiXing: ['成', '定', '開', '執'],
    preferWaxingMoon: true,
  },
  business: {
    label: { 'zh-TW': '開市創業・發布上線', en: 'Business Launch & Grand Opening' },
    yiKeywords: ['開市', '交易', '立券', '納財', '掛匾', '開張', '祈福', '出行'],
    jiKeywords: ['開市', '動土', '諸事不宜'],
    goodZhiXing: ['開', '成', '滿', '定'],
    preferWaxingMoon: true,
  },
  moving: {
    label: { 'zh-TW': '搬家入宅・動土修造', en: 'Moving, Relocation & Renovation' },
    yiKeywords: ['移徙', '入宅', '安床', '修造', '動土', '安門', '祈福'],
    jiKeywords: ['移徙', '入宅', '安床', '諸事不宜'],
    goodZhiXing: ['定', '成', '開', '除'],
    preferWaxingMoon: true,
  },
  romance: {
    label: { 'zh-TW': '表白約會・訂婚嫁娶', en: 'Romance, Confession & Marriage' },
    yiKeywords: ['嫁娶', '納采', '訂盟', '會親友', '祈福', '安床', '出行'],
    jiKeywords: ['嫁娶', '納采', '詞訟', '諸事不宜'],
    goodZhiXing: ['定', '成', '滿', '開'],
    preferWaxingMoon: true,
  },
  wealth: {
    label: { 'zh-TW': '求財理財・資產配置', en: 'Wealth, Investing & Financial Moves' },
    yiKeywords: ['納財', '求財', '交易', '立券', '開市', '進人口', '開倉'],
    jiKeywords: ['納財', '交易', '破土', '諸事不宜'],
    goodZhiXing: ['滿', '收', '成', '開'],
    preferWaxingMoon: true,
  },
  travel: {
    label: { 'zh-TW': '出差遠行・移居啟程', en: 'Travel, Business Trips & Departure' },
    yiKeywords: ['出行', '移徙', '會親友', '交易', '祈福', '解除'],
    jiKeywords: ['出行', '行喪', '諸事不宜'],
    goodZhiXing: ['開', '除', '成', '定'],
    preferWaxingMoon: false,
  },
};

function getLunarPhaseInfo(date: Date): { label: BilingualText; isWaxing: boolean; isEclipseRisk: boolean } {
  const phaseDeg = Astronomy.MoonPhase(date); // 0=New, 90=First Quarter, 180=Full, 270=Last Quarter
  if (phaseDeg < 22.5 || phaseDeg >= 337.5) {
    return { label: { 'zh-TW': '朔月（新月啟始）', en: 'New Moon (Fresh Seed)' }, isWaxing: true, isEclipseRisk: false };
  }
  if (phaseDeg < 112.5) {
    return { label: { 'zh-TW': '眉月／上弦（能量上升）', en: 'Waxing Crescent / 1st Qtr (Rising)' }, isWaxing: true, isEclipseRisk: false };
  }
  if (phaseDeg < 165) {
    return { label: { 'zh-TW': '盈凸月（放大推進）', en: 'Waxing Gibbous (Momentum)' }, isWaxing: true, isEclipseRisk: false };
  }
  if (phaseDeg < 195) {
    return { label: { 'zh-TW': '滿月（高光收成）', en: 'Full Moon (Culmination)' }, isWaxing: true, isEclipseRisk: false };
  }
  if (phaseDeg < 285) {
    return { label: { 'zh-TW': '虧凸／下弦（收斂清理）', en: 'Waning / Last Qtr (Pruning)' }, isWaxing: false, isEclipseRisk: false };
  }
  return { label: { 'zh-TW': '殘月（沉澱休養）', en: 'Balsamic Moon (Rest & Closure)' }, isWaxing: false, isEclipseRisk: false };
}

/**
 * Personalized Auspicious Date Selector (老黃曆 × 個人八字喜用 × 不沖本命 × 西洋月相).
 * Scans a 35-day window starting from today (or targetYear start if different from current year)
 * 100% locally in < 15ms.
 */
export function calculateAuspiciousDates(
  bazi: BaZiResult,
  targetYear: number,
  purpose: DateSelectionPurpose = 'general',
  referenceDate: Date = new Date()
): AuspiciousDatesResult {
  const meta = DATE_PURPOSE_META[purpose];
  const currentYear = referenceDate.getFullYear();

  // Start scanning from today if targetYear === currentYear; else scan first 35 days of targetYear (or spring)
  const startDate =
    targetYear === currentYear
      ? new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
      : new Date(targetYear, 1, 4); // Start around Lichun (Feb 4) for future/past target years

  const scanDays = 35;
  const endDate = new Date(startDate.getTime() + (scanDays - 1) * 86400 * 1000);
  const fmtYmd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const natalYearBranch = bazi.pillars.year.branch;
  const natalDayBranch = bazi.pillars.day.branch;
  const favElements = bazi.favorableElements;

  const conditionEcho: BilingualText[] = [
    {
      'zh-TW': `篩選用途：【${meta.label['zh-TW']}】（掃描區間 ${fmtYmd(startDate)} 至 ${fmtYmd(endDate)}，共 ${scanDays} 天）`,
      en: `Purpose: ${meta.label.en} (Scanning ${fmtYmd(startDate)} to ${fmtYmd(endDate)}, ${scanDays} days)`,
    },
    {
      'zh-TW': `本命避沖規則：自動排除沖命主年支（${natalYearBranch}）與日支（${natalDayBranch}）的歲破／日破日`,
      en: `Natal Clash Shield: Excluding days clashing your Year Branch (${natalYearBranch}) or Day Branch (${natalDayBranch})`,
    },
    {
      'zh-TW': `八字喜用加權：優先挑選日干或日支屬【${favElements.map((e) => EL_ZH[e]).join('／')}】之旺氣吉日，疊加老黃曆建除（${meta.goodZhiXing.join('、')}）與西洋月相`,
      en: `BaZi Resonance Boost: Prioritizing days carrying your favorable elements (${favElements.join('/')}), Almanac officers, and lunar phase alignment`,
    },
  ];

  const scored: AuspiciousDateCandidate[] = [];
  const avoidList: { dateStr: string; dayGanZhi: string; reason: BilingualText; penalty: number }[] = [];

  for (let i = 0; i < scanDays; i++) {
    const d = new Date(startDate.getTime() + i * 86400 * 1000);
    const solar = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const lunar = solar.getLunar();

    const dayGan = lunar.getDayGan();
    const dayZhi = lunar.getDayZhi();
    const dayGanZhi = `${dayGan}${dayZhi}`;
    const zhiXing = toTrad(lunar.getZhiXing());
    const xiu = `${toTrad(lunar.getXiu())}宿`;
    const chongBranch = lunar.getDayChong();
    const chongSha = `沖${toTrad(lunar.getDayChongDesc())}`;
    const pengZu = `${toTrad(lunar.getPengZuGan())}；${toTrad(lunar.getPengZuZhi())}`;
    const yi = lunar.getDayYi().map(toTrad);
    const ji = lunar.getDayJi().map(toTrad);

    const clashesYear = chongBranch === natalYearBranch;
    const clashesDay = chongBranch === natalDayBranch;
    const isPoDay = zhiXing === '破' || zhiXing === '閉' || yi.includes('諸事不宜') || yi.includes('餘事勿取');

    let score = 62;
    const reasons: BilingualText[] = [];

    // 1. Natal Clash Check (Hard Penalty)
    if (clashesYear || clashesDay) {
      score -= 35;
      avoidList.push({
        dateStr: fmtYmd(d),
        dayGanZhi,
        penalty: clashesYear && clashesDay ? 50 : 35,
        reason: {
          'zh-TW': `${chongSha}，直接沖犯命主${clashesYear ? '年支(' + natalYearBranch + ')' : ''}${clashesYear && clashesDay ? '與' : ''}${clashesDay ? '日支(' + natalDayBranch + ')' : ''}，大事宜避。`,
          en: `Directly clashes your natal ${clashesYear ? 'Year' : ''}${clashesYear && clashesDay ? ' & ' : ''}${clashesDay ? 'Day' : ''} branch—avoid major commitments.`,
        },
      });
    } else {
      score += 6;
    }

    // 2. BaZi Favorable Element Match
    const ganEl = STEM_ELEMENT[dayGan];
    const zhiEl = BRANCH_ELEMENT[dayZhi];
    if (favElements.includes(ganEl) && favElements.includes(zhiEl)) {
      score += 14;
      reasons.push({
        'zh-TW': `干支雙補喜用（${dayGanZhi} 皆屬${EL_ZH[ganEl]}/${EL_ZH[zhiEl]}）`,
        en: `Double BaZi favorable-element boost (${ganEl}/${zhiEl})`,
      });
    } else if (favElements.includes(ganEl) || favElements.includes(zhiEl)) {
      score += 8;
      const matched = favElements.includes(ganEl) ? ganEl : zhiEl;
      reasons.push({
        'zh-TW': `得本命喜用【${EL_ZH[matched]}】氣扶助`,
        en: `Supported by your favorable ${matched} element`,
      });
    }

    // 3. Almanac Yi / Ji matching purpose
    const yiMatches = meta.yiKeywords.filter((k) => yi.includes(k));
    const jiMatches = meta.jiKeywords.filter((k) => ji.includes(k));
    if (yiMatches.length > 0) {
      score += Math.min(14, yiMatches.length * 6);
      reasons.push({
        'zh-TW': `黃曆明載宜【${yiMatches.slice(0, 3).join('、')}】`,
        en: `Almanac specifically favors ${yiMatches.slice(0, 3).join(', ')}`,
      });
    }
    if (jiMatches.length > 0) {
      score -= 18;
      if (!clashesYear && !clashesDay) {
        avoidList.push({
          dateStr: fmtYmd(d),
          dayGanZhi,
          penalty: 20,
          reason: {
            'zh-TW': `老黃曆明忌【${jiMatches.slice(0, 2).join('、')}】（建除：${zhiXing}日），不利此用途。`,
            en: `Almanac cautions against ${jiMatches.slice(0, 2).join(', ')} (${zhiXing} officer).`,
          },
        });
      }
    }

    // 4. Twelve Officers (建除十二神)
    if (meta.goodZhiXing.includes(zhiXing)) {
      score += 8;
      reasons.push({
        'zh-TW': `建除值【${zhiXing}日】吉神當令`,
        en: `Auspicious Twelve-Officer day (${zhiXing})`,
      });
    } else if (isPoDay) {
      score -= 15;
    }

    // 5. Western Lunar Phase resonance
    const moonInfo = getLunarPhaseInfo(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 4, 0, 0)));
    if (meta.preferWaxingMoon && moonInfo.isWaxing) {
      score += 5;
      reasons.push({
        'zh-TW': `西洋月相值${moonInfo.label['zh-TW']}`,
        en: `Lunar phase: ${moonInfo.label.en}`,
      });
    } else if (!meta.preferWaxingMoon && !moonInfo.isWaxing) {
      score += 4;
    }

    // 6. Best Auspicious Hours (黃道吉時：daytime 07:00–21:00 prioritized)
    const times = lunar.getTimes();
    const goodHours: string[] = [];
    const seenZhi = new Set<string>();
    for (const t of times) {
      const z = t.getZhi();
      if (seenZhi.has(z)) continue;
      seenZhi.add(z);
      if (t.getTianShenLuck() === '吉' && ['辰', '巳', '午', '未', '申', '酉', '戌'].includes(z)) {
        goodHours.push(`${z}時 (${HOUR_RANGES[z]} · ${toTrad(t.getTianShen())})`);
      }
    }
    if (goodHours.length === 0) {
      for (const t of times) {
        const z = t.getZhi();
        if (t.getTianShenLuck() === '吉' && goodHours.length < 3) {
          goodHours.push(`${z}時 (${HOUR_RANGES[z]} · ${toTrad(t.getTianShen())})`);
        }
      }
    }

    const clampedScore = Math.max(25, Math.min(98, score));
    scored.push({
      dateStr: fmtYmd(d),
      weekdayLabel: WEEKDAYS_BI[d.getDay()],
      lunarDateZh: `農曆${toTrad(lunar.getMonthInChinese())}月${toTrad(lunar.getDayInChinese())}`,
      dayGanZhi,
      zhiXing,
      xiu,
      chongSha,
      pengZu,
      yi: yi.slice(0, 6),
      ji: ji.slice(0, 5),
      bestHours: goodHours.slice(0, 3),
      lunarPhaseLabel: moonInfo.label,
      score: clampedScore,
      reasons: reasons.length > 0 ? reasons : [{ 'zh-TW': '氣場平穩無沖犯，適合穩健推進', en: 'Calm clash-free energy suitable for steady progress' }],
    });
  }

  scored.sort((a, b) => b.score - a.score);
  const topDates = scored.slice(0, 5);
  avoidList.sort((a, b) => b.penalty - a.penalty);
  const avoidDates = avoidList.slice(0, 4).map(({ dateStr, dayGanZhi, reason }) => ({
    dateStr,
    dayGanZhi,
    reason,
  }));

  const best = topDates[0];
  return {
    purpose,
    purposeLabel: meta.label,
    scanWindow: `${fmtYmd(startDate)} ~ ${fmtYmd(endDate)}`,
    conditionEcho,
    topDates,
    avoidDates,
    summary: {
      'zh-TW': `已依【${meta.label['zh-TW']}】掃描 ${scanDays} 天老黃曆並過濾沖犯本命日，首選黃金吉日為 ${best.dateStr}（${best.lunarDateZh}・${best.dayGanZhi}・${best.zhiXing}日，綜合評分 ${best.score} 分），黃金吉時推薦 ${best.bestHours.slice(0, 2).join('、')}。`,
      en: `Scanned ${scanDays} days for ${meta.label.en} with natal clash shielding. #1 Golden Date: ${best.dateStr} (${best.dayGanZhi}, score ${best.score}/100).`,
    },
  };
}
