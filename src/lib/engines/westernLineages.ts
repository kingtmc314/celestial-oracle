import {
  AstroDiceInput,
  AstroDiceResult,
  AstrologyResult,
  BilingualText,
  KabbalahResult,
  LenormandDrawInput,
  LenormandResult,
  NumerologyResult,
  VedicDashaPeriod,
  VedicResult,
} from '../types';
import { normDeg } from './astronomy';

// =========================================================================
// 12. 印度吠陀占星 (Vedic Jyotish — Exact Lahiri Ayanamsa, 27 Nakshatras, 120y Vimshottari Dasha)
// =========================================================================
const VEDIC_RASHIS: BilingualText[] = [
  { 'zh-TW': '牡羊座 (Mesha)', en: 'Aries (Mesha)' },
  { 'zh-TW': '金牛座 (Vrishabha)', en: 'Taurus (Vrishabha)' },
  { 'zh-TW': '雙子座 (Mithuna)', en: 'Gemini (Mithuna)' },
  { 'zh-TW': '巨蟹座 (Karka)', en: 'Cancer (Karka)' },
  { 'zh-TW': '獅子座 (Simha)', en: 'Leo (Simha)' },
  { 'zh-TW': '處女座 (Kanya)', en: 'Virgo (Kanya)' },
  { 'zh-TW': '天秤座 (Tula)', en: 'Libra (Tula)' },
  { 'zh-TW': '天蠍座 (Vrishchika)', en: 'Scorpio (Vrishchika)' },
  { 'zh-TW': '射手座 (Dhanu)', en: 'Sagittarius (Dhanu)' },
  { 'zh-TW': '摩羯座 (Makara)', en: 'Capricorn (Makara)' },
  { 'zh-TW': '水瓶座 (Kumbha)', en: 'Aquarius (Kumbha)' },
  { 'zh-TW': '雙魚座 (Meena)', en: 'Pisces (Meena)' },
];

// Official 9 Vimshottari Dasha Lords in strict cycle order (sum = 120 years)
const DASHA_LORDS: {
  id: string;
  name: BilingualText;
  years: number;
  theme: BilingualText;
}[] = [
  { id: 'Ketu', name: { 'zh-TW': '計都 Ketu (南交點)', en: 'Ketu (South Node)' }, years: 7, theme: { 'zh-TW': '靈性淨化、斷捨離舊執著與深層直覺覺醒期', en: 'Spiritual distillation, detachment & deep intuitive insight' } },
  { id: 'Venus', name: { 'zh-TW': '金星 Shukra', en: 'Venus (Shukra)' }, years: 20, theme: { 'zh-TW': '豐盛美學、感情繁榮、藝術財富與生活品質飛躍 20 年', en: '20-year arc of beauty, prosperity, harmony & creative wealth' } },
  { id: 'Sun', name: { 'zh-TW': '太陽 Surya', en: 'Sun (Surya)' }, years: 6, theme: { 'zh-TW': '權威顯達、個人品牌獨立與領導格局確立期', en: 'Sovereign leadership, visibility & self-realization' } },
  { id: 'Moon', name: { 'zh-TW': '月亮 Chandra', en: 'Moon (Chandra)' }, years: 10, theme: { 'zh-TW': '人緣豐沛、內在滋養、公眾親和力與情感熟成期', en: 'Public rapport, emotional richness & nurturing expansion' } },
  { id: 'Mars', name: { 'zh-TW': '火星 Mangala', en: 'Mars (Mangala)' }, years: 7, theme: { 'zh-TW': '開疆拓土、勇氣突破、資產購置與高能衝刺期', en: 'Bold enterprise, courage, property & high-energy victory' } },
  { id: 'Rahu', name: { 'zh-TW': '羅睺 Rahu (北交點)', en: 'Rahu (North Node)' }, years: 18, theme: { 'zh-TW': '跨界革新、異國爆紅、前沿科技與倍數野心擴張 18 年', en: '18-year surge of innovation, global reach & exponential ambition' } },
  { id: 'Jupiter', name: { 'zh-TW': '木星 Guru', en: 'Jupiter (Guru)' }, years: 16, theme: { 'zh-TW': '智慧貴人、大財庫擴張、導師地位與福報顯化 16 年', en: '16-year pinnacle of wisdom, mentors, abundance & grace' } },
  { id: 'Saturn', name: { 'zh-TW': '土星 Shani', en: 'Saturn (Shani)' }, years: 19, theme: { 'zh-TW': '深耕實力、業力收成、穩健建構長青基業 19 年', en: '19-year mastery of discipline, enduring legacy & earned authority' } },
  { id: 'Mercury', name: { 'zh-TW': '水星 Budha', en: 'Mercury (Budha)' }, years: 17, theme: { 'zh-TW': '商業智慧、溝通寫作、交易談判與知識變現 17 年', en: '17-year flourish of commerce, intellect, writing & networking' } },
];

