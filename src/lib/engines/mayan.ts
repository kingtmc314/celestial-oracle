import { BilingualText, MayanResult } from '../types';

// Exact 20 Solar Seals (太陽圖騰)
const SEALS: {
  number: number;
  name: BilingualText;
  color: 'Red' | 'White' | 'Blue' | 'Yellow';
  keyword: BilingualText;
}[] = [
  { number: 1, name: { 'zh-TW': '紅龍', en: 'Red Dragon' }, color: 'Red', keyword: { 'zh-TW': '誕生・滋養・存在', en: 'Birth · Nurtures · Being' } },
  { number: 2, name: { 'zh-TW': '白風', en: 'White Wind' }, color: 'White', keyword: { 'zh-TW': '靈性・溝通・呼吸', en: 'Spirit · Communicates · Breath' } },
  { number: 3, name: { 'zh-TW': '藍夜', en: 'Blue Night' }, color: 'Blue', keyword: { 'zh-TW': '豐盛・夢想・直覺', en: 'Abundance · Dreams · Intuition' } },
  { number: 4, name: { 'zh-TW': '黃種子', en: 'Yellow Seed' }, color: 'Yellow', keyword: { 'zh-TW': '開花・目標・覺知', en: 'Flowering · Targets · Awareness' } },
  { number: 5, name: { 'zh-TW': '紅蛇', en: 'Red Serpent' }, color: 'Red', keyword: { 'zh-TW': '生命力・生存・本能', en: 'Life Force · Survives · Instinct' } },
  { number: 6, name: { 'zh-TW': '白世界橋', en: 'White Worldbridger' }, color: 'White', keyword: { 'zh-TW': '死亡・平等・機會', en: 'Death · Equalizes · Opportunity' } },
  { number: 7, name: { 'zh-TW': '藍手', en: 'Blue Hand' }, color: 'Blue', keyword: { 'zh-TW': '實現・知曉・療癒', en: 'Accomplishment · Knows · Healing' } },
  { number: 8, name: { 'zh-TW': '黃星星', en: 'Yellow Star' }, color: 'Yellow', keyword: { 'zh-TW': '優雅・美化・藝術', en: 'Elegance · Beautifies · Art' } },
  { number: 9, name: { 'zh-TW': '紅月', en: 'Red Moon' }, color: 'Red', keyword: { 'zh-TW': '宇宙之水・淨化・流動', en: 'Universal Water · Purifies · Flow' } },
  { number: 10, name: { 'zh-TW': '白狗', en: 'White Dog' }, color: 'White', keyword: { 'zh-TW': '愛・忠誠・心', en: 'Heart · Loves · Loyalty' } },
  { number: 11, name: { 'zh-TW': '藍猴', en: 'Blue Monkey' }, color: 'Blue', keyword: { 'zh-TW': '魔法・玩耍・幻象', en: 'Magic · Plays · Illusion' } },
  { number: 12, name: { 'zh-TW': '黃人', en: 'Yellow Human' }, color: 'Yellow', keyword: { 'zh-TW': '自由意志・影響・智慧', en: 'Free Will · Influences · Wisdom' } },
  { number: 13, name: { 'zh-TW': '紅天行者', en: 'Red Skywalker' }, color: 'Red', keyword: { 'zh-TW': '空間・探索・覺醒', en: 'Space · Explores · Wakefulness' } },
  { number: 14, name: { 'zh-TW': '白巫師', en: 'White Wizard' }, color: 'White', keyword: { 'zh-TW': '永恆・施魔法・接受力', en: 'Timelessness · Enchants · Receptivity' } },
  { number: 15, name: { 'zh-TW': '藍鷹', en: 'Blue Eagle' }, color: 'Blue', keyword: { 'zh-TW': '視野・創造・心智', en: 'Vision · Creates · Mind' } },
  { number: 16, name: { 'zh-TW': '黃戰士', en: 'Yellow Warrior' }, color: 'Yellow', keyword: { 'zh-TW': '智慧・質疑・無懼', en: 'Intelligence · Questions · Fearlessness' } },
  { number: 17, name: { 'zh-TW': '紅地球', en: 'Red Earth' }, color: 'Red', keyword: { 'zh-TW': '導航・演化・共時', en: 'Navigation · Evolves · Synchronicity' } },
  { number: 18, name: { 'zh-TW': '白鏡', en: 'White Mirror' }, color: 'White', keyword: { 'zh-TW': '無窮・反射・秩序', en: 'Endlessness · Reflects · Order' } },
  { number: 19, name: { 'zh-TW': '藍風暴', en: 'Blue Storm' }, color: 'Blue', keyword: { 'zh-TW': '自我運生・催化・能量', en: 'Self-Generation · Catalyzes · Energy' } },
  { number: 20, name: { 'zh-TW': '黃太陽', en: 'Yellow Sun' }, color: 'Yellow', keyword: { 'zh-TW': '宇宙之火・啟蒙・生命', en: 'Universal Fire · Enlightens · Life' } },
];

