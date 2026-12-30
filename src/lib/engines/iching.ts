import { BilingualText, HexagramInfo, IChingResult } from '../types';

interface TrigramDef {
  binary: string; // bottom-to-top 3 bits
  zh: string;
  en: string;
  nature: BilingualText;
  element: string;
}

const TRIGRAMS: Record<string, TrigramDef> = {
  '111': { binary: '111', zh: '乾', en: 'Qian (Heaven)', nature: { 'zh-TW': '天・剛健創始', en: 'Heaven · Creative Force' }, element: 'Metal' },
  '000': { binary: '000', zh: '坤', en: 'Kun (Earth)', nature: { 'zh-TW': '地・厚德載物', en: 'Earth · Receptive Devotion' }, element: 'Earth' },
  '100': { binary: '100', zh: '震', en: 'Zhen (Thunder)', nature: { 'zh-TW': '雷・震動啟動', en: 'Thunder · Arousing Initiative' }, element: 'Wood' },
  '010': { binary: '010', zh: '坎', en: 'Kan (Water)', nature: { 'zh-TW': '水・險中求通', en: 'Water · Profound Depth' }, element: 'Water' },
  '001': { binary: '001', zh: '艮', en: 'Gen (Mountain)', nature: { 'zh-TW': '山・止靜蓄勢', en: 'Mountain · Stillness' }, element: 'Earth' },
  '011': { binary: '011', zh: '巽', en: 'Xun (Wind)', nature: { 'zh-TW': '風・滲透順入', en: 'Wind · Gentle Penetration' }, element: 'Wood' },
  '101': { binary: '101', zh: '離', en: 'Li (Fire)', nature: { 'zh-TW': '火・光明附麗', en: 'Fire · Radiant Clarity' }, element: 'Fire' },
  '110': { binary: '110', zh: '兌', en: 'Dui (Lake)', nature: { 'zh-TW': '澤・喜悅溝通', en: 'Lake · Joyous Exchange' }, element: 'Metal' },
};