// Complete 27 Lunar Mansions (Nakshatras, each exactly 13°20' = 13.333333°)
const NAKSHATRAS_27: { zh: string; en: string; symbolZh: string; symbolEn: string; traitsZh: string; traitsEn: string }[] = [
  { zh: '馬頭宿 Ashwini', en: 'Ashwini', symbolZh: '神駿馬首', symbolEn: 'Horse’s Head', traitsZh: '先鋒療癒、行動迅捷、天生帶開創新局與復原魔力', traitsEn: 'Swift pioneer, healer & catalyst of fresh starts' },
  { zh: '大陵宿 Bharani', en: 'Bharani', symbolZh: '生命之門', symbolEn: 'Womb / Vessel', traitsZh: '強烈轉化承載力、創意深厚、能駕馭重大責任與蛻變', traitsEn: 'Deep creative power, endurance & bold transformation' },
  { zh: '昴宿 Krittika', en: 'Krittika', symbolZh: '明火利刃', symbolEn: 'Flame / Razor', traitsZh: '犀利洞察、精準淨化雜質、具備保護弱者與權威光輝', traitsEn: 'Sharp discernment, purifying brilliance & dignified courage' },
  { zh: '畢宿 Rohini', en: 'Rohini', symbolZh: '豐饒戰車', symbolEn: 'Chariot', traitsZh: '全星盤最具豐盛磁力之宿！美感、財富顯化與人緣魅力極佳', traitsEn: 'Supreme magnet for beauty, fertility, charisma & wealth' },
  { zh: '觜宿 Mrigashira', en: 'Mrigashira', symbolZh: '靈鹿之首', symbolEn: 'Deer’s Head', traitsZh: '好奇探索、溫潤機智、擅長研究發現與跨界旅行學習', traitsEn: 'Curious seeker, gentle strategist & lifelong explorer' },
  { zh: '參宿 Ardra', en: 'Ardra', symbolZh: '璀璨淚珠／鑽石', symbolEn: 'Teardrop / Diamond', traitsZh: '深刻智識與破舊革新力，經歷淬鍊後如鑽石般耀眼', traitsEn: 'Fierce intellect & storm-clearing breakthrough power' },
  { zh: '井宿 Punarvasu', en: 'Punarvasu', symbolZh: '歸來之箭囊', symbolEn: 'Quiver of Arrows', traitsZh: '永遠能東山再起的光明福星，具備豐厚智慧與溫暖貴人緣', traitsEn: 'Eternal renewal, optimism, philosophical grace & return of fortune' },
  { zh: '鬼宿 Pushya', en: 'Pushya', symbolZh: '聖蓮與滋養乳', symbolEn: 'Lotus Flower', traitsZh: '公認最吉祥滋養之宿，德望兼備、適合顧問、管理與長遠累積', traitsEn: 'Most auspicious nourishing star; respected counselor & steward' },
  { zh: '柳宿 Ashlesha', en: 'Ashlesha', symbolZh: '盤繞靈蛇', symbolEn: 'Coiled Serpent', traitsZh: '極度敏銳的心理洞察與策略催眠力，善於看透局勢底牌', traitsEn: 'Penetrating psychological insight, kundalini intuition & strategy' },
  { zh: '星宿 Magha', en: 'Magha', symbolZh: '王者寶座', symbolEn: 'Royal Throne', traitsZh: '自帶祖蔭威儀與領袖氣場，重榮譽傳承、適合統御高層大局', traitsEn: 'Regal dignity, ancestral lineage & natural executive throne' },
  { zh: '張宿 Purva Phalguni', en: 'Purva Phalguni', symbolZh: '喜慶錦床', symbolEn: 'Hammock / Couch', traitsZh: '享受豐盛美學、創意舞台與浪漫人緣，善於以魅力帶財', traitsEn: 'Creative charm, joyful abundance & magnetic artistic flair' },
  { zh: '翼宿 Uttara Phalguni', en: 'Uttara Phalguni', symbolZh: '契約之床', symbolEn: 'Patron’s Bed', traitsZh: '忠誠守信、擅長長期夥伴關係與高信譽商業組織建構', traitsEn: 'Loyal alliance-builder, generous patron & steady executive' },
  { zh: '軫宿 Hasta', en: 'Hasta', symbolZh: '巧藝之手', symbolEn: 'Open Hand', traitsZh: '雙手顯化力與精湛工藝超群，商業交易、療癒與精密設計天才', traitsEn: 'Masterful craft, agile commercial skill & tangible manifestation' },
  { zh: '角宿 Chitra', en: 'Chitra', symbolZh: '天界寶石', symbolEn: 'Shining Jewel', traitsZh: '宇宙建築師與頂級美學家，擅長打造令人驚豔的作品與品牌', traitsEn: 'Cosmic architect, dazzling aesthetics & visionary design' },
  { zh: '亢宿 Swati', en: 'Swati', symbolZh: '隨風幼苗', symbolEn: 'Young Shoot / Coral', traitsZh: '獨立自主、商業外交手腕靈活，極適合跨境貿易與自由創業', traitsEn: 'Independent diplomat, agile entrepreneur & master negotiator' },
  { zh: '氐宿 Vishakha', en: 'Vishakha', symbolZh: '凱旋牌樓', symbolEn: 'Triumphal Arch', traitsZh: '鎖定目標絕不放棄的雙重驅動力，大器晚成且終必登頂', traitsEn: 'Laser-focused ambition destined for triumphant achievement' },
  { zh: '房宿 Anuradha', en: 'Anuradha', symbolZh: '蓮花盟約', symbolEn: 'Lotus of Devotion', traitsZh: '深情重義、跨國人脈與組織統整力強，在逆境中亦能開花', traitsEn: 'Loyal organizer, global friendships & quiet resilience' },
  { zh: '心宿 Jyeshtha', en: 'Jyeshtha', symbolZh: '守護護符', symbolEn: 'Protective Amulet', traitsZh: '兄長級權威與戰略守護力，常在組織中成為最高核心支柱', traitsEn: 'Senior authority, protective strategist & peak crisis leader' },
  { zh: '尾宿 Mula', en: 'Mula', symbolZh: '真理之根', symbolEn: 'Tied Roots', traitsZh: '直探事物本質根源的哲學先驅，能徹底革新舊體系', traitsEn: 'Root-level truth seeker, fearless researcher & radical innovator' },
  { zh: '箕宿 Purva Ashadha', en: 'Purva Ashadha', symbolZh: '不敗折扇', symbolEn: 'Invincible Fan', traitsZh: '辯才無礙、信念強大、具備提振士氣與不敗企圖心', traitsEn: 'Invincible conviction, persuasive voice & inspiring vitality' },
  { zh: '斗宿 Uttara Ashadha', en: 'Uttara Ashadha', symbolZh: '象牙勝旗', symbolEn: 'Elephant Tusk', traitsZh: '終極勝利與道德威望之宿，長期耕耘必得眾望所歸的持久成就', traitsEn: 'Enduring victory anchored in integrity and universal respect' },
  { zh: '女宿 Shravana', en: 'Shravana', symbolZh: '傾聽之耳', symbolEn: 'Ear / Three Footprints', traitsZh: '博聞強記、善於傾聽並將高維知識傳播四方，利教學與傳媒', traitsEn: 'Deep listener, master communicator & bridge of timeless wisdom' },
  { zh: '虛宿 Dhanishta', en: 'Dhanishta', symbolZh: '豐盛戰鼓', symbolEn: 'Drum / Flute', traitsZh: '節奏感、團隊領導與顯化資產天賦極佳，自帶富貴韻律', traitsEn: 'Rhythmic leadership, symphony of teamwork & material prosperity' },
  { zh: '危宿 Shatabhisha', en: 'Shatabhisha', symbolZh: '百醫圓環', symbolEn: 'Empty Circle (100 Healers)', traitsZh: '前沿科學、系統療癒與獨立神秘洞見，能看透隱藏因果', traitsEn: 'Visionary healer, unconventional scientist & deep mystic' },
  { zh: '室宿 Purva Bhadrapada', en: 'Purva Bhadrapada', symbolZh: '雙面聖火', symbolEn: 'Sword / Two Faces', traitsZh: '極高理想抱負與深度轉化能力，是時代思潮的點火者', traitsEn: 'Passionate visionary bridging material mastery and higher truth' },
  { zh: '壁宿 Uttara Bhadrapada', en: 'Uttara Bhadrapada', symbolZh: '深海神龍', symbolEn: 'Deep Water / Twins', traitsZh: '深邃沉穩、慈悲智慧與隱形巨富能量，後勁無窮', traitsEn: 'Calm depth, compassionate mastery & quiet enduring abundance' },
  { zh: '奎宿 Revati', en: 'Revati', symbolZh: '護航雙魚鼓', symbolEn: 'Fish / Journey Drum', traitsZh: '溫柔滋養、靈性圓滿與遠行福報，擅長以善意與美感成就大業', traitsEn: 'Nurturing guide, artistic imagination & blessed safe journeys' },
];