// Exact 13 Galactic Tones (銀河調性)
const TONES: { number: number; name: BilingualText; keyword: BilingualText }[] = [
  { number: 1, name: { 'zh-TW': '磁性', en: 'Magnetic' }, keyword: { 'zh-TW': '統一・吸引・目的', en: 'Unify · Attract · Purpose' } },
  { number: 2, name: { 'zh-TW': '月亮', en: 'Lunar' }, keyword: { 'zh-TW': '二元・穩定・挑戰', en: 'Polarize · Stabilize · Challenge' } },
  { number: 3, name: { 'zh-TW': '電力', en: 'Electric' }, keyword: { 'zh-TW': '啟動・連結・服務', en: 'Activate · Bond · Service' } },
  { number: 4, name: { 'zh-TW': '自我存在', en: 'Self-Existing' }, keyword: { 'zh-TW': '定義・衡量・形式', en: 'Define · Measure · Form' } },
  { number: 5, name: { 'zh-TW': '超頻', en: 'Overtone' }, keyword: { 'zh-TW': '賦權・指揮・放射', en: 'Empower · Command · Radiance' } },
  { number: 6, name: { 'zh-TW': '韻律', en: 'Rhythmic' }, keyword: { 'zh-TW': '組織・平衡・平等', en: 'Organize · Balance · Equality' } },
  { number: 7, name: { 'zh-TW': '共鳴', en: 'Resonant' }, keyword: { 'zh-TW': '通道・啟發・調頻', en: 'Channel · Inspire · Attunement' } },
  { number: 8, name: { 'zh-TW': '銀河星系', en: 'Galactic' }, keyword: { 'zh-TW': '和諧・模範・完整', en: 'Harmonize · Model · Integrity' } },
  { number: 9, name: { 'zh-TW': '太陽', en: 'Solar' }, keyword: { 'zh-TW': '脈動・實現・意圖', en: 'Pulse · Realize · Intention' } },
  { number: 10, name: { 'zh-TW': '行星', en: 'Planetary' }, keyword: { 'zh-TW': '顯化・完美・產生', en: 'Perfect · Produce · Manifestation' } },
  { number: 11, name: { 'zh-TW': '光譜', en: 'Spectral' }, keyword: { 'zh-TW': '消融・釋放・解放', en: 'Dissolve · Release · Liberation' } },
  { number: 12, name: { 'zh-TW': '水晶', en: 'Crystal' }, keyword: { 'zh-TW': '奉獻・普遍化・合作', en: 'Dedicate · Universalize · Cooperation' } },
  { number: 13, name: { 'zh-TW': '宇宙', en: 'Cosmic' }, keyword: { 'zh-TW': '安忍・超越・存在', en: 'Endure · Transcend · Presence' } },
];

// Official 52 Galactic Activation Portal (GAP) Kins
const GAP_KINS = new Set([
  1, 20, 22, 39, 43, 50, 51, 58, 64, 69, 72, 77, 85, 88, 93, 96, 106, 107, 108,
  109, 110, 111, 112, 113, 114, 115, 146, 147, 148, 149, 150, 151, 152, 153,
  154, 155, 165, 168, 173, 176, 184, 189, 192, 197, 203, 210, 211, 218, 222,
  239, 241, 260,
]);

