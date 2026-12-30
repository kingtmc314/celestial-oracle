import { BilingualText, GeneKeySphere, GeneKeysResult, HumanDesignResult } from '../types';

// All 64 Gene Keys: [ShadowZh, ShadowEn, GiftZh, GiftEn, SiddhiZh, SiddhiEn]
const GENE_KEYS_64: Record<number, [string, string, string, string, string, string]> = {
  1: ['熵化沉滯', 'Entropy', '新鮮創造', 'Freshness', '純粹之美', 'Beauty'],
  2: ['迷失方向', 'Dislocation', '精準導向', 'Orientation', '合一豐盛', 'Unity'],
  3: ['混亂無序', 'Chaos', '原創革新', 'Innovation', '赤子純真', 'Innocence'],
  4: ['無法容忍', 'Intolerance', '深刻理解', 'Understanding', '寬恕慈悲', 'Forgiveness'],
  5: ['缺乏耐心', 'Impatience', '自然耐心', 'Patience', '超越時間', 'Timelessness'],
  6: ['衝突對立', 'Conflict', '外交調和', 'Diplomacy', '和平寧靜', 'Peace'],
  7: ['分裂割裂', 'Division', '智慧引導', 'Guidance', '美德典範', 'Virtue'],
  8: ['平庸從眾', 'Mediocrity', '獨特風格', 'Style', '極致優雅', 'Exquisiteness'],
  9: ['慣性停滯', 'Inertia', '專注決心', 'Determination', '無敵定力', 'Invincibility'],
  10: ['自我執著', 'Self-Obsession', '自然本色', 'Naturalness', '純粹存在', 'Being'],
  11: ['模糊晦暗', 'Obscurity', '宏大理想', 'Idealism', '宇宙之光', 'Light'],
  12: ['虛榮封閉', 'Vanity', '敏銳辨識', 'Discrimination', '純淨無瑕', 'Purity'],
  13: ['紛爭不和', 'Discord', '洞察傾聽', 'Discernment', '深層同理', 'Empathy'],
  14: ['妥協委屈', 'Compromise', '專業勝任', 'Competence', '豐盛恩典', 'Bounteousness'],
  15: ['枯燥乏味', 'Dullness', '強大磁場', 'Magnetism', '百花齊放', 'Florescence'],
  16: ['冷漠無感', 'Indifference', '多才全能', 'Versatility', '大師精熟', 'Mastery'],
  17: ['主觀成見', 'Opinion', '深遠洞見', 'Far-Sightedness', '全知清明', 'Omniscience'],
  18: ['挑剔批判', 'Judgement', '完整校準', 'Integrity', '圓滿完美', 'Perfection'],
  19: ['過度依附', 'Co-Dependence', '高敏覺察', 'Sensitivity', '奉獻合一', 'Sacrifice'],
  20: ['浮躁淺表', 'Superficiality', '自信當下', 'Self-Assurance', '臨在覺醒', 'Presence'],
  21: ['過度控制', 'Control', '從容權威', 'Authority', '無畏勇毅', 'Valour'],
  22: ['失格羞愧', 'Dishonour', '雍容優雅', 'Graciousness', '神聖恩寵', 'Grace'],
  23: ['過度複雜', 'Complexity', '化繁為簡', 'Simplicity', '洞見精髓', 'Quintessence'],
  24: ['思維成癮', 'Addiction', '靈感發明', 'Invention', '靜默真理', 'Silence'],
  25: ['收縮緊繃', 'Constriction', '敞開接納', 'Acceptance', '宇宙大愛', 'Universal Love'],
  26: ['傲慢操弄', 'Pride', '巧妙策藝', 'Artfulness', '無形大成', 'Invisibility'],
  27: ['自私匱乏', 'Selfishness', '利他滋養', 'Altruism', '無私奉獻', 'Selflessness'],
  28: ['無意義感', 'Purposelessness', '全情投入', 'Totality', '不朽精神', 'Immortality'],
  29: ['半途而廢', 'Half-Heartedness', '全心承諾', 'Commitment', '純粹奉獻', 'Devotion'],
  30: ['過度渴望', 'Desire', '輕盈自在', 'Lightness', '狂喜綻放', 'Rapture'],
  31: ['傲慢主導', 'Arrogance', '啟發領導', 'Leadership', '謙遜王者', 'Humility'],
  32: ['恐懼失敗', 'Failure', '遠見守護', 'Preservation', '敬畏傳承', 'Veneration'],
  33: ['遺忘沉溺', 'Forgetting', '正念覺察', 'Mindfulness', '終極啟示', 'Revelation'],
  34: ['蠻力消耗', 'Force', '強大生命力', 'Strength', '莊嚴威儀', 'Majesty'],
  35: ['貪求刺激', 'Hunger', '冒險探索', 'Adventure', '無限可能', 'Boundlessness'],
  36: ['情緒動盪', 'Turbulence', '人道慈悲', 'Humanity', '大慈大悲', 'Compassion'],
  37: ['脆弱依賴', 'Weakness', '平等互信', 'Equality', '溫柔守護', 'Tenderness'],
  38: ['無謂抗爭', 'Struggle', '堅毅耐力', 'Perseverance', '無上榮耀', 'Honour'],
  39: ['挑釁摩擦', 'Provocation', '靈活活力', 'Dynamism', '徹底解放', 'Liberation'],
  40: ['耗竭孤單', 'Exhaustion', '堅定意志', 'Resolve', '神聖意志', 'Divine Will'],
  41: ['虛幻空想', 'Fantasy', '前瞻預見', 'Anticipation', '原初流溢', 'Emanation'],
  42: ['過度期待', 'Expectation', '超然放下', 'Detachment', '喜慶圓滿', 'Celebration'],
  43: ['聽不進諫', 'Deafness', '洞見突破', 'Insight', '靈光頓悟', 'Epiphany'],
  44: ['干預多疑', 'Interference', '高效團隊', 'Teamwork', '同頻共治', 'Synarchy'],
  45: ['支配壟斷', 'Dominance', '資源綜效', 'Synergy', '共享共榮', 'Communion'],
  46: ['過度嚴肅', 'Seriousness', '喜悅享受', 'Delight', '身心狂喜', 'Ecstasy'],
  47: ['心智壓迫', 'Oppression', '鍊金轉化', 'Transmutation', '化蛹成光', 'Transfiguration'],
  48: ['深層匱乏', 'Inadequacy', '深厚資源力', 'Resourcefulness', '源泉智慧', 'Wisdom'],
  49: ['過度反應', 'Reaction', '革新躍遷', 'Revolution', '徹底重生', 'Rebirth'],
  50: ['價值腐化', 'Corruption', '和諧平衡', 'Equilibrium', '宇宙和聲', 'Harmony'],
  51: ['情緒震盪', 'Agitation', '無畏倡議', 'Initiative', '瞬間覺醒', 'Awakening'],
  52: ['緊繃壓力', 'Stress', '沉著克制', 'Restraint', '深沉靜定', 'Stillness'],
  53: ['急躁未熟', 'Immaturity', '擴張起點', 'Expansion', '豐沛超越', 'Superabundance'],
  54: ['貪婪焦慮', 'Greed', '高遠志向', 'Aspiration', '層級飛升', 'Ascension'],
  55: ['受害心態', 'Victimisation', '靈魂自由', 'Freedom', '絕對自由', 'Freedom'],
  56: ['分心迷失', 'Distraction', '豐潤滋養', 'Enrichment', '沉醉喜悅', 'Intoxication'],
  57: ['不安焦慮', 'Unease', '敏銳直覺', 'Intuition', '絕對清晰', 'Clarity'],
  58: ['不滿挑剔', 'Dissatisfaction', '源源活力', 'Vitality', '純粹極樂', 'Bliss'],
  59: ['防備虛偽', 'Dishonesty', '深度親密', 'Intimacy', '透明無礙', 'Transparency'],
  60: ['自我設限', 'Limitation', '務實創新', 'Realism', '宇宙秩序', 'Justice'],
  61: ['精神內耗', 'Psychosis', '高頻靈感', 'Inspiration', '神聖真理', 'Sanctity'],
  62: ['執著細節', 'Intellect', '精準表達', 'Precision', '無瑕完滿', 'Impeccability'],
  63: ['過度懷疑', 'Doubt', '深度探索', 'Inquiry', '本源真理', 'Truth'],
  64: ['思緒混亂', 'Confusion', '豐富想像', 'Imagination', '大徹大悟', 'Illumination'],
};