export function calculateVedic(
  astro: AstrologyResult,
  utcDate: Date,
  targetYear: number
): VedicResult {
  // Exact Lahiri Chitrapaksha Ayanamsa: 23.853056° at J2000.0 + 50.28796"/year (0.01396888°/yr)
  const yearsSinceJ2000 = (utcDate.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / (365.25 * 86400000);
  const ayanamsaDeg = Number((23.853056 + yearsSinceJ2000 * 0.01396888).toFixed(4));

  const sunLonSid = normDeg(astro.planets[0].longitude - ayanamsaDeg);
  const moonLonSid = normDeg(astro.planets[1].longitude - ayanamsaDeg);
  const ascLonSid = normDeg(astro.ascendant.longitude - ayanamsaDeg);

  const toRashi = (lon: number) => ({
    sign: VEDIC_RASHIS[Math.floor(lon / 30) % 12],
    degree: Number((lon % 30).toFixed(2)),
  });

  // Exact Nakshatra (27 divisions of 360° -> 13.33333333° each) & Pada (4 quarters -> 3.33333333° each)
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLonSid / nakSpan) % 27;
  const posInNak = moonLonSid - nakIdx * nakSpan;
  const pada = Math.min(4, Math.floor(posInNak / (nakSpan / 4)) + 1);
  const fracRemaining = 1 - posInNak / nakSpan;

  const startLordIdx = nakIdx % 9;
  const nakInfo = NAKSHATRAS_27[nakIdx];
  const birthYearFloat = utcDate.getUTCFullYear() + (utcDate.getUTCMonth() + utcDate.getUTCDate() / 30) / 12;

  const dashas: VedicDashaPeriod[] = [];
  let cursorYear = birthYearFloat;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_LORDS[(startLordIdx + i) % 9];
    const dur = i === 0 ? lord.years * fracRemaining : lord.years;
    const startY = Math.round(cursorYear);
    const endY = Math.round(cursorYear + dur);
    const isCurrent = targetYear >= startY && targetYear <= endY;
    dashas.push({
      lord: lord.name,
      startYear: startY,
      endYear: endY,
      years: Number(dur.toFixed(1)),
      isCurrent,
      theme: lord.theme,
    });
    cursorYear += dur;
  }

  const cur = dashas.find((d) => d.isCurrent) || dashas[1];

  return {
    ayanamsaDeg,
    siderealSun: toRashi(sunLonSid),
    siderealMoon: toRashi(moonLonSid),
    siderealAscendant: toRashi(ascLonSid),
    nakshatra: {
      number: nakIdx + 1,
      name: { 'zh-TW': nakInfo.zh, en: nakInfo.en },
      pada,
      ruler: DASHA_LORDS[startLordIdx].name,
      symbol: { 'zh-TW': nakInfo.symbolZh, en: nakInfo.symbolEn },
      traits: { 'zh-TW': nakInfo.traitsZh, en: nakInfo.traitsEn },
    },
    dashas,
    currentDashaSummary: {
      'zh-TW': `${targetYear} 年正處於印度吠陀「${cur.lord['zh-TW']}大運（Mahadasha, ${cur.startYear}–${cur.endYear}）」：${cur.theme['zh-TW']}。`,
      en: `In ${targetYear}, you run the ${cur.lord.en} Mahadasha (${cur.startYear}–${cur.endYear}): ${cur.theme.en}.`,
    },
    summary: {
      'zh-TW': `吠陀恆星黃道（Lahiri 歲差 ${ayanamsaDeg}°）：月亮落第 ${nakIdx + 1} 月宿「${nakInfo.zh}（第${pada}足）」，恆星上升「${toRashi(ascLonSid).sign['zh-TW']}」、恆星月亮「${toRashi(moonLonSid).sign['zh-TW']}」。${targetYear} 正行「${cur.lord['zh-TW']}大運」。`,
      en: `Vedic Sidereal (Lahiri ${ayanamsaDeg}°): Moon in Nakshatra #${nakIdx + 1} ${nakInfo.en} (Pada ${pada}), Sidereal Lagna ${toRashi(ascLonSid).sign.en}, Sidereal Moon ${toRashi(moonLonSid).sign.en}. Active ${cur.lord.en} Mahadasha.`,
    },
  };
}

