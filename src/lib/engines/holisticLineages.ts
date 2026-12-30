import {
  AngelOracleResult,
  AstrologyResult,
  BaZiResult,
  BilingualText,
  ChakraItem,
  ChakraResult,
  EnneagramAkashicResult,
  HumanDesignResult,
  MayanResult,
  NumerologyResult,
} from '../types';

// =========================================================================
// 22. 七大脈輪能量掃描 (7-Chakra Energy Balance Map)
// =========================================================================
export function calculateChakras(
  bazi: BaZiResult,
  hd: HumanDesignResult,
  stressLevel = 3
): ChakraResult {
  const def = new Set(hd.definedCenters);
  const el = bazi.fiveElements;
  const stressPenalty = Math.max(0, (stressLevel - 2) * 5);

  const clamp = (n: number) => Math.max(38, Math.min(97, Math.round(n)));

  const raw: {
    id: string;
    zh: string;
    en: string;
    sanskrit: string;
    colorHex: string;
    score: number;
    remedyZh: string;
    remedyEn: string;
  }[] = [
    {
      id: 'crown',
      zh: '頂輪（靈性洞察）',
      en: 'Crown Chakra',
      sanskrit: 'Sahasrara',
      colorHex: '#a855f7',
      score: clamp(64 + (def.has('Head') ? 16 : 4) + el.Water * 0.5 - stressPenalty * 0.4),
      remedyZh: '每日 10 分鐘靜坐觀息、減少資訊過載，連接高維清明直覺。',
      remedyEn: '10 min daily quiet stillness & reducing info overload clears higher clarity.',
    },
    {
      id: 'thirdEye',
      zh: '眉心輪（直覺遠見）',
      en: 'Third Eye Chakra',
      sanskrit: 'Ajna',
      colorHex: '#6366f1',
      score: clamp(66 + (def.has('Ajna') ? 16 : 5) + el.Water * 0.4 + el.Fire * 0.3 - stressPenalty * 0.5),
      remedyZh: '睡前放下螢幕、記錄夢境與靈感筆記，信任第一秒的直覺畫面。',
      remedyEn: 'Screen-free wind-down & dream/insight journaling sharpen inner vision.',
    },
    {
      id: 'throat',
      zh: '喉輪（真實表達）',
      en: 'Throat Chakra',
      sanskrit: 'Vishuddha',
      colorHex: '#38bdf8',
      score: clamp(62 + (def.has('Throat') ? 20 : 2) + el.Metal * 0.5 - stressPenalty * 0.4),
      remedyZh: '練習誠實溫和地說出內心界線，多透過寫作、語音或唱歌釋放喉輪。',
      remedyEn: 'Speak honest boundaries gently; write, sing, or voice-journal regularly.',
    },
    {
      id: 'heart',
      zh: '心輪（愛與自我接納）',
      en: 'Heart Chakra',
      sanskrit: 'Anahata',
      colorHex: '#10b981',
      score: clamp(64 + (def.has('G') ? 14 : 4) + (def.has('Heart') ? 8 : 0) + el.Wood * 0.5 - stressPenalty * 0.5),
      remedyZh: '多接觸綠色森林、練習開胸伸展與感恩日記，先滋養自己再付出。',
      remedyEn: 'Time in green nature, chest-opening stretches & self-compassion rituals.',
    },
    {
      id: 'solarPlexus',
      zh: '太陽神經叢（自信執行）',
      en: 'Solar Plexus Chakra',
      sanskrit: 'Manipura',
      colorHex: '#eab308',
      score: clamp(62 + (def.has('SolarPlexus') ? 15 : 4) + el.Fire * 0.5 + el.Earth * 0.3 - stressPenalty * 0.8),
      remedyZh: '透過規律核心訓練、曬早晨太陽與聚焦完成一件小目標重燃行動自信。',
      remedyEn: 'Morning sunlight, core strength & decisive micro-wins restore personal power.',
    },
    {
      id: 'sacral',
      zh: '臍輪（創造與生命熱情）',
      en: 'Sacral Chakra',
      sanskrit: 'Svadhisthana',
      colorHex: '#f97316',
      score: clamp(62 + (def.has('Sacral') ? 18 : 2) + el.Water * 0.4 + el.Wood * 0.3 - stressPenalty * 0.6),
      remedyZh: '安排不帶KPI的藝術享受、溫水泡澡與律動舞蹈，喚醒純粹愉悅感。',
      remedyEn: 'Schedule playful creative rituals, warm baths & fluid movement without KPIs.',
    },
    {
      id: 'root',
      zh: '海底輪（安全感與顯化落地）',
      en: 'Root Chakra',
      sanskrit: 'Muladhara',
      colorHex: '#ef4444',
      score: clamp(60 + (def.has('Root') ? 16 : 3) + el.Earth * 0.6 - stressPenalty * 0.9),
      remedyZh: '赤腳踩草地、下肢重訓、規律三餐與清晰財務儲備能瞬間穩固安全感。',
      remedyEn: 'Grounding walks, leg strength, nourishing meals & clear savings anchor stability.',
    },
  ];

  const chakras: ChakraItem[] = raw.map((c) => ({
    id: c.id,
    name: { 'zh-TW': c.zh, en: c.en },
    sanskrit: c.sanskrit,
    colorHex: c.colorHex,
    score: c.score,
    status:
      c.score >= 82
        ? { 'zh-TW': '高頻暢通（天賦優勢脈輪）', en: 'Radiant & Open' }
        : c.score >= 66
        ? { 'zh-TW': '平衡運作（穩健流暢）', en: 'Balanced Flow' }
        : { 'zh-TW': '易疲乏／需溫和滋養', en: 'Needs Grounding Care' },
    remedy: { 'zh-TW': c.remedyZh, en: c.remedyEn },
  }));

  const sorted = [...chakras].sort((a, b) => b.score - a.score);
  const dom = sorted[0];
  const low = sorted[sorted.length - 1];

  return {
    chakras,
    dominantChakra: dom.name,
    needsCareChakra: low.name,
    summary: {
      'zh-TW': `七大脈輪掃描顯示：最強能量中心為「${dom.name['zh-TW']}（${dom.score}分）」，目前最值得溫柔修復的是「${low.name['zh-TW']}（${low.score}分）」。建議練習：${low.remedy['zh-TW']}`,
      en: `7-Chakra Map highlights strongest vitality in ${dom.name.en} (${dom.score}/100) and calls for gentle nourishment in ${low.name.en} (${low.score}/100): ${low.remedy.en}`,
    },
  };
}