// Dreamspell standard year-start Kin offsets (July 26 starts 13-Moon year, Feb 29 skipped — Hunab Ku 0.0)
// Reference epoch: 1987-07-26 = Kin 34 (White Galactic Wizard) -> verified Dreamspell standard!
// Using exact Dreamspell non-leap 365-day year progression:
// Each non-leap day adds +1 mod 260; Feb 29 does not advance the Kin count (returns same as Feb 28 / 0.0 Hunab Ku).
const MONTH_OFFSETS_NON_LEAP = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

// Verified Dreamspell anchor: 2012-12-21 = Kin 207 (Blue Crystal Hand)
// Check: 2012-12-21 non-leap day index from 1987-07-26:
// Years diff = 25 * 365 = 9125; day-of-year(12-21) = 334 + 21 = 355; day-of-year(07-26) = 181 + 26 = 207.
// Total Dreamspell days = 9125 + (355 - 207) = 9273.
// (34 - 1 + 9273) % 260 + 1 = (9306 % 260) + 1 = 206 + 1 = 207! Exact match!
const ANCHOR_YEAR = 1987;
const ANCHOR_DOY = MONTH_OFFSETS_NON_LEAP[6] + 26; // July 26 = 207
const ANCHOR_KIN = 34;

const THIRTEEN_MOONS: BilingualText[] = [
  { 'zh-TW': '磁性之月 (第1月)', en: 'Magnetic Moon (Month 1)' },
  { 'zh-TW': '月亮之月 (第2月)', en: 'Lunar Moon (Month 2)' },
  { 'zh-TW': '電力之月 (第3月)', en: 'Electric Moon (Month 3)' },
  { 'zh-TW': '自我存在之月 (第4月)', en: 'Self-Existing Moon (Month 4)' },
  { 'zh-TW': '超頻之月 (第5月)', en: 'Overtone Moon (Month 5)' },
  { 'zh-TW': '韻律之月 (第6月)', en: 'Rhythmic Moon (Month 6)' },
  { 'zh-TW': '共鳴之月 (第7月)', en: 'Resonant Moon (Month 7)' },
  { 'zh-TW': '銀河星系之月 (第8月)', en: 'Galactic Moon (Month 8)' },
  { 'zh-TW': '太陽之月 (第9月)', en: 'Solar Moon (Month 9)' },
  { 'zh-TW': '行星之月 (第10月)', en: 'Planetary Moon (Month 10)' },
  { 'zh-TW': '光譜之月 (第11月)', en: 'Spectral Moon (Month 11)' },
  { 'zh-TW': '水晶之月 (第12月)', en: 'Crystal Moon (Month 12)' },
  { 'zh-TW': '宇宙之月 (第13月)', en: 'Cosmic Moon (Month 13)' },
];

function getGuideSeal(sealNum: number, toneNum: number): number {
  // Standard Dreamspell guide rules (same color, shifted by tone % 5)
  const shiftMap: Record<number, number> = {
    1: 0,
    6: 0,
    11: 0,
    2: 12,
    7: 12,
    12: 12,
    3: 4,
    8: 4,
    13: 4,
    4: 16,
    9: 16,
    5: 8,
    10: 8,
  };
  return ((sealNum - 1 + shiftMap[toneNum]) % 20) + 1;
}