// =========================================================================
// 14. 雷諾曼 36 牌陣 (Lenormand 36-Card Deck — 5-Card Grand Line + Pair Chaining)
// =========================================================================
export const LENORMAND_DECK: {
  id: number;
  symbol: string;
  zh: string;
  en: string;
  kwZh: string;
  kwEn: string;
  tone: 'positive' | 'neutral' | 'challenge';
}[] = [
  { id: 1, symbol: '🐎', zh: '1 騎士', en: '1 · Rider', kwZh: '好消息・快速抵達・新機會敲門', kwEn: 'Swift news, arrival, momentum', tone: 'positive' },
  { id: 2, symbol: '🍀', zh: '2 四葉草', en: '2 · Clover', kwZh: '即時小確幸・短線轉機・輕盈幸運', kwEn: 'Lucky break, timely optimism', tone: 'positive' },
  { id: 3, symbol: '⛵', zh: '3 帆船', en: '3 · Ship', kwZh: '遠行跨境・國際貿易・視野擴張', kwEn: 'Journey, overseas trade, expansion', tone: 'positive' },
  { id: 4, symbol: '🏛️', zh: '4 房子', en: '4 · House', kwZh: '穩固根基・房產安全感・家庭支持', kwEn: 'Home, stability, solid property', tone: 'positive' },
  { id: 5, symbol: '🌳', zh: '5 大樹', en: '5 · Tree', kwZh: '長遠根系・身心健康・穩步複利成長', kwEn: 'Deep roots, vitality, slow growth', tone: 'positive' },
  { id: 6, symbol: '☁️', zh: '6 雲', en: '6 · Clouds', kwZh: '短暫迷霧・資訊未明・切忌急下定論', kwEn: 'Temporary fog, clarify facts first', tone: 'challenge' },
  { id: 7, symbol: '🐍', zh: '7 蛇', en: '7 · Snake', kwZh: '迂迴策略・精明競合・留意隱藏變數', kwEn: 'Detour, sharp strategy, watch complexity', tone: 'challenge' },
  { id: 8, symbol: '⚱️', zh: '8 棺木', en: '8 · Coffin', kwZh: '舊階段正式結束・清零轉型重啟', kwEn: 'Clean closure, end of old cycle', tone: 'challenge' },
  { id: 9, symbol: '💐', zh: '9 花束', en: '9 · Bouquet', kwZh: '禮讚肯定・美感合作・愉悅驚喜', kwEn: 'Gift, appreciation, charm & joy', tone: 'positive' },
  { id: 10, symbol: '⚔️', zh: '10 鐮刀', en: '10 · Scythe', kwZh: '果斷切割・快速收割・一刀兩斷', kwEn: 'Sudden cut, swift harvest, decision', tone: 'challenge' },
  { id: 11, symbol: '🔥', zh: '11 鞭子', en: '11 · Whip', kwZh: '反覆打磨・高強度辯論・自律鍛鍊', kwEn: 'Intense effort, debate, repetition', tone: 'challenge' },
  { id: 12, symbol: '🕊️', zh: '12 鳥', en: '12 · Birds', kwZh: '密集對話・雙人協商・社群話題', kwEn: 'Dialogue, networking, lively talks', tone: 'neutral' },
  { id: 13, symbol: '🌱', zh: '13 小孩', en: '13 · Child', kwZh: '全新專案萌芽・赤子初心・輕巧啟動', kwEn: 'Fresh start, curiosity, small launch', tone: 'positive' },
  { id: 14, symbol: '🦊', zh: '14 狐狸', en: '14 · Fox', kwZh: '職場機敏・精算謀略・防範過度精明', kwEn: 'Savvy work skill, verify motives', tone: 'neutral' },
  { id: 15, symbol: '🐻', zh: '15 熊', en: '15 · Bear', kwZh: '強大資本・高層靠山・財富掌控力', kwEn: 'Power, wealth, strong financial backing', tone: 'positive' },
  { id: 16, symbol: '⭐', zh: '16 星星', en: '16 · Stars', kwZh: '清晰願景・網路爆紅・高維指引成功', kwEn: 'Clarity, fame, digital reach & guidance', tone: 'positive' },
  { id: 17, symbol: '🦢', zh: '17 鸛鳥', en: '17 · Stork', kwZh: '正向升級・搬遷晉升・帶來好變化', kwEn: 'Upgrade, relocation, welcome shift', tone: 'positive' },
  { id: 18, symbol: '🐕', zh: '18 狗', en: '18 · Dog', kwZh: '忠誠盟友・長久信任・值得依靠的貴人', kwEn: 'Loyal ally, trust, steadfast support', tone: 'positive' },
  { id: 19, symbol: '🏰', zh: '19 高塔', en: '19 · Tower', kwZh: '大型機構・專業權威・獨立宏觀格局', kwEn: 'Institution, authority, long view', tone: 'neutral' },
  { id: 20, symbol: '⛲', zh: '20 花園', en: '20 · Garden', kwZh: '公開舞台・社群人脈・活動曝光獲利', kwEn: 'Public sphere, community, networking', tone: 'positive' },
  { id: 21, symbol: '⛰️', zh: '21 山', en: '21 · Mountain', kwZh: '暫時瓶頸・考驗耐力・繞道比硬撞聰明', kwEn: 'Obstacle, delay, find smarter route', tone: 'challenge' },
  { id: 22, symbol: '🔀', zh: '22 十字路口', en: '22 · Crossroads', kwZh: '關鍵抉擇・雙軌選項・自主決定方向', kwEn: 'Pivotal choice, options, autonomy', tone: 'neutral' },
  { id: 23, symbol: '⏳', zh: '23 老鼠', en: '23 · Mice', kwZh: '細節損耗・焦慮內耗・修補流程漏洞', kwEn: 'Slow drain, stress, plug leaks early', tone: 'challenge' },
  { id: 24, symbol: '❤️', zh: '24 愛心', en: '24 · Heart', kwZh: '真誠熱愛・情感升溫・全心投入事業', kwEn: 'Love, passion, heartfelt harmony', tone: 'positive' },
  { id: 25, symbol: '💍', zh: '25 戒指', en: '25 · Ring', kwZh: '正式契約・長期承諾・雙贏聯盟達成', kwEn: 'Contract, commitment, cycle locked in', tone: 'positive' },
  { id: 26, symbol: '📖', zh: '26 書', en: '26 · Book', kwZh: '隱藏知識・深度進修・尚未公開的秘密', kwEn: 'Hidden knowledge, study, secret edge', tone: 'neutral' },
  { id: 27, symbol: '✉️', zh: '27 信件', en: '27 · Letter', kwZh: '正式文件・錄取通知・簽署書面確認', kwEn: 'Document, offer, official message', tone: 'neutral' },
  { id: 28, symbol: '♞', zh: '28 紳士', en: '28 · Gentleman', kwZh: '陽性行動主角・關鍵男性合作／影響者', kwEn: 'Active/masculine key figure or agency', tone: 'neutral' },
  { id: 29, symbol: '♛', zh: '29 女士', en: '29 · Lady', kwZh: '陰性直覺主角・關鍵女性貴人／核心人物', kwEn: 'Receptive/feminine key figure or agency', tone: 'neutral' },
  { id: 30, symbol: '⚜️', zh: '30 百合', en: '30 · Lilies', kwZh: '成熟智慧・德望從容・長青優雅收成', kwEn: 'Maturity, peace, ethical mastery', tone: 'positive' },
  { id: 31, symbol: '☀️', zh: '31 太陽', en: '31 · Sun', kwZh: '雷諾曼最高大吉！勝利、名望與豐盛光芒', kwEn: 'Supreme triumph, clarity & abundant joy', tone: 'positive' },
  { id: 32, symbol: '🌙', zh: '32 月亮', en: '32 · Moon', kwZh: '公眾口碑・靈感名聲・情感共鳴影響力', kwEn: 'Recognition, intuition, creative fame', tone: 'positive' },
  { id: 33, symbol: '🔑', zh: '33 鑰匙', en: '33 · Key', kwZh: '關鍵解答入手・命中注定打開重要大門', kwEn: 'Master key, certainty, guaranteed unlock', tone: 'positive' },
  { id: 34, symbol: '🐟', zh: '34 魚', en: '34 · Fish', kwZh: '充沛現金流・商業自由・多元財源湧入', kwEn: 'Abundant cashflow, commerce, fluidity', tone: 'positive' },
  { id: 35, symbol: '⚓', zh: '35 錨', en: '35 · Anchor', kwZh: '長期穩定・抵達安全港・專業根基牢不可破', kwEn: 'Stability, security, long-term mastery', tone: 'positive' },
  { id: 36, symbol: '✝️', zh: '36 十字架', en: '36 · Cross', kwZh: '宿命重任・靈魂大考・承擔即成就非凡', kwEn: 'Destiny weight, sacred responsibility', tone: 'challenge' },
];