// Complete 64 King Wen Hexagrams keyed by 6-bit binary string (bottom line 1 -> top line 6)
// Format: [number, binary, nameZh, nameEn, judgmentZh, judgmentEn, imageZh, imageEn, tone]
const HEXAGRAM_TABLE: [
  number,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  HexagramInfo['fortuneTone']
][] = [
  [1, '111111', '乾為天', 'The Creative (Qian)', '元亨利貞，自強不息。大展鴻圖之象。', 'Sublime success through perseverance and initiative.', '天行健，君子以自強不息。', 'Act with tireless creative leadership.', 'auspicious'],
  [2, '000000', '坤為地', 'The Receptive (Kun)', '厚德載物，順勢承接，先迷後得主。', 'Nurturing receptivity; lead by supporting and timing.', '地勢坤，君子以厚德載物。', 'Sustain growth through quiet devotion and adaptability.', 'auspicious'],
  [3, '100010', '水雷屯', 'Difficulty at the Beginning (Zhun)', '萬事起頭難，宜建侯立基，勿輕進。', 'Initial birth pains; build allies and structure first.', '雲雷屯，君子以經綸。', 'Organize the chaos patiently before scaling.', 'cautious'],
  [4, '010001', '山水蒙', 'Youthful Folly (Meng)', '啟蒙求師，以謙虛好學破除迷霧。', 'Seek wise counsel and clarify blind spots.', '山下出泉，君子以果行育德。', 'Disciplined learning turns uncertainty into clarity.', 'balanced'],
  [5, '111010', '水天需', 'Waiting (Xu)', '時機未熟，蓄積實力，待時而動必吉。', 'Strategic waiting with full preparation brings success.', '雲上於天，君子以飲食宴樂。', 'Nourish yourself calmly while timing ripens.', 'balanced'],
  [6, '010111', '天水訟', 'Conflict (Song)', '爭訟宜和不宜終，中道調解為上策。', 'Avoid protracted disputes; seek fair mediation early.', '天與水違行，君子以作事謀始。', 'Verify agreements carefully at the very start.', 'cautious'],
  [7, '010000', '地水師', 'The Army (Shi)', '嚴明紀律，統整團隊方能克敵制勝。', 'Disciplined strategy and mature leadership prevail.', '地中有水，君子以容民畜眾。', 'Unite resources under clear, ethical command.', 'balanced'],
  [8, '000010', '水地比', 'Holding Together (Bi)', '親比結盟，擇善而從，團結致勝。', 'Harmonious alliance; commit early to trustworthy partners.', '地上有水，先王以建萬國親諸侯。', 'Build genuine community and loyal reciprocity.', 'auspicious'],
  [9, '111011', '風天小畜', 'Small Taming (Xiao Chu)', '密雲不雨，小步積累，細節決定成敗。', 'Dense clouds, not yet rain—accumulate small wins patiently.', '風行天上，君子以懿文德。', 'Refine craft and temperament while power gathers.', 'balanced'],
  [10, '110111', '天澤履', 'Treading (Lu)', '履虎尾不咥人，以禮節與沉穩化險為夷。', 'Tread carefully beside power; poise brings safe passage.', '上天下澤，君子以辨上下定民志。', 'Honor boundaries and clear conduct.', 'balanced'],
  [11, '111000', '地天泰', 'Peace (Tai)', '天地交泰，小往大來，萬事亨通之大吉卦。', 'Heaven and Earth unite; prosperity flows naturally.', '天地交，后以財成天地之道。', 'Capitalize on harmony to lock in long-term gains.', 'auspicious'],
  [12, '000111', '天地否', 'Standstill (Pi)', '內外暫阻，守正蓄銳，靜待否極泰來。', 'Temporary blockage; conserve energy and avoid forcing.', '天地不交，君子以儉德避難。', 'Maintain integrity and wait for the cycle to turn.', 'cautious'],
  [13, '101111', '天火同人', 'Fellowship (Tong Ren)', '志同道合，公開坦誠，跨界合作大吉。', 'Open fellowship around a shared ideal multiplies impact.', '天與火，君子以類族辨物。', 'Align with peers who share your core mission.', 'auspicious'],
  [14, '111101', '火天大有', 'Great Possession (Da You)', '日中天象，豐盛盈滿，謙沖守德長保富貴。', 'Abundant wealth and clarity; steward prosperity humbly.', '火在天上，君子以遏惡揚善。', 'Channel abundance toward noble, lasting outcomes.', 'auspicious'],
  [15, '001000', '地山謙', 'Modesty (Qian)', '謙受益、滿招損，六爻皆吉的長勝之道。', 'True humility attracts lasting respect and protection.', '地中有山，君子以裒多益寡。', 'Stay grounded even at the height of skill.', 'auspicious'],
  [16, '000100', '雷地豫', 'Enthusiasm (Yu)', '順勢激昂，利建侯行師，切忌安逸鬆懈。', 'Inspiring momentum mobilizes others; stay grounded.', '雷出地奮，先王以作樂崇德。', 'Harness enthusiasm with foresight and preparation.', 'auspicious'],
  [17, '100110', '澤雷隨', 'Following (Sui)', '隨時順勢，靈活應變，順應時代潮流。', 'Adapt fluidly to changing conditions without rigidity.', '澤中有雷，君子以嚮晦入宴息。', 'Follow authentic resonance and honor rest cycles.', 'balanced'],
  [18, '011001', '山風蠱', 'Work on the Decayed (Gu)', '整頓積弊，先甲三日後甲三日，革故鼎新。', 'Repair inherited flaws thoroughly to restore vitality.', '山下有風，君子以振民育德。', 'Address root causes decisively before moving on.', 'transformative'],
  [19, '110000', '地澤臨', 'Approach (Lin)', '陽氣漸長，把握黃金上升期，未雨綢繆。', 'Rising influence and opportunity; act before cycles peak.', '澤上有地，君子以教思無窮。', 'Lead with warmth and prepare for future shifts.', 'auspicious'],
  [20, '000011', '風地觀', 'Contemplation (Guan)', '退步宏觀審視，洞悉全局後再下決策。', 'Step back to observe the bigger pattern clearly.', '風行地上，先王以省方觀民設教。', 'Clarity of perspective outweighs rushed action.', 'balanced'],
  [21, '100101', '火雷噬嗑', 'Biting Through (Shi He)', '果斷咬合破除障礙，明斷是非。', 'Cut decisively through obstacles blocking progress.', '雷電噬嗑，先王以明罰敕法。', 'Establish crisp rules and remove ambiguity.', 'transformative'],
  [22, '101001', '山火賁', 'Grace (Bi)', '文質彬彬，注重呈現美感但不流於浮華。', 'Refined aesthetics enhance substance; keep essentials real.', '山下有火，君子以明庶政無敢折獄。', 'Polish presentation without sacrificing truth.', 'balanced'],
  [23, '000001', '山地剝', 'Splitting Apart (Bo)', '舊局剝落，宜守不宜攻，保留核心根基。', 'Outdated structures erode; stay still and protect roots.', '山附於地，上以厚下安宅。', 'Do not cling to decaying forms; prepare for renewal.', 'cautious'],
  [24, '100000', '地雷復', 'Return (Fu)', '一陽來復，谷底反彈，全新生機悄然展開。', 'The turning point arrives; gentle renewal begins.', '雷在地中，先王以至日閉關。', 'Protect the tender new spark before overexerting.', 'auspicious'],
  [25, '100111', '天雷無妄', 'Innocence (Wu Wang)', '回歸赤誠本心，不作非分之想則順遂。', 'Act from authentic integrity free of ulterior schemes.', '天下雷行，先王以茂對時育萬物。', 'Align with natural truth rather than forced ambition.', 'balanced'],
  [26, '111001', '山天大畜', 'Great Taming (Da Chu)', '厚積薄發，儲備龐大資源以待大用。', 'Accumulate deep strength and wisdom for major endeavors.', '天在山中，君子以多識前言往行。', 'Study mastery and store capital before launching.', 'auspicious'],
  [27, '100001', '山雷頤', 'Nourishment (Yi)', '慎言語、節飲食，滋養身心與能量來源。', 'Watch what you consume and speak; cultivate true nourishment.', '山下有雷，君子以慎言語節飲食。', 'Quality inputs determine the quality of your destiny.', 'balanced'],
  [28, '011110', '澤風大過', 'Preponderance of the Great (Da Guo)', '棟樑承重，非常時期須果斷創新突圍。', 'Extraordinary load requires bold structural courage.', '澤滅木，君子以獨立不懼。', 'Stand resolute and reinforce weak supports quickly.', 'transformative'],
  [29, '010010', '坎為水', 'The Abysmal (Kan)', '習坎重險，維心亨通，以恆常心穿越考驗。', 'Navigate deep waters with steady nerve and sincerity.', '水洊至，君子以常德行習教事。', 'Flow continuously around obstacles rather than panicking.', 'cautious'],
  [30, '101101', '離為火', 'The Clinging (Li)', '光明照耀，依附正道與核心專業而發光。', 'Radiant intelligence; anchor your brilliance to steady values.', '明兩作，大人以繼明照於四方。', 'Illuminate clearly without burning out.', 'auspicious'],
  [31, '001110', '澤山咸', 'Influence (Xian)', '感應相通，人際與情感契合度極佳。', 'Magnetic attraction and heartfelt resonance.', '山上有澤，君子以虛受人。', 'Keep an open, receptive heart to attract true allies.', 'auspicious'],
  [32, '011100', '雷風恆', 'Duration (Heng)', '持之以恆，在變動中守住不變核心原則。', 'Enduring constancy turns steady effort into mastery.', '雷風恆，君子以立不易方。', 'Commit to sustainable habits over quick thrills.', 'auspicious'],
  [33, '001111', '天山遁', 'Retreat (Dun)', '以退為進，識時務者暫避鋒芒保實力。', 'Strategic retreat preserves leverage and sovereignty.', '天下有山，君子以遠小人。', 'Withdraw gracefully from unproductive battles.', 'cautious'],
  [34, '111100', '雷天大壯', 'Great Power (Da Zhuang)', '氣勢如虹，力量強大但須守正不蠻幹。', 'Peak power and momentum—channel strength with restraint.', '雷在天上，君子以非禮弗履。', 'Pair bold power with disciplined ethics.', 'auspicious'],
  [35, '000101', '火地晉', 'Progress (Jin)', '明出地上，步步高升，才華獲得賞識。', 'Swift visible advancement; gifts earn recognition.', '明出地上，君子以自昭明德。', 'Step forward confidently and illuminate your value.', 'auspicious'],
  [36, '101000', '地火明夷', 'Darkening of the Light (Ming Yi)', '韜光養晦，內明外柔，在低谷中守護火種。', 'Conceal brilliance temporarily during adverse conditions.', '明入地中，君子以蒞眾用晦而明。', 'Stay discreet, preserve inner clarity, outlast the night.', 'cautious'],
  [37, '101011', '風火家人', 'The Family (Jia Ren)', '齊家治內，內部秩序穩定則外部自成。', 'Strengthen your inner circle and home base first.', '風自火出，君子以言有物而行有恆。', 'Let speech have substance and conduct remain consistent.', 'auspicious'],
  [38, '110101', '火澤睽', 'Opposition (Kui)', '求同存異，小事可成，尊重視角差異。', 'Creative divergence—find common ground in smaller steps.', '上火下澤，君子以同而異。', 'Turn contrasting viewpoints into complementary strengths.', 'balanced'],
  [39, '001010', '水山蹇', 'Obstruction (Jian)', '前路暫阻，反身修德並尋求貴人助力。', 'Temporary obstacle ahead; turn inward and enlist wise help.', '山上有水，君子以反身修德。', 'Pause, learn from resistance, and choose a wiser route.', 'cautious'],
  [40, '010100', '雷水解', 'Deliverance (Xie)', '雷雨解凍，壓力解除，迅速回歸常軌。', 'Tension breaks and relief arrives; move swiftly to settle.', '雷雨作，君子以赦過宥罪。', 'Release old grievances and seize the fresh opening.', 'auspicious'],
  [41, '110001', '山澤損', 'Decrease (Sun)', '減法智慧，捨去冗餘反而增益核心能量。', 'Intentional simplification enriches what truly matters.', '山下有澤，君子以懲忿窒欲。', 'Trim excess commitments to regain clarity and power.', 'balanced'],
  [42, '100011', '風雷益', 'Increase (Yi)', '風雷助長，資源倍增，利有攸往大吉。', 'Accelerating growth and generosity; act boldly now.', '風雷益，君子以見善則遷。', 'Reinvest momentum into bold, beneficial expansion.', 'auspicious'],
  [43, '111110', '澤天夬', 'Breakthrough (Guai)', '決斷果敢，公開透明地清除最後阻礙。', 'Decisive breakthrough—address issues openly without harshness.', '澤上於天，君子以施祿及下。', 'Speak truth cleanly and share the fruits of resolution.', 'transformative'],
  [44, '011111', '天風姤', 'Coming to Meet (Gou)', '意外邂逅與突發變數，保持清醒界線。', 'Sudden encounter or temptation; discern before committing.', '天下有風，后以施命誥四方。', 'Notice subtle early signals before they grow unruly.', 'cautious'],
  [45, '000110', '澤地萃', 'Gathering Together (Cui)', '群賢畢至，凝聚人脈與資本成大事。', 'Magnetizing people and resources around a shared center.', '澤上於地，君子以除戎器戒不虞。', 'Unite stakeholders while preparing for contingencies.', 'auspicious'],
  [46, '011000', '地風升', 'Pushing Upward (Sheng)', '積小成高，穩步向上，見大人得提攜。', 'Organic, unstoppable upward growth through steady effort.', '地中生木，君子以順德積小以高大。', 'Keep climbing steadily; mentors support sincere progress.', 'auspicious'],
  [47, '010110', '澤水困', 'Oppression (Kun)', '處困不失其志，少言多行以實力破局。', 'Resource squeeze tests character; actions speak louder than words.', '澤無水，君子以致命遂志。', 'Stay true to core convictions until the tide turns.', 'cautious'],
  [48, '011010', '水風井', 'The Well (Jing)', '深耕不可替代的核心能力，源泉不竭。', 'Tap deep, inexhaustible inner skill and shared wisdom.', '木上有水，君子以勞民勸相。', 'Maintain your foundations so your well always nourishes.', 'auspicious'],
  [49, '101110', '澤火革', 'Revolution (Ge)', '順天應人，徹底升級轉型，時機成熟必勝。', 'Fundamental transformation; upgrade outdated systems decisively.', '澤中有火，君子以治曆明時。', 'Time major reinvention precisely and win trust.', 'transformative'],
  [50, '011101', '火風鼎', 'The Cauldron (Ding)', '鼎新煉金，文化與事業登峰造極之大吉象。', 'Supreme refinement, nourishment, and prestigious success.', '木上有火，君子以正位凝命。', 'Align your posture and consolidate your higher calling.', 'auspicious'],
  [51, '100100', '震為雷', 'The Arousing (Zhen)', '突發震撼帶來覺醒，臨危不亂終得笑言。', 'Sudden shock awakens clarity; composure brings renewal.', '洊雷震，君子以恐懼修省。', 'Use surprises to sharpen awareness rather than fear.', 'transformative'],
  [52, '001001', '艮為山', 'Keeping Still (Gen)', '當止則止，靜心定念，不為外界雜訊動搖。', 'Centered stillness brings clarity; know when to stop.', '兼山艮，君子以思不出其位。', 'Quiet the mind and focus strictly on the present task.', 'balanced'],
  [53, '001011', '風山漸', 'Development (Jian)', '循序漸進，如鴻雁排雲，長遠穩健大吉。', 'Gradual, graceful progress builds unshakable success.', '山上有木，君子以居賢德善俗。', 'Honor every step; enduring structures grow layer by layer.', 'auspicious'],
  [54, '110100', '雷澤歸妹', 'The Marrying Maiden (Gui Mei)', '切忌衝動承諾，認清主從與長遠後果。', 'Avoid impulsive alliances; inspect long-term dynamics first.', '澤上有雷，君子以永終知敝。', 'Look to the ending before entering any new arrangement.', 'cautious'],
  [55, '101100', '雷火豐', 'Abundance (Feng)', '豐盛高峰，如日中天，乘勢決斷勿憂。', 'Peak brilliance and abundance—act decisively at noon.', '雷電皆至，君子以折獄致刑。', 'Make full use of peak momentum with sharp judgment.', 'auspicious'],
  [56, '001101', '火山旅', 'The Wanderer (Lu)', '客旅在外，低調謙和、靈活適應新環境。', 'Transition or travel phase; stay adaptable and tactful.', '山上有火，君子以明慎用刑而不留獄。', 'Travel light, read local cues, and avoid stubbornness.', 'balanced'],
  [57, '011011', '巽為風', 'The Gentle (Xun)', '柔韌滲透，持續微調影響力深遠。', 'Gentle persistence penetrates deeper than brute force.', '隨風巽，君子以申命行事。', 'Communicate clearly and apply consistent subtle leverage.', 'balanced'],
  [58, '110110', '兌為澤', 'The Joyous (Dui)', '欣悅交流，以真誠魅力與合作打開局面。', 'Open joy, dialogue, and mutual encouragement unlock doors.', '麗澤兌，君子以朋友講習。', 'Share ideas warmly with kindred peers and partners.', 'auspicious'],
  [59, '010011', '風水渙', 'Dispersion (Huan)', '渙散冰釋，化解僵局與執念，重聚人心。', 'Dissolve rigidity and ego barriers to restore flow.', '風行水上，先王以享于帝立廟。', 'Rally around a larger shared purpose.', 'transformative'],
  [60, '110010', '水澤節', 'Limitation (Jie)', '甘節有度，建立健康邊界反而帶來自由。', 'Wise structure and healthy limits sustain long-term vitality.', '澤上有水，君子以制數度議德行。', 'Design clear budgets of time and energy without austerity.', 'balanced'],
  [61, '110011', '風澤中孚', 'Inner Truth (Zhong Fu)', '誠信感天，發自內心的真誠能跨越一切隔閡。', 'Authentic inner truth inspires deep trust and breakthroughs.', '澤上有風，君子以議獄緩死。', 'Lead with transparent sincerity—it reaches even skeptics.', 'auspicious'],
  [62, '001100', '雷山小過', 'Small Exceeding (Xiao Guo)', '專注細節與務實小步，不宜好高騖遠。', 'Excel in meticulous details rather than grand gambles.', '山上有雷，君子以行過乎恭。', 'Stay humble, careful, and attentive to small specifics.', 'balanced'],
  [63, '101010', '水火既濟', 'After Completion (Ji Ji)', '水火交融、功成圓滿，居安思危守成最要。', 'Harmony achieved—stay vigilant so success endures.', '水在火上，君子以思患而預防之。', 'Consolidate gains and safeguard against complacency.', 'auspicious'],
  [64, '010101', '火水未濟', 'Before Completion (Wei Ji)', '臨門一腳、潛力無窮，審慎完成最後關鍵。', 'Threshold of completion—infinite potential demands careful focus.', '火在水上，君子以慎辨物居方。', 'Sort every element into its right place before the final leap.', 'transformative'],
];