function makeSphere(
  sphere: BilingualText,
  sequence: GeneKeySphere['sequence'],
  gate: number,
  line: number
): GeneKeySphere {
  const row = GENE_KEYS_64[gate] || GENE_KEYS_64[1];
  return {
    sphere,
    sequence,
    gate,
    line,
    shadow: { 'zh-TW': row[0], en: row[1] },
    gift: { 'zh-TW': row[2], en: row[3] },
    siddhi: { 'zh-TW': row[4], en: row[5] },
  };
}

export function calculateGeneKeys(hd: HumanDesignResult): GeneKeysResult {
  const findAct = (list: HumanDesignResult['personalityActivations'], planet: string) =>
    list.find((a) => a.planet === planet) || list[0];

  const pSun = findAct(hd.personalityActivations, 'Sun');
  const pEarth = findAct(hd.personalityActivations, 'Earth');
  const dSun = findAct(hd.designActivations, 'Sun');
  const dEarth = findAct(hd.designActivations, 'Earth');
  const dMars = findAct(hd.designActivations, 'Mars');
  const pVenus = findAct(hd.personalityActivations, 'Venus');
  const pJupiter = findAct(hd.personalityActivations, 'Jupiter');

  const spheres: GeneKeySphere[] = [
    // Activation Sequence (啟動序列)
    makeSphere({ 'zh-TW': '人生志業 Life’s Work', en: 'Life’s Work' }, 'Activation', pSun.gate, pSun.line),
    makeSphere({ 'zh-TW': '演化成長 Evolution', en: 'Evolution' }, 'Activation', pEarth.gate, pEarth.line),
    makeSphere({ 'zh-TW': '身心光芒 Radiance', en: 'Radiance' }, 'Activation', dSun.gate, dSun.line),
    makeSphere({ 'zh-TW': '生命目的 Purpose', en: 'Purpose' }, 'Activation', dEarth.gate, dEarth.line),
    // Venus Sequence (金星序列)
    makeSphere({ 'zh-TW': '情感吸引 Attraction', en: 'Attraction' }, 'Venus', pVenus.gate, pVenus.line),
    makeSphere({ 'zh-TW': '核心天命 Vocation / Core', en: 'Vocation / Core Wound' }, 'Venus', dMars.gate, dMars.line),
    // Pearl Sequence (珍珠序列)
    makeSphere({ 'zh-TW': '豐盛珍珠 Pearl (繁榮顯化)', en: 'The Pearl (Prosperity)' }, 'Pearl', pJupiter.gate, pJupiter.line),
  ];

  const lw = spheres[0];
  const pearl = spheres[6];

  return {
    spheres,
    summary: {
      'zh-TW': `你的基因天命核心：人生志業為第 ${lw.gate}.${lw.line} 號基因鎖鑰（由陰影「${lw.shadow['zh-TW']}」轉化為天賦「${lw.gift['zh-TW']}」，高頻本質為「${lw.siddhi['zh-TW']}」）；珍珠繁榮密碼為第 ${pearl.gate}.${pearl.line} 號（天賦「${pearl.gift['zh-TW']}」），當你活出此高頻狀態時財富與影響力自然對齊。`,
      en: `Your Gene Keys Hologenetic Profile centers on Life’s Work Key ${lw.gate}.${lw.line} (transmuting ${lw.shadow.en} into the Gift of ${lw.gift.en} and Siddhi of ${lw.siddhi.en}), with your Prosperity Pearl in Key ${pearl.gate}.${pearl.line} (Gift of ${pearl.gift.en}).`,
    },
  };
}