export function drawRandomLenormandCrypto(): LenormandDrawInput {
  const buf = new Uint32Array(12);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }
  const used = new Set<number>();
  const cardIds: number[] = [];
  let i = 0;
  while (cardIds.length < 5) {
    let id = (buf[i++ % buf.length] % 36) + 1;
    while (used.has(id)) id = (id % 36) + 1;
    used.add(id);
    cardIds.push(id);
  }
  return { cardIds };
}

export function calculateLenormand(input: LenormandDrawInput | undefined, seedKey: string): LenormandResult {
  let ids: number[];
  if (input && input.cardIds.length === 5) {
    ids = input.cardIds;
  } else {
    let h = 2166136261;
    for (let i = 0; i < seedKey.length; i++) h = Math.imul(h ^ seedKey.charCodeAt(i), 16777619);
    const used = new Set<number>();
    ids = [];
    let s = h >>> 0;
    while (ids.length < 5) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      let id = (s % 36) + 1;
      while (used.has(id)) id = (id % 36) + 1;
      used.add(id);
      ids.push(id);
    }
  }

  const cards = ids.map((id) => {
    const def = LENORMAND_DECK[(id - 1 + 36) % 36];
    return {
      id: def.id,
      name: { 'zh-TW': def.zh, en: def.en },
      symbol: def.symbol,
      keywords: { 'zh-TW': def.kwZh, en: def.kwEn },
      tone: def.tone,
    };
  });

  // Classic Lenormand Pair-Chaining (1+2, 2+3, 3+4, 4+5) + Mirror (1+5)
  const pairSynthesis: BilingualText[] = [
    {
      'zh-TW': `【起承串聯】${cards[0].name['zh-TW']} ＋ ${cards[1].name['zh-TW']}：由「${cards[0].keywords['zh-TW'].split('・')[0]}」引動「${cards[1].keywords['zh-TW'].split('・')[0]}」。`,
      en: `[Opening Pair] ${cards[0].name.en} + ${cards[1].name.en}: ${cards[0].keywords.en.split(',')[0]} sparks ${cards[1].keywords.en.split(',')[0]}.`,
    },
    {
      'zh-TW': `【核心樞紐】第 3 張中心牌「${cards[2].symbol} ${cards[2].name['zh-TW']}」統攝全局：${cards[2].keywords['zh-TW']}。`,
      en: `[Center Pivot] Card 3 (${cards[2].symbol} ${cards[2].name.en}) anchors the entire line: ${cards[2].keywords.en}.`,
    },
    {
      'zh-TW': `【結局落點】${cards[3].name['zh-TW']} ＋ ${cards[4].name['zh-TW']}（首尾呼應 ${cards[0].name['zh-TW']}）：最終收斂於「${cards[4].keywords['zh-TW']}」。`,
      en: `[Outcome Pair] ${cards[3].name.en} + ${cards[4].name.en} (mirroring ${cards[0].name.en}): resolves into ${cards[4].keywords.en}.`,
    },
  ];

  return {
    cards,
    pairSynthesis,
    summary: {
      'zh-TW': `雷諾曼五張大牌陣「${cards.map((c) => `${c.symbol}${c.name['zh-TW'].split(' ')[1]}`).join(' → ')}」，中心主軸為「${cards[2].name['zh-TW']}」，最終落於「${cards[4].name['zh-TW']}（${cards[4].keywords['zh-TW'].split('・')[0]}）」。`,
      en: `Lenormand 5-Card Line (${cards.map((c) => c.name.en).join(' → ')}) pivots on ${cards[2].name.en} and culminates in ${cards[4].name.en}.`,
    },
  };
}