// =========================================================================
// 23. 九型人格 × 阿卡西靈魂原型 (Enneagram 1–9 & Akashic Soul Contract)
// =========================================================================
const ENNEAGRAM_9: Record<
  number,
  {
    name: BilingualText;
    desire: BilingualText;
    fear: BilingualText;
    growth: BilingualText;
    stress: BilingualText;
    akashic: BilingualText;
    contract: BilingualText;
    gift: BilingualText;
  }
> = {
  1: {
    name: { 'zh-TW': '1號 完美改革者 (The Reformer)', en: 'Type 1 · The Reformer' },
    desire: { 'zh-TW': '正直卓越、建立更美好的秩序標準', en: 'Integrity, excellence & meaningful order' },
    fear: { 'zh-TW': '出錯、不夠完善或背離道德準則', en: 'Being flawed, wrong, or compromised' },
    growth: { 'zh-TW': '整合向 7 號：學會輕鬆幽默、享受當下與彈性創意', en: 'Growth → Type 7: embrace playfulness, joy & flexible curiosity' },
    stress: { 'zh-TW': '壓力向 4 號：避免過度苛責自己而陷入憂鬱孤立', en: 'Stress → Type 4: soften harsh self-criticism and melancholy' },
    akashic: { 'zh-TW': '阿卡西「秩序建築師」靈魂原型', en: 'Akashic “Sacred Architect” Archetype' },
    contract: { 'zh-TW': '以溫柔慈悲取代嚴苛批判，示範「既卓越又自在」的生命典範。', en: 'Model excellence infused with grace rather than rigid perfectionism.' },
    gift: { 'zh-TW': '前世累積的高超工藝紀律與辨識真理之眼。', en: 'Deep innate craftsmanship and crystalline ethical discernment.' },
  },
  2: {
    name: { 'zh-TW': '2號 溫暖助人者 (The Helper)', en: 'Type 2 · The Helper' },
    desire: { 'zh-TW': '被深深愛著、連結人心並帶來實質溫暖', en: 'Genuine love, heartfelt connection & appreciation' },
    fear: { 'zh-TW': '不被需要或情感付出落空', en: 'Feeling unwanted or unappreciated' },
    growth: { 'zh-TW': '整合向 4 號：誠實看見並優先滋養自己的情感需求', en: 'Growth → Type 4: honor authentic personal needs and creative depth' },
    stress: { 'zh-TW': '壓力向 8 號：避免因過度付出未被回應而壓抑爆發控制欲', en: 'Stress → Type 8: watch resentment or controlling reactions when over-giving' },
    akashic: { 'zh-TW': '阿卡西「慈悲療癒者」靈魂原型', en: 'Akashic “Compassionate Healer” Archetype' },
    contract: { 'zh-TW': '學會無條件愛自己，從「討好式付出」昇華為「豐盛溢出的愛」。', en: 'Shift from self-sacrificing giving into abundant, sovereign compassion.' },
    gift: { 'zh-TW': '跨越語言的同理磁場與凝聚社群人心的魔力。', en: 'Magnetic emotional intelligence and natural community healing.' },
  },
  3: {
    name: { 'zh-TW': '3號 卓越成就者 (The Achiever)', en: 'Type 3 · The Achiever' },
    desire: { 'zh-TW': '創造有價值的成果並獲得高度肯定', en: 'Real excellence, impact & earned recognition' },
    fear: { 'zh-TW': '停滯平庸或失去價值感', en: 'Feeling worthless without external achievements' },
    growth: { 'zh-TW': '整合向 6 號：深度信任團隊合作、真實脆弱反而更贏得死忠盟友', en: 'Growth → Type 6: embrace loyal collaboration & authentic vulnerability' },
    stress: { 'zh-TW': '壓力向 9 號：防範長期高速衝刺後的麻木逃避與倦怠', en: 'Stress → Type 9: guard against sudden burnout and emotional numbing' },
    akashic: { 'zh-TW': '阿卡西「黃金顯化者」靈魂原型', en: 'Akashic “Golden Manifestor” Archetype' },
    contract: { 'zh-TW': '領悟「你的存在本身即具無限價值」，從追逐掌聲昇華為創造傳奇作品。', en: 'Lead from authentic essence rather than chasing external applause.' },
    gift: { 'zh-TW': '超群目標顯化力、形象美學與激勵眾人的舞台光環。', en: 'Exceptional execution velocity and inspiring leadership aura.' },
  },
  4: {
    name: { 'zh-TW': '4號 獨特美學家 (The Individualist)', en: 'Type 4 · The Individualist' },
    desire: { 'zh-TW': '活出獨一無二的真實靈魂與深度意義', en: 'Authentic uniqueness, depth & creative meaning' },
    fear: { 'zh-TW': '失去自我特色或流於平庸淺薄', en: 'Having no distinct identity or deeper purpose' },
    growth: { 'zh-TW': '整合向 1 號：以穩健紀律與結構將豐沛靈感雕琢成傳世傑作', en: 'Growth → Type 1: pair deep artistry with structured daily discipline' },
    stress: { 'zh-TW': '壓力向 2 號：避免因渴望被理解而過度情緒依附', en: 'Stress → Type 2: avoid clinging for external emotional rescue' },
    akashic: { 'zh-TW': '阿卡西「靈魂煉金藝術家」靈魂原型', en: 'Akashic “Soul Alchemist” Archetype' },
    contract: { 'zh-TW': '將細膩的情感與審美轉化為能療癒集體意識的創作與品牌。', en: 'Transmute emotional depth into timeless art and cultural meaning.' },
    gift: { 'zh-TW': '超越潮流的頂級美感洞察與直指靈魂的表達力。', en: 'Rare aesthetic intuition and deeply moving originality.' },
  },
  5: {
    name: { 'zh-TW': '5號 深邃智者 (The Investigator)', en: 'Type 5 · The Investigator' },
    desire: { 'zh-TW': '洞悉萬物底層規律、擁有獨立智慧與掌控感', en: 'Deep mastery, clarity & self-sufficient insight' },
    fear: { 'zh-TW': '資源被掏空、準備不足或被外界過度侵擾', en: 'Being overwhelmed, depleted, or intruded upon' },
    growth: { 'zh-TW': '整合向 8 號：大方走向台前主導實戰，把智慧化為現實權威與財富', en: 'Growth → Type 8: step boldly into executive action and real-world leadership' },
    stress: { 'zh-TW': '壓力向 7 號：避免焦慮時過度分散研究方向而遲遲不動手', en: 'Stress → Type 7: avoid scattering into endless research instead of acting' },
    akashic: { 'zh-TW': '阿卡西「星辰圖書館長」靈魂原型', en: 'Akashic “Keeper of Wisdom” Archetype' },
    contract: { 'zh-TW': '打破象牙塔邊界，把你獨到的高階洞見分享並轉化為造福眾人的系統。', en: 'Bridge brilliant inner research directly into impactful worldly systems.' },
    gift: { 'zh-TW': '極度冷靜的全局透視眼與跨領域結構解碼能力。', en: 'Razor-sharp systemic clarity and objective foresight.' },
  },
  6: {
    name: { 'zh-TW': '6號 忠誠守護者 (The Loyalist)', en: 'Type 6 · The Loyalist' },
    desire: { 'zh-TW': '穩固可靠的安全感、真理驗證與值得託付的盟友', en: 'Trustworthy security, loyalty & clarity' },
    fear: { 'zh-TW': '孤立無援或遭遇無法預期的風險', en: 'Lacking guidance or facing unmapped betrayal' },
    growth: { 'zh-TW': '整合向 9 號：放下過度災難推演，信任宇宙與自己內在的平靜定力', en: 'Growth → Type 9: relax hyper-vigilance into calm inner self-trust' },
    stress: { 'zh-TW': '壓力向 3 號：避免為求安全而過度迎合高壓競爭', en: 'Stress → Type 3: avoid frantic overwork driven by anxiety' },
    akashic: { 'zh-TW': '阿卡西「聖殿守護騎士」靈魂原型', en: 'Akashic “Guardian Sentinel” Archetype' },
    contract: { 'zh-TW': '從尋找外在保證轉向成為自己最堅固的靠山，用遠見風控守護團隊。', en: 'Discover unshakable inner authority and guide others safely through storms.' },
    gift: { 'zh-TW': '無人能敵的風險預警雷達、忠誠度與危機處理實力。', en: 'Peerless foresight, risk mastery, and steadfast alliance-building.' },
  },
  7: {
    name: { 'zh-TW': '7號 靈感探索者 (The Enthusiast)', en: 'Type 7 · The Enthusiast' },
    desire: { 'zh-TW': '無限自由、精彩體驗與高頻創意碰撞', en: 'Freedom, vibrant curiosity & joyful possibility' },
    fear: { 'zh-TW': '被僵化框架困住或陷入枯燥匱乏', en: 'Being trapped in limitation or pain' },
    growth: { 'zh-TW': '整合向 5 號：深化單點專注力，將龐大靈感沉澱為高門檻專業護城河', en: 'Growth → Type 5: anchor boundless ideas into deep, focused mastery' },
    stress: { 'zh-TW': '壓力向 1 號：防範受阻時變得急躁挑剔或自責', en: 'Stress → Type 1: notice rigid impatience when plans slow down' },
    akashic: { 'zh-TW': '阿卡西「跨界星際旅人」靈魂原型', en: 'Akashic “Cosmic Pioneer” Archetype' },
    contract: { 'zh-TW': '在熱愛自由的同時學會深耕承諾，將跨界靈感變現為巨大影響力。', en: 'Pair visionary freedom with focused completion to turn ideas into gold.' },
    gift: { 'zh-TW': '極強跨界聯想力、樂觀感染力與快速捕捉新趨勢的天賦。', en: 'Rapid synthesis, contagious optimism & early trend spotting.' },
  },
  8: {
    name: { 'zh-TW': '8號 領袖開拓者 (The Challenger)', en: 'Type 8 · The Challenger' },
    desire: { 'zh-TW': '完全自主掌控命運、保護所愛並建立宏大基業', en: 'Sovereignty, justice & fearless strength' },
    fear: { 'zh-TW': '受制於人或顯露脆弱遭到背叛', en: 'Being controlled, powerless, or betrayed' },
    growth: { 'zh-TW': '整合向 2 號：以溫厚仁慈與無私胸襟帶領眾人，成就王者級凝聚力', en: 'Growth → Type 2: pair immense strength with open-hearted generosity' },
    stress: { 'zh-TW': '壓力向 5 號：留意高壓時獨自退縮硬扛而不願求助', en: 'Stress → Type 5: avoid isolating yourself to shoulder everything alone' },
    akashic: { 'zh-TW': '阿卡西「天命開疆王者」靈魂原型', en: 'Akashic “Sovereign Trailblazer” Archetype' },
    contract: { 'zh-TW': '懂得「真正的強大是敢於溫柔」，以權力與資源造福更廣大的生態圈。', en: 'Wield bold power with compassionate stewardship to uplift whole ecosystems.' },
    gift: { 'zh-TW': '無懼風浪的決斷魄力、資源掌控力與保護他人的俠氣。', en: 'Unshakable courage, commercial command & fierce loyalty.' },
  },
  9: {
    name: { 'zh-TW': '9號 和諧整合者 (The Peacemaker)', en: 'Type 9 · The Peacemaker' },
    desire: { 'zh-TW': '內外圓融和諧、宏觀包容與平靜喜悅', en: 'Deep peace, unity & harmonious wholeness' },
    fear: { 'zh-TW': '關係撕裂衝突或失去內在平衡', en: 'Fragmentation, conflict, or disconnection' },
    growth: { 'zh-TW': '整合向 3 號：果斷站出來主張自身野心並持續推進核心目標', en: 'Growth → Type 3: claim your own bold goals and step actively into the spotlight' },
    stress: { 'zh-TW': '壓力向 6 號：避免優柔寡斷或陷入反覆猶豫拖延', en: 'Stress → Type 6: break hesitation with clear, small decisive actions' },
    akashic: { 'zh-TW': '阿卡西「萬象調和賢者」靈魂原型', en: 'Akashic “Master Harmonizer” Archetype' },
    contract: { 'zh-TW': '明白溫和不等於退讓，用你的宏大包容力整合多方勢力成就大局。', en: 'Discover that true peace requires your active voice and visionary presence.' },
    gift: { 'zh-TW': '罕見的跨派系整合力、療癒氣場與看見全景的智慧。', en: 'Uncommon diplomatic synthesis and calming executive presence.' },
  },
};