const HEX_BY_BINARY = new Map<string, HexagramInfo>();
for (const row of HEXAGRAM_TABLE) {
  const [number, binary, nameZh, nameEn, jZh, jEn, iZh, iEn, fortuneTone] = row;
  const lower = TRIGRAMS[binary.slice(0, 3)];
  const upper = TRIGRAMS[binary.slice(3, 6)];
  HEX_BY_BINARY.set(binary, {
    number,
    binary,
    nameZh,
    nameEn,
    upperTrigram: { 'zh-TW': `${upper.zh}（${upper.nature['zh-TW']}）`, en: `${upper.en}` },
    lowerTrigram: { 'zh-TW': `${lower.zh}（${lower.nature['zh-TW']}）`, en: `${lower.en}` },
    judgment: { 'zh-TW': jZh, en: jEn },
    image: { 'zh-TW': iZh, en: iEn },
    element: lower.element,
    fortuneTone,
  });
}

//先天八卦序 (Pre-Heaven Bagua order for Plum Blossom 梅花易數: 1乾 2兌 3離 4震 5巽 6坎 7艮 8坤)
const XIANTIAN_BIN = ['111', '110', '101', '100', '011', '010', '001', '000'];

export function tossIChingCoinsCrypto(): number[] {
  const out: number[] = [];
  const buf = new Uint8Array(18);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  for (let line = 0; line < 6; line++) {
    // 3 coins: tails = 2, heads = 3 -> sum is 6, 7, 8, or 9 (classic probability 1:3:3:1)
    let sum = 0;
    for (let c = 0; c < 3; c++) {
      sum += buf[line * 3 + c] % 2 === 0 ? 2 : 3;
    }
    out.push(sum);
  }
  return out;
}