export function calculateMayan(birthDate: string): MayanResult {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = parseInt(yStr, 10);
  const month = parseInt(mStr, 10);
  let day = parseInt(dStr, 10);

  // Dreamspell Feb 29 (0.0 Hunab Ku) maps to Feb 28 for Kin index while noting Hunab Ku
  const isLeapDay = month === 2 && day === 29;
  if (isLeapDay) day = 28;

  const doy = MONTH_OFFSETS_NON_LEAP[month - 1] + day;
  const deltaDays = (year - ANCHOR_YEAR) * 365 + (doy - ANCHOR_DOY);
  const kin = (((ANCHOR_KIN - 1 + deltaDays) % 260) + 260) % 260 + 1;

  const toneNum = ((kin - 1) % 13) + 1;
  const sealNum = ((kin - 1) % 20) + 1;
  const tone = TONES[toneNum - 1];
  const seal = SEALS[sealNum - 1];

  // Wavespell starts at Tone 1 of the current 13-day cycle
  const wavespellKin = kin - (toneNum - 1);
  const wavespellSealNum = (((wavespellKin - 1) % 20) + 20) % 20 + 1;
  const wavespellSeal = SEALS[wavespellSealNum - 1];

  // 5-part Destiny Oracle
  const guideSeal = SEALS[getGuideSeal(sealNum, toneNum) - 1];
  // Analog: sealA + sealB = 19 (mod 20, with 20->20/19)
  const analogNum = ((19 - sealNum) % 20 + 20) % 20 || 20;
  const analogSeal = SEALS[analogNum - 1];
  // Antipode: opposite +10
  const antipodeNum = ((sealNum + 9) % 20) + 1;
  const antipodeSeal = SEALS[antipodeNum - 1];
  // Occult: sealA + sealB = 21
  const occultNum = 21 - sealNum;
  const occultSeal = SEALS[occultNum - 1];
  const occultTone = TONES[14 - toneNum - 1];

  // 13-Moon Calendar Date (Year begins July 26; July 25 is Day Out of Time)
  let thirteenMoonDate: BilingualText;
  if (month === 7 && day === 25) {
    thirteenMoonDate = { 'zh-TW': '無時間日 (Day Out of Time)', en: 'Day Out of Time (Green Day)' };
  } else if (isLeapDay) {
    thirteenMoonDate = { 'zh-TW': '0.0 Hunab Ku 閏日星門', en: '0.0 Hunab Ku Leap Day Portal' };
  } else {
    const daysSinceJuly26 = ((doy - ANCHOR_DOY) % 365 + 365) % 365;
    const moonIdx = Math.min(12, Math.floor(daysSinceJuly26 / 28));
    const moonDay = (daysSinceJuly26 % 28) + 1;
    thirteenMoonDate = {
      'zh-TW': `${THIRTEEN_MOONS[moonIdx]['zh-TW']} 第 ${moonDay} 天`,
      en: `${THIRTEEN_MOONS[moonIdx].en}, Day ${moonDay}`,
    };
  }

  return {
    kin,
    tone,
    seal,
    wavespell: { sealNumber: wavespellSealNum, name: wavespellSeal.name },
    isGapDay: GAP_KINS.has(kin),
    oracle: {
      guide: {
        'zh-TW': `${tone.name['zh-TW']}${guideSeal.name['zh-TW']}`,
        en: `${tone.name.en} ${guideSeal.name.en}`,
      },
      analog: {
        'zh-TW': `${tone.name['zh-TW']}${analogSeal.name['zh-TW']}`,
        en: `${tone.name.en} ${analogSeal.name.en}`,
      },
      antipode: {
        'zh-TW': `${tone.name['zh-TW']}${antipodeSeal.name['zh-TW']}`,
        en: `${tone.name.en} ${antipodeSeal.name.en}`,
      },
      occult: {
        'zh-TW': `${occultTone.name['zh-TW']}${occultSeal.name['zh-TW']}`,
        en: `${occultTone.name.en} ${occultSeal.name.en}`,
      },
    },
    thirteenMoonDate,
    summary: {
      'zh-TW': `你的星際瑪雅印記為 Kin ${kin}「${tone.name['zh-TW']}的${seal.name['zh-TW']}」，位於「${wavespellSeal.name['zh-TW']}波符」。核心能量聚焦於「${seal.keyword['zh-TW']}」，並透過「${tone.keyword['zh-TW']}」的調性顯化。${GAP_KINS.has(kin) ? '你是 52 個銀河啟動之門（GAP）印記之一，具備高度直覺與宇宙共時性。' : ''}`,
      en: `Your Galactic Signature is Kin ${kin} (${tone.name.en} ${seal.name.en}) in the ${wavespellSeal.name.en} Wavespell. Your core frequency expresses through ${seal.keyword.en}, modulated by the ${tone.name.en} tone (${tone.keyword.en}).${GAP_KINS.has(kin) ? ' Born on a Galactic Activation Portal (GAP) day, you carry heightened synchronicity and catalyst energy.' : ''}`,
    },
  };
}