export function calculateEnneagramAkashic(
  num: NumerologyResult,
  astro: AstrologyResult,
  selfHint?: number
): EnneagramAkashicResult {
  const baseLP = num.lifePath > 9 ? (num.lifePath === 11 ? 2 : num.lifePath === 22 ? 8 : 9) : num.lifePath;
  const type = selfHint && selfHint >= 1 && selfHint <= 9 ? selfHint : baseLP;
  const moonMod = astro.planets[1].modality;
  const wingNum =
    moonMod === 'Cardinal'
      ? (type % 9) + 1
      : ((type - 2 + 9) % 9) + 1;

  const info = ENNEAGRAM_9[type] || ENNEAGRAM_9[5];
  const wing = `${type}w${wingNum}`;

  return {
    enneagramType: type,
    wing,
    typeName: info.name,
    coreDesire: info.desire,
    coreFear: info.fear,
    growthArrow: info.growth,
    stressArrow: info.stress,
    akashicArchetype: info.akashic,
    soulContract: info.contract,
    pastLifeGift: info.gift,
    summary: {
      'zh-TW': `九型人格定錨「${info.name['zh-TW']}（側翼 ${wing}）」，對應「${info.akashic['zh-TW']}」。今生靈魂契約：${info.contract['zh-TW']}`,
      en: `Enneagram ${info.name.en} (Wing ${wing}) paired with ${info.akashic.en}. Soul Contract: ${info.contract.en}`,
    },
  };
}