export function calculateIChing(
  coinsInput: number[] | undefined,
  trueSolarDate: Date,
  seedOffset = 0
): IChingResult {
  let method: 'coins' | 'meihua' = 'coins';
  let lines: number[];

  if (coinsInput && coinsInput.length === 6 && coinsInput.every((v) => v >= 6 && v <= 9)) {
    method = 'coins';
    lines = [...coinsInput];
  } else {
    // Classic Plum Blossom Numerology (梅花易數時間起卦法) using exact True Solar Time
    method = 'meihua';
    const y = trueSolarDate.getUTCFullYear();
    const m = trueSolarDate.getUTCMonth() + 1;
    const d = trueSolarDate.getUTCDate();
    const hBranch = Math.floor(((trueSolarDate.getUTCHours() + 1) % 24) / 2) + 1; // 1..12 時辰序
    const yBranch = ((y - 4) % 12) + 1;

    const upperNum = ((yBranch + m + d + seedOffset - 1) % 8);
    const lowerNum = ((yBranch + m + d + hBranch + seedOffset - 1) % 8);
    const movingLine = ((yBranch + m + d + hBranch + seedOffset - 1) % 6) + 1; // 1..6

    const bin = XIANTIAN_BIN[lowerNum] + XIANTIAN_BIN[upperNum];
    lines = bin.split('').map((bit, idx) => {
      const isMoving = idx + 1 === movingLine;
      if (bit === '1') return isMoving ? 9 : 7;
      return isMoving ? 6 : 8;
    });
  }

  const primaryBinary = lines.map((v) => (v === 7 || v === 9 ? '1' : '0')).join('');
  const changingLines: number[] = [];
  const relatingBinary = lines
    .map((v, idx) => {
      if (v === 9) {
        changingLines.push(idx + 1);
        return '0';
      }
      if (v === 6) {
        changingLines.push(idx + 1);
        return '1';
      }
      return v === 7 ? '1' : '0';
    })
    .join('');

  // Nuclear Hexagram (互卦): lines 2,3,4 (lower) + lines 3,4,5 (upper)
  const nuclearBinary =
    primaryBinary[1] +
    primaryBinary[2] +
    primaryBinary[3] +
    primaryBinary[2] +
    primaryBinary[3] +
    primaryBinary[4];

  const primary = HEX_BY_BINARY.get(primaryBinary)!;
  const nuclear = HEX_BY_BINARY.get(nuclearBinary)!;
  const relating = changingLines.length > 0 ? HEX_BY_BINARY.get(relatingBinary)! : null;

  // Ti-Yong (體用生剋) Five-Element relationship between upper & lower trigrams
  const lowerTri = TRIGRAMS[primaryBinary.slice(0, 3)];
  const upperTri = TRIGRAMS[primaryBinary.slice(3, 6)];
  const genMap: Record<string, string> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
  const ctrlMap: Record<string, string> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
  const tiIsLower = changingLines.length === 0 || changingLines[0] > 3;
  const tiEl = tiIsLower ? lowerTri.element : upperTri.element;
  const yongEl = tiIsLower ? upperTri.element : lowerTri.element;
  const elZh: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

  let tiYongAnalysis: BilingualText;
  if (yongEl === tiEl) {
    tiYongAnalysis = {
      'zh-TW': `體用比和（體卦${elZh[tiEl]} × 用卦${elZh[yongEl]}）：內外同氣相求、阻力極小，屬於順理成章、合作順遂的上佳格局。`,
      en: `Ti-Yong Harmony (Body ${tiEl} = Application ${yongEl}): Minimal resistance—aligned conditions support effortless progress.`,
    };
  } else if (genMap[yongEl] === tiEl) {
    tiYongAnalysis = {
      'zh-TW': `用生體（用卦${elZh[yongEl]}生旺體卦${elZh[tiEl]}・大吉）：外部環境與貴人主動為你輸血加持，事半功倍、宜順勢進取。`,
      en: `Application Generates Body (${yongEl} feeds ${tiEl} · Highly Auspicious): External circumstances and allies actively nourish your objective.`,
    };
  } else if (ctrlMap[tiEl] === yongEl) {
    tiYongAnalysis = {
      'zh-TW': `體剋用（體卦${elZh[tiEl]}掌控用卦${elZh[yongEl]}・中吉）：主導權掌握在你手中，雖須投入主動心力與資源，但終能克成目標。`,
      en: `Body Controls Application (${tiEl} masters ${yongEl} · Favorable): Leverage rests with you; disciplined effort achieves clear victory.`,
    };
  } else if (genMap[tiEl] === yongEl) {
    tiYongAnalysis = {
      'zh-TW': `體生用（體卦${elZh[tiEl]}洩氣於用卦${elZh[yongEl]}）：代表需要先行付出成本、心力或時間鋪路，建議設定停損與回報檢核點。`,
      en: `Body Feeds Application (${tiEl} expends into ${yongEl}): Requires upfront investment of time or resources; guard against over-giving.`,
    };
  } else {
    tiYongAnalysis = {
      'zh-TW': `用剋體（用卦${elZh[yongEl]}制約體卦${elZh[tiEl]}・審慎）：外在條件暫時施壓或變數較多，宜以退為進、等待時機轉化後再重手投入。`,
      en: `Application Constrains Body (${yongEl} checks ${tiEl} · Caution): External resistance is high—conserve leverage and wait for timing to soften.`,
    };
  }

  const lineStageZh: Record<number, string> = {
    1: '初爻（潛伏萌芽期）：事情剛起步、根基未穩，重在打好底子與低調觀察。',
    2: '二爻（居中得位期）：正處關鍵執行與遇見貴人合作的黃金中段，宜務實深耕。',
    3: '三爻（轉折壓力期）：處於內外卦交界，變數與競爭較大，須戒慎警覺方能突圍。',
    4: '四爻（躍升試水期）：即將進入更高層級舞台，進退皆可，端看策略精準度。',
    5: '五爻（尊位顯化期）：核心決策與成就高峰位置，大格局行動可獲最大槓桿回報。',
    6: '上爻（物極轉化期）：舊階段即將圓滿或過盛反轉，宜收割成果、切忌貪進。',
  };
  const lineStageEn: Record<number, string> = {
    1: 'Line 1 (Seed Phase): Early foundation—observe quietly and secure roots before scaling.',
    2: 'Line 2 (Centered Execution): Harmonious operational sweet spot—collaborate and build steadily.',
    3: 'Line 3 (Threshold Transition): High-friction pivot between inner & outer—stay vigilant to break through.',
    4: 'Line 4 (Ascent Probe): Entering a larger arena—measure timing precisely before committing.',
    5: 'Line 5 (Sovereign Peak): Prime leadership & manifestation position—bold ethical action multiplies impact.',
    6: 'Line 6 (Culmination / Reversal): Cycle reaching saturation—harvest gains gracefully and avoid overreaching.',
  };

  const movingLineGuidance: BilingualText =
    changingLines.length > 0
      ? {
          'zh-TW': `動爻落於第 ${changingLines.join('、')} 爻：${lineStageZh[changingLines[0]]} 透過「互卦（${nuclear.nameZh}）」的內在醞釀，局勢將逐步轉化為「變卦（${relating?.nameZh}）」。`,
          en: `Changing Line(s) ${changingLines.join(', ')}: ${lineStageEn[changingLines[0]]} Passing through Nuclear Hexagram (${nuclear.nameEn}), dynamics evolve into ${relating?.nameEn}.`,
        }
      : {
          'zh-TW': `此為六爻皆靜之「靜卦」，代表現階段局勢穩定、無劇烈突變，專注貫徹本卦「${primary.nameZh}」的卦辭與象傳（${primary.image['zh-TW']}）即可。`,
          en: `Static hexagram (no changing lines): conditions remain consistent—focus purely on embodying ${primary.nameEn} (${primary.image.en}).`,
        };

  return {
    method,
    lines,
    changingLines,
    primary,
    nuclear,
    relating,
    tiYongAnalysis,
    movingLineGuidance,
    summary: {
      'zh-TW': `${method === 'coins' ? '六爻銅錢起卦' : '梅花易數時空起卦'}得本卦第 ${primary.number} 卦「${primary.nameZh}」，互卦「${nuclear.nameZh}」${relating ? `，動爻第 ${changingLines.join('、')} 爻，化為變卦「${relating.nameZh}」` : '（靜卦無動爻）'}。卦辭啟示：${primary.judgment['zh-TW']}${relating ? ` 終局趨勢指向：${relating.judgment['zh-TW']}` : ''}`,
      en: `${method === 'coins' ? '3-Coin I Ching Cast' : 'Plum Blossom Time-Cast'} yields Hexagram #${primary.number} ${primary.nameEn} (Nuclear: ${nuclear.nameEn})${relating ? `, shifting via line(s) ${changingLines.join(', ')} into Hexagram #${relating.number} ${relating.nameEn}` : ' (static hexagram)'}. Guidance: ${primary.judgment.en}${relating ? ` Evolving trajectory: ${relating.judgment.en}` : ''}`,
    },
  };
}