// =========================================================================
// 16. 卡巴拉生命之樹 (Kabbalah Tree of Life — 10 Sephiroth & 3 Pillars)
// =========================================================================
const SEPHIROTH: {
  num: number;
  zh: string;
  en: string;
  hebrew: string;
  pillar: 'Mercy' | 'Severity' | 'Equilibrium';
  planet: BilingualText;
  theme: BilingualText;
}[] = [
  { num: 1, zh: '1 王冠 Kether', en: '1 · Kether (Crown)', hebrew: 'כתר', pillar: 'Equilibrium', planet: { 'zh-TW': '冥王／宇宙本源', en: 'Pluto / Source' }, theme: { 'zh-TW': '純粹覺醒、最高願景與開創源頭', en: 'Pure awareness, cosmic origin & supreme vision' } },
  { num: 2, zh: '2 智慧 Chokmah', en: '2 · Chokmah (Wisdom)', hebrew: 'חכמה', pillar: 'Mercy', planet: { 'zh-TW': '天王星／海王星', en: 'Uranus / Zodiac' }, theme: { 'zh-TW': '閃電直覺、原創突破與靈感泉湧', en: 'Lightning intuition, originality & dynamic insight' } },
  { num: 3, zh: '3 理解 Binah', en: '3 · Binah (Understanding)', hebrew: 'בינה', pillar: 'Severity', planet: { 'zh-TW': '土星 Saturn', en: 'Saturn' }, theme: { 'zh-TW': '深度架構、紀律孕育與宏大系統成型', en: 'Deep architecture, discipline & sacred form' } },
  { num: 4, zh: '4 慈悲 Chesed', en: '4 · Chesed (Mercy)', hebrew: 'חסד', pillar: 'Mercy', planet: { 'zh-TW': '木星 Jupiter', en: 'Jupiter' }, theme: { 'zh-TW': '寬厚格局、豐盛擴張、仁慈領袖與貴人運', en: 'Expansive generosity, grace & executive abundance' } },
  { num: 5, zh: '5 嚴厲 Geburah', en: '5 · Geburah (Strength)', hebrew: 'גבורה', pillar: 'Severity', planet: { 'zh-TW': '火星 Mars', en: 'Mars' }, theme: { 'zh-TW': '果斷界線、正義裁決、精準破除冗餘', en: 'Decisive courage, clean boundaries & catalytic power' } },
  { num: 6, zh: '6 美麗 Tiphareth', en: '6 · Tiphareth (Beauty)', hebrew: 'תפארת', pillar: 'Equilibrium', planet: { 'zh-TW': '太陽 Sun', en: 'Sun' }, theme: { 'zh-TW': '生命之樹心臟！平衡和諧、核心天命與自我綻放', en: 'Heart of the Tree—solar harmony, wholeness & radiance' } },
  { num: 7, zh: '7 勝利 Netzach', en: '7 · Netzach (Victory)', hebrew: 'נצח', pillar: 'Mercy', planet: { 'zh-TW': '金星 Venus', en: 'Venus' }, theme: { 'zh-TW': '藝術熱情、人緣魅力與情感感召的勝利', en: 'Artistic passion, magnetism & heartfelt endurance' } },
  { num: 8, zh: '8 榮耀 Hod', en: '8 · Hod (Splendor)', hebrew: 'הוד', pillar: 'Severity', planet: { 'zh-TW': '水星 Mercury', en: 'Mercury' }, theme: { 'zh-TW': '精密智識、語言溝通、商業算法與專業名望', en: 'Sharp intellect, communication, craft & precision' } },
  { num: 9, zh: '9 基礎 Yesod', en: '9 · Yesod (Foundation)', hebrew: 'יסוד', pillar: 'Equilibrium', planet: { 'zh-TW': '月亮 Moon', en: 'Moon' }, theme: { 'zh-TW': '潛意識樞紐、夢境直覺與能量落地前的顯化橋樑', en: 'Subconscious bridge, imagination & energetic foundation' } },
  { num: 10, zh: '10 王國 Malkuth', en: '10 · Malkuth (Kingdom)', hebrew: 'מלכות', pillar: 'Equilibrium', planet: { 'zh-TW': '地球 Earth', en: 'Earth' }, theme: { 'zh-TW': '物質顯化成果、實體資產、身體力行的最終落實', en: 'Tangible manifestation, grounded wealth & earthly mastery' } },
];