// =========================================================================
// 24. 天使數字與高頻共時神諭 (Angel Numbers & Synchronicity Oracle)
// =========================================================================
const ANGEL_NUMBERS: Record<
  string,
  { title: BilingualText; msg: BilingualText; aff: BilingualText }
> = {
  '111': { title: { 'zh-TW': '111 顯化啟動之門', en: '111 · Manifestation Portal' }, msg: { 'zh-TW': '你的意念正在高速顯化為現實！保持清晰正向聚焦，果斷踏出新章節第一步。', en: 'Your intentions are rapidly crystallizing—focus cleanly on what you desire and launch boldly.' }, aff: { 'zh-TW': '「我的每個清晰念頭，都在吸引最高品質的機會與貴人。」', en: '“Every clear intention I hold magnetizes aligned opportunities.”' } },
  '222': { title: { 'zh-TW': '222 神聖時機與和諧結盟', en: '222 · Divine Alignment & Partnership' }, msg: { 'zh-TW': '一切正在幕後精準對齊，保持信任與耐心，優質合作與情感和諧即將水到渠成。', en: 'Trust behind-the-scenes alignment; meaningful partnerships and harmony are locking into place.' }, aff: { 'zh-TW': '「我在最恰當的時機，遇見最同頻的盟友與資源。」', en: '“At the exact right moment, aligned allies and solutions arrive.”' } },
  '333': { title: { 'zh-TW': '333 創意綻放與揚升守護', en: '333 · Creative Expansion & Guidance' }, msg: { 'zh-TW': '宇宙與導師力量正全力支持你的創意表達，大方展現作品與真實聲音吧！', en: 'Creative inspiration is strongly supported—share your voice, art, and original vision openly.' }, aff: { 'zh-TW': '「我的真實表達自帶光芒，創造豐盛而愉悅的影響力。」', en: '“My authentic expression radiates clarity, joy, and impact.”' } },
  '444': { title: { 'zh-TW': '444 堅實守護與根基穩固', en: '444 · Grounded Protection & Foundation' }, msg: { 'zh-TW': '你正走在極為穩健正確的道路上，當下的每一分務實累積都在鑄造長遠護城河。', en: 'You are deeply protected and right on track—your steady discipline is building an unshakable base.' }, aff: { 'zh-TW': '「我腳踏實地、被穩固守護，一切努力都在複利成長。」', en: '“I am grounded, protected, and building enduring mastery.”' } },
  '555': { title: { 'zh-TW': '555 量子躍遷與好運轉折', en: '555 · Major Positive Breakthrough' }, msg: { 'zh-TW': '重大升級與正向變革正在發生！敞開擁抱新環境、新機會與層級跳升。', en: 'A pivotal upgrade is unfolding—embrace bold change, fresh horizons, and level-up momentum.' }, aff: { 'zh-TW': '「我優雅迎接每一次升級轉折，一切變化都帶我走向更高維度。」', en: '“I welcome positive change with agility and confidence.”' } },
  '666': { title: { 'zh-TW': '666 物質與靈性黃金再平衡', en: '666 · Material & Inner Rebalance' }, msg: { 'zh-TW': '溫柔提醒你放下過度焦慮與控制，回到內在平靜時，財富與關係反而更順流。', en: 'Release anxious over-control and restore inner calm—abundance flows smoothly from balance.' }, aff: { 'zh-TW': '「當我照顧好身心平衡，物質豐盛自然流向我。」', en: '“As I honor inner balance, sustainable abundance flows effortlessly.”' } },
  '777': { title: { 'zh-TW': '777 奇蹟共時與智慧豐收', en: '777 · Miraculous Synchronicity' }, msg: { 'zh-TW': '極高頻的幸運與靈性認證降臨！信任你的深層直覺，意想不到的好消息正在路上。', en: 'High-frequency grace and intuitive validation arrive—expect timely synchronicity and reward.' }, aff: { 'zh-TW': '「我信任內在智慧，奇蹟與好運持續在日常中為我展開。」', en: '“I trust my intuition and welcome luminous synchronicity.”' } },
  '888': { title: { 'zh-TW': '888 無限豐盛與財富顯化', en: '888 · Infinite Abundance & Harvest' }, msg: { 'zh-TW': '過去累積的專業與福報迎來強大物質收成！大方承接財富、權威與商業成功。', en: 'Your dedicated efforts enter abundant harvest—receive financial growth and authority boldly.' }, aff: { 'zh-TW': '「我值得並從容承接源源不絕的財富、成功與正能量。」', en: '“I receive compounding prosperity and success with poise.”' } },
  '999': { title: { 'zh-TW': '999 圓滿收官與高階使命開啟', en: '999 · Noble Completion & New Horizon' }, msg: { 'zh-TW': '一個重要階段已圓滿畢業，溫柔放下不再合身的舊篇章，迎接更宏大的天命舞台。', en: 'A major chapter reaches graceful completion—release what is finished to enter a higher calling.' }, aff: { 'zh-TW': '「我滿懷感恩完成舊階段，以輕盈姿態邁向更高使命。」', en: '“I release completed cycles with gratitude and step into my greater calling.”' } },
  '1111': { title: { 'zh-TW': '1111 靈魂覺醒雙倍星門', en: '1111 · Master Awakening Gateway' }, msg: { 'zh-TW': '極為稀有的高頻對齊時刻！你的直覺天線全開，請立即寫下年度最大願景並啟動第一步。', en: 'A rare master alignment portal opens—your intuition is crystal clear; declare your boldest vision now.' }, aff: { 'zh-TW': '「我與宇宙最高頻率完全對齊，活出最真實而豐盛的人生。」', en: '“I am fully aligned with my highest truth, purpose, and vitality.”' } },
};

export function calculateAngelOracle(
  num: NumerologyResult,
  mayan: MayanResult,
  targetYear: number
): AngelOracleResult {
  const keys = ['111', '222', '333', '444', '555', '666', '777', '888', '999'];
  const primaryNumber =
    num.masterNumbers.includes(11) || mayan.isGapDay
      ? '1111'
      : keys[(num.personalYear - 1 + 9) % 9];
  const secondaryNumber = keys[(num.lifePath - 1 + targetYear) % 9];
  const def = ANGEL_NUMBERS[primaryNumber] || ANGEL_NUMBERS['888'];

  return {
    primaryNumber,
    secondaryNumber,
    frequencyTitle: def.title,
    message: def.msg,
    affirmation: def.aff,
    summary: {
      'zh-TW': `專屬共時天使數字「${primaryNumber}（${def.title['zh-TW']}）」，輔助頻率「${secondaryNumber}」。高我肯定語：${def.aff['zh-TW']}`,
      en: `Primary Angel Frequency ${primaryNumber} (${def.title.en}), harmonic secondary ${secondaryNumber}. Affirmation: ${def.aff.en}`,
    },
  };
}