export function calculateKabbalah(astro: AstrologyResult, num: NumerologyResult): KabbalahResult {
  // Map Life Path + strong natal planetary houses/elements onto 10 Sephiroth activations (40..98)
  const act: Record<number, number> = { 1: 58, 2: 60, 3: 62, 4: 64, 5: 60, 6: 72, 7: 64, 8: 64, 9: 66, 10: 62 };
  const lpBase = num.lifePath > 9 ? (num.lifePath === 11 ? 2 : num.lifePath === 22 ? 4 : 6) : num.lifePath;
  act[lpBase] += 24;
  act[6] += astro.elementsBalance.Fire * 3;
  act[4] += astro.elementsBalance.Fire * 2 + astro.elementsBalance.Air * 2;
  act[3] += astro.elementsBalance.Earth * 3;
  act[8] += astro.elementsBalance.Air * 3;
  act[9] += astro.elementsBalance.Water * 3;
  act[7] += astro.elementsBalance.Water * 2 + astro.elementsBalance.Fire * 2;
  act[10] += astro.elementsBalance.Earth * 3;

  for (let i = 1; i <= 10; i++) act[i] = Math.min(98, Math.max(42, Math.round(act[i])));

  const domNum = Object.entries(act).sort((a, b) => b[1] - a[1])[0][0];
  const dom = SEPHIROTH[Number(domNum) - 1];

  const mercy = Math.round((act[2] + act[4] + act[7]) / 3);
  const severity = Math.round((act[3] + act[5] + act[8]) / 3);
  const equilibrium = Math.round((act[1] + act[6] + act[9] + act[10]) / 4);

  const soulPath: BilingualText =
    mercy > severity + 5
      ? { 'zh-TW': '慈悲柱（擴張與創造）偏旺：天賦在於開創與包容，修煉平衡點是加強「嚴厲柱（結構紀律與邊界）」。', en: 'Pillar of Mercy leads: natural expansion & warmth; balance by anchoring Pillar of Severity discipline.' }
      : severity > mercy + 5
      ? { 'zh-TW': '嚴厲柱（結構與邏輯）偏旺：思維與執行力極強，修煉平衡點是打開「慈悲柱（彈性與信任流動）」。', en: 'Pillar of Severity leads: strong structure & logic; balance by welcoming Pillar of Mercy ease.' }
      : { 'zh-TW': '中庸溫和柱居中平衡：具備「生命之樹中軸」罕見的定力，能將高維靈感直接貫穿落實於現實王國（Malkuth）。', en: 'Middle Pillar Equilibrium dominates: rare central alignment channeling vision straight into earthly results.' };

  return {
    dominantSephirah: {
      number: dom.num,
      name: { 'zh-TW': dom.zh, en: dom.en },
      hebrew: dom.hebrew,
      pillar: dom.pillar,
      planet: dom.planet,
      theme: dom.theme,
    },
    pillarScores: { Mercy: mercy, Severity: severity, Equilibrium: equilibrium },
    soulPath,
    sephirothActivation: act,
    summary: {
      'zh-TW': `卡巴拉生命之樹主宰質點為「${dom.zh}（${dom.hebrew}）」：${dom.theme['zh-TW']}。三柱能量：慈悲 ${mercy} / 平衡 ${equilibrium} / 嚴厲 ${severity}。`,
      en: `Kabbalah Tree of Life centers on ${dom.en} (${dom.hebrew}): ${dom.theme.en}. Pillars — Mercy ${mercy} / Equilibrium ${equilibrium} / Severity ${severity}.`,
    },
  };
}

// =========================================================================
// 18. 占星骰子 (AstroDice — Planet × Zodiac Sign × House)
// =========================================================================
const DICE_PLANETS: { symbol: string; zh: string; en: string; mZh: string; mEn: string }[] = [
  { symbol: '☉', zh: '太陽', en: 'Sun', mZh: '核心焦點、自信展現與主導權', mEn: 'Core focus, visibility & leadership' },
  { symbol: '☽', zh: '月亮', en: 'Moon', mZh: '內在感受、安全感與直覺回應', mEn: 'Emotional truth, intuition & nurturing' },
  { symbol: '☿', zh: '水星', en: 'Mercury', mZh: '溝通談判、合約資訊與靈活思考', mEn: 'Dialogue, contracts & clever analysis' },
  { symbol: '♀', zh: '金星', en: 'Venus', mZh: '吸引力、合作共贏、金錢與美感', mEn: 'Harmony, attraction, value & grace' },
  { symbol: '♂', zh: '火星', en: 'Mars', mZh: '果斷行動、競爭突破與執行魄力', mEn: 'Decisive action, courage & momentum' },
  { symbol: '♃', zh: '木星', en: 'Jupiter', mZh: '幸運擴張、貴人放大與宏觀機遇', mEn: 'Expansion, luck, mentors & optimism' },
  { symbol: '♄', zh: '土星', en: 'Saturn', mZh: '務實結構、長期承諾與紀律考驗', mEn: 'Discipline, structure & enduring mastery' },
  { symbol: '♅', zh: '天王星', en: 'Uranus', mZh: '意外驚喜、跳脫框架與創新突破', mEn: 'Breakthrough, innovation & sudden shift' },
  { symbol: '♆', zh: '海王星', en: 'Neptune', mZh: '藝術靈感、直覺夢想，留意細節求實', mEn: 'Inspiration, imagination (verify facts)' },
  { symbol: '♇', zh: '冥王星', en: 'Pluto', mZh: '深度蛻變、掌握核心資源與重構翻盤', mEn: 'Deep transformation & strategic leverage' },
  { symbol: '☊', zh: '北交點', en: 'North Node', mZh: '未來成長方向、勇敢跨出舒適圈', mEn: 'Growth trajectory & destiny step forward' },
  { symbol: '☋', zh: '南交點', en: 'South Node', mZh: '過往經驗沉澱、釋放不再適合的慣性', mEn: 'Past mastery & releasing outdated habits' },
];
const DICE_SIGNS: { symbol: string; zh: string; en: string; sZh: string; sEn: string }[] = [
  { symbol: '♈', zh: '牡羊座', en: 'Aries', sZh: '直接果決、搶佔先機', sEn: 'boldly, directly & first to act' },
  { symbol: '♉', zh: '金牛座', en: 'Taurus', sZh: '穩紮穩打、重實際價值', sEn: 'steadily with tangible quality' },
  { symbol: '♊', zh: '雙子座', en: 'Gemini', sZh: '多元溝通、靈活多線並行', sEn: 'through versatile dialogue & agility' },
  { symbol: '♋', zh: '巨蟹座', en: 'Cancer', sZh: '溫和守護、以信任建立連結', sEn: 'with empathy, trust & protective care' },
  { symbol: '♌', zh: '獅子座', en: 'Leo', sZh: '大方自信、展現創意光芒', sEn: 'confidently with generous creativity' },
  { symbol: '♍', zh: '處女座', en: 'Virgo', sZh: '精益求精、重視細節與流程', sEn: 'meticulously through craft & analysis' },
  { symbol: '♎', zh: '天秤座', en: 'Libra', sZh: '平衡雙贏、以優雅外交協商', sEn: 'diplomatically seeking fair balance' },
  { symbol: '♏', zh: '天蠍座', en: 'Scorpio', sZh: '深度專注、直擊核心底牌', sEn: 'with deep focus & strategic intensity' },
  { symbol: '♐', zh: '射手座', en: 'Sagittarius', sZh: '宏觀樂觀、跨界放眼遠方', sEn: 'expansively with big-picture optimism' },
  { symbol: '♑', zh: '摩羯座', en: 'Capricorn', sZh: '長遠佈局、務實攀登高峰', sEn: 'strategically with executive endurance' },
  { symbol: '♒', zh: '水瓶座', en: 'Aquarius', sZh: '前衛原創、善用科技與社群', sEn: 'unconventionally via innovation & networks' },
  { symbol: '♓', zh: '雙魚座', en: 'Pisces', sZh: '順流共情、傾聽靈感與直覺', sEn: 'intuitively with creative compassion' },
];
const DICE_HOUSES: BilingualText[] = [
  { 'zh-TW': '第1宮（自我定位與個人主動）', en: '1st House (Self & Personal Initiative)' },
  { 'zh-TW': '第2宮（個人收入、現金與定價）', en: '2nd House (Income, Cashflow & Value)' },
  { 'zh-TW': '第3宮（溝通、短途、學習與文案）', en: '3rd House (Communication & Learning)' },
  { 'zh-TW': '第4宮（家庭、房產與內在根基）', en: '4th House (Home, Property & Roots)' },
  { 'zh-TW': '第5宮（原創作品、戀愛與投資亮點）', en: '5th House (Creativity, Romance & Joy)' },
  { 'zh-TW': '第6宮（日常工作、團隊SOP與健康）', en: '6th House (Daily Craft, Systems & Health)' },
  { 'zh-TW': '第7宮（伴侶、商業合夥與客戶簽約）', en: '7th House (Partnerships & Contracts)' },
  { 'zh-TW': '第8宮（合資資本、稅務與深層轉化）', en: '8th House (Shared Resources & Alchemy)' },
  { 'zh-TW': '第9宮（海外跨國、出版與高階進修）', en: '9th House (Global Reach & Higher Wisdom)' },
  { 'zh-TW': '第10宮（事業成就、聲望與社會高位）', en: '10th House (Career Pinnacle & Reputation)' },
  { 'zh-TW': '第11宮（社群貴人、科技平台與願景）', en: '11th House (Networks, Allies & Future Goals)' },
  { 'zh-TW': '第12宮（幕後運籌、休養與潛意識洞察）', en: '12th House (Behind-the-Scenes & Retreat)' },
];

export function rollAstroDiceCrypto(): AstroDiceInput {
  const buf = new Uint32Array(3);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < 3; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }
  return {
    planetIdx: buf[0] % 12,
    signIdx: buf[1] % 12,
    houseNum: (buf[2] % 12) + 1,
  };
}

export function calculateAstroDice(input: AstroDiceInput | undefined, seedKey: string): AstroDiceResult {
  let pick: AstroDiceInput;
  if (input) {
    pick = input;
  } else {
    let h = 1315423911;
    for (let i = 0; i < seedKey.length; i++) h ^= (h << 5) + seedKey.charCodeAt(i) + (h >> 2);
    const u = h >>> 0;
    pick = { planetIdx: u % 12, signIdx: (u >>> 6) % 12, houseNum: ((u >>> 12) % 12) + 1 };
  }
  const p = DICE_PLANETS[pick.planetIdx % 12];
  const s = DICE_SIGNS[pick.signIdx % 12];
  const h = DICE_HOUSES[(pick.houseNum - 1 + 12) % 12];

  return {
    planet: { name: { 'zh-TW': p.zh, en: p.en }, symbol: p.symbol, meaning: { 'zh-TW': p.mZh, en: p.mEn } },
    sign: { name: { 'zh-TW': s.zh, en: s.en }, symbol: s.symbol, style: { 'zh-TW': s.sZh, en: s.sEn } },
    house: { number: pick.houseNum, area: h },
    combinedOracle: {
      'zh-TW': `占星骰子顯示「${p.symbol}${p.zh} × ${s.symbol}${s.zh} × 第${pick.houseNum}宮」：請在「${h['zh-TW']}」領域，以「${s.sZh}」的方式運用「${p.mZh}」，將最快打開眼前局面。`,
      en: `AstroDice casts ${p.symbol} ${p.en} in ${s.symbol} ${s.en} (${h.en}): apply ${p.mEn} ${s.sEn} within your ${h.en} for optimal results.`,
    },
  };
}
