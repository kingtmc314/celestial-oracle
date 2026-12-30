import { BilingualText, DrawnTarotInput, TarotCardReading, TarotResult } from '../types';

interface TarotDef {
  id: number;
  arcana: 'Major' | 'Minor';
  suit?: BilingualText;
  name: BilingualText;
  uprightKw: BilingualText;
  reversedKw: BilingualText;
  uprightText: BilingualText;
  reversedText: BilingualText;
  uprightScore: number; // -2 to +2
  reversedScore: number;
}

const MAJOR_ARCANA: Omit<TarotDef, 'arcana'>[] = [
  { id: 0, name: { 'zh-TW': '0 愚者', en: '0 · The Fool' }, uprightKw: { 'zh-TW': '新起點・赤子之心・無懼躍升', en: 'Fresh Leap · Open Potential · Trust' }, reversedKw: { 'zh-TW': '草率冒進・猶豫不決・欠缺準備', en: 'Recklessness · Hesitation · Unprepared' }, uprightText: { 'zh-TW': '全新週期開啟，放下過往預設，勇敢踏出創新第一步。', en: 'A fresh cycle opens; step bravely into unmapped opportunity.' }, reversedText: { 'zh-TW': '在做出重大冒險前先補足安全墊與風險評估。', en: 'Check the ground before leaping; shore up practical safeguards.' }, uprightScore: 2, reversedScore: -1 },
  { id: 1, name: { 'zh-TW': 'I 魔術師', en: 'I · The Magician' }, uprightKw: { 'zh-TW': '資源齊備・顯化力・主導權', en: 'Manifestation · Mastery · Resourcefulness' }, reversedKw: { 'zh-TW': '能量分散・猶豫自信・溝通落差', en: 'Scattered Focus · Self-Doubt · Misaligned Will' }, uprightText: { 'zh-TW': '你已具備實現目標的一切工具與才華，現在是主動出擊顯化的時刻。', en: 'Every tool you need is already on the table—channel focused willpower into action.' }, reversedText: { 'zh-TW': '收斂分散的戰線，聚焦單一核心目標並核實資訊透明度。', en: 'Consolidate scattered energy into one clear objective and verify clarity.' }, uprightScore: 2, reversedScore: -1 },
  { id: 2, name: { 'zh-TW': 'II 女祭司', en: 'II · The High Priestess' }, uprightKw: { 'zh-TW': '深層直覺・靜觀真相・隱藏智慧', en: 'Intuition · Inner Knowing · Sacred Pause' }, reversedKw: { 'zh-TW': '忽略直覺・資訊未明・過度理性', en: 'Ignored Intuition · Hidden Facts · Over-Analyzing' }, uprightText: { 'zh-TW': '答案已在潛意識中浮現，保持低調觀察，真相將自然水落石出。', en: 'Trust quiet inner perception; observe calmly before revealing your move.' }, reversedText: { 'zh-TW': '別只聽外界雜音，停下來傾聽身體與直覺的真實訊號。', en: 'Tune out external noise and uncover the detail being overlooked.' }, uprightScore: 1, reversedScore: 0 },
  { id: 3, name: { 'zh-TW': 'III 皇后', en: 'III · The Empress' }, uprightKw: { 'zh-TW': '豐盛滋養・創意開花・美感與福報', en: 'Abundance · Creation · Nurturing Growth' }, reversedKw: { 'zh-TW': '過度付出・創意停滯・忽略自我照顧', en: 'Creative Block · Over-Giving · Self-Neglect' }, uprightText: { 'zh-TW': '財富、關係與靈感正進入豐盈成長期，善用美感與包容磁吸資源。', en: 'Fertile abundance flows into craft, wealth, and relationships—nurture what grows.' }, reversedText: { 'zh-TW': '先把自己照顧好，讓身心恢復豐盛感，成果自然回流。', en: 'Replenish your own vitality before pouring more energy into others.' }, uprightScore: 2, reversedScore: 0 },
  { id: 4, name: { 'zh-TW': 'IV 皇帝', en: 'IV · The Emperor' }, uprightKw: { 'zh-TW': '結構秩序・權威定力・長期基業', en: 'Authority · Structure · Strategic Stability' }, reversedKw: { 'zh-TW': '過度控制・僵化執著・壓力過載', en: 'Rigidity · Control Friction · Over-Structure' }, uprightText: { 'zh-TW': '建立清晰制度、紀律與戰略邊界，將奠定無可動搖的長期優勢。', en: 'Establish clear architecture, discipline, and leadership to anchor lasting success.' }, reversedText: { 'zh-TW': '鬆開過度的掌控欲，留出彈性空間反而能提升執行效率。', en: 'Loosen rigid control—flexible leadership outperforms brute force here.' }, uprightScore: 2, reversedScore: -1 },
  { id: 5, name: { 'zh-TW': 'V 教皇', en: 'V · The Hierophant' }, uprightKw: { 'zh-TW': '名師傳承・制度認證・價值共鳴', en: 'Mentorship · Tradition · Trusted Institutions' }, reversedKw: { 'zh-TW': '突破舊規・獨立思考・非傳統路徑', en: 'Unconventional Path · Questioning Dogma' }, uprightText: { 'zh-TW': '向資深導師取經、取得專業認證或循正統體系合作，將帶來穩健回報。', en: 'Wise mentorship, proven frameworks, and shared ethics accelerate your path.' }, reversedText: { 'zh-TW': '舊規則已不再合身，大膽設計屬於自己的原創方法論。', en: 'Outgrown conventions need updating—trust your independent philosophy.' }, uprightScore: 1, reversedScore: 0 },
  { id: 6, name: { 'zh-TW': 'VI 戀人', en: 'VI · The Lovers' }, uprightKw: { 'zh-TW': '深度契合・價值選擇・雙向奔赴', en: 'Alignment · Heartfelt Choice · Partnership' }, reversedKw: { 'zh-TW': '選擇拉扯・價值失衡・溝通需對齊', en: 'Indecision · Misaligned Values · Inner Split' }, uprightText: { 'zh-TW': '關鍵聯盟或感情進入深度共鳴，請選擇與最高價值觀一致的道路。', en: 'Deep harmony in partnership or a pivotal choice—align fully with your core values.' }, reversedText: { 'zh-TW': '釐清內在真正的渴望，避免因迎合他人而做出委屈決定。', en: 'Resolve internal ambivalence before signing onto a commitment.' }, uprightScore: 2, reversedScore: -1 },
  { id: 7, name: { 'zh-TW': 'VII 戰車', en: 'VII · The Chariot' }, uprightKw: { 'zh-TW': '全力衝刺・意志致勝・突破疆界', en: 'Triumph · Focused Drive · Breakthrough' }, reversedKw: { 'zh-TW': '方向拉扯・急躁失控・宜先校準航向', en: 'Scattered Momentum · Impatience · Detour' }, uprightText: { 'zh-TW': '駕馭內在兩股力量朝單一目標全速推進，勝利屬於果斷執行者。', en: 'Harness opposing forces with discipline—focused velocity wins the prize.' }, reversedText: { 'zh-TW': '先放慢速度校準方向盤，確認目的地再重新加速。', en: 'Pause to realign your steering before pushing harder on the throttle.' }, uprightScore: 2, reversedScore: -1 },
  { id: 8, name: { 'zh-TW': 'VIII 力量', en: 'VIII · Strength' }, uprightKw: { 'zh-TW': '以柔克剛・內在定力・優雅掌控', en: 'Inner Courage · Gentle Mastery · Resilience' }, reversedKw: { 'zh-TW': '信心動搖・情緒疲乏・自我苛責', en: 'Self-Doubt · Energy Fatigue · Inner Critic' }, uprightText: { 'zh-TW': '無需硬碰硬，你溫厚而堅定的情緒定力足以馴服眼前最大挑戰。', en: 'Quiet compassion and calm persistence triumph far beyond aggression.' }, reversedText: { 'zh-TW': '停止過度自我批判，恢復睡眠與情緒穩定即能重拾掌控力。', en: 'Soften self-judgment and rebuild steady emotional endurance.' }, uprightScore: 2, reversedScore: 0 },
  { id: 9, name: { 'zh-TW': 'IX 隱者', en: 'IX · The Hermit' }, uprightKw: { 'zh-TW': '深度沉澱・獨立洞見・心燈指引', en: 'Wisdom · Solitude · Strategic Reflection' }, reversedKw: { 'zh-TW': '過度孤立・逃避互動・閉門造車', en: 'Excess Isolation · Over-Withdrawal' }, uprightText: { 'zh-TW': '暫別喧囂進行深度研究與思考，你將提煉出領先他人的獨到見解。', en: 'Intentional solitude illuminates strategic truth hidden in the noise.' }, reversedText: { 'zh-TW': '思考已經足夠，走出來與值得信任的夥伴交換視角。', en: 'Step back into dialogue; fresh outside feedback breaks the loop.' }, uprightScore: 1, reversedScore: 0 },
  { id: 10, name: { 'zh-TW': 'X 命運之輪', en: 'X · Wheel of Fortune' }, uprightKw: { 'zh-TW': '轉運契機・順風加速・命定轉折', en: 'Turning Point · Lucky Shift · Destiny Cycle' }, reversedKw: { 'zh-TW': '週期延遲・抗拒改變・舊循環重演', en: 'Temporary Delay · Resistance to Change' }, uprightText: { 'zh-TW': '命運齒輪正往有利方向轉動，順勢接住突如其來的黃金契機。', en: 'A favorable turning point accelerates—ride the rising wave boldly.' }, reversedText: { 'zh-TW': '別與大環境週期對抗，辨識重複模式並主動調整策略。', en: 'Adapt to shifting tides instead of forcing an expired cycle.' }, uprightScore: 2, reversedScore: 0 },
  { id: 11, name: { 'zh-TW': 'XI 正義', en: 'XI · Justice' }, uprightKw: { 'zh-TW': '公平裁決・契約清晰・因果回報', en: 'Fairness · Clarity · Balanced Karma' }, reversedKw: { 'zh-TW': '條件失衡・細節疏漏・主觀偏頗', en: 'Imbalance · Unclear Terms · Accountability Check' }, uprightText: { 'zh-TW': '過往的專業投入將獲得公正回報，合約與法務談判有利於理據充分者。', en: 'Objective truth prevails; fair agreements and past diligence pay off cleanly.' }, reversedText: { 'zh-TW': '務必逐字檢視合作條款與權責比例，不讓情緒左右判斷。', en: 'Audit every clause and restore equitable balance before committing.' }, uprightScore: 1, reversedScore: -1 },
  { id: 12, name: { 'zh-TW': 'XII 倒吊人', en: 'XII · The Hanged Man' }, uprightKw: { 'zh-TW': '換位覺醒・策略暫停・頓悟新局', en: 'New Perspective · Strategic Pause · Insight' }, reversedKw: { 'zh-TW': '無謂拖延・卡頓妥協・該行動了', en: 'Stagnation · Needless Sacrifice · Time to Move' }, uprightText: { 'zh-TW': '短暫停頓是為了翻轉視角，換一個完全不同的角度將看見破局捷徑。', en: 'Inverting your perspective unlocks an answer impossible to see head-on.' }, reversedText: { 'zh-TW': '等待期已結束，放下無效犧牲並開始實際推進。', en: 'End unproductive limbo—release the stall and take a decisive step.' }, uprightScore: 0, reversedScore: -1 },
  { id: 13, name: { 'zh-TW': 'XIII 死神', en: 'XIII · Death' }, uprightKw: { 'zh-TW': '徹底蛻變・告別舊局・鳳凰重生', en: 'Deep Transformation · Clean Ending · Rebirth' }, reversedKw: { 'zh-TW': '緊抓過去・拖延轉型・抗拒更新', en: 'Clinging to Old · Delayed Renewal' }, uprightText: { 'zh-TW': '一個舊章節已圓滿謝幕，果斷斷捨離將立刻騰出高維新生空間。', en: 'A decisive ending clears the slate for a far stronger rebirth.' }, reversedText: { 'zh-TW': '放手早已過時的模式，轉型陣痛會隨之迅速消散。', en: 'Release what has run its course so fresh vitality can enter.' }, uprightScore: 1, reversedScore: -1 },
  { id: 14, name: { 'zh-TW': 'XIV 節制', en: 'XIV · Temperance' }, uprightKw: { 'zh-TW': '黃金調和・跨界融合・身心療癒', en: 'Alchemy · Balance · Harmonious Integration' }, reversedKw: { 'zh-TW': '步調失衡・急於求成・過度極端', en: 'Imbalance · Extremes · Impatience' }, uprightText: { 'zh-TW': '將兩種不同領域或特質完美煉金融合，穩健節奏帶來長期複利。', en: 'Blend contrasting elements patiently—measured alchemy produces lasting excellence.' }, reversedText: { 'zh-TW': '調整作息與節奏，避免在過度拼命與徹底停擺之間擺盪。', en: 'Recalibrate pacing and avoid all-or-nothing swings.' }, uprightScore: 2, reversedScore: 0 },
  { id: 15, name: { 'zh-TW': 'XV 惡魔', en: 'XV · The Devil' }, uprightKw: { 'zh-TW': '強烈野心・物質誘惑・覺察束縛', en: 'Ambition · Attachment · Shadow Awareness' }, reversedKw: { 'zh-TW': '掙脫枷鎖・重獲自由・戒除內耗', en: 'Liberation · Breaking Chains · Reclamation' }, uprightText: { 'zh-TW': '檢視讓你產生執著或焦慮的契約、慾望與慣性，拿回自主選擇權。', en: 'Harness material drive consciously without surrendering your sovereignty.' }, reversedText: { 'zh-TW': '你正成功掙脫限制性信念或消耗性關係，重拾清醒自由。', en: 'You are breaking free from limiting habits or draining attachments.' }, uprightScore: -1, reversedScore: 1 },
  { id: 16, name: { 'zh-TW': 'XVI 高塔', en: 'XVI · The Tower' }, uprightKw: { 'zh-TW': '破舊立新・真相震醒・徹底重構', en: 'Sudden Awakening · Structural Reset · Truth' }, reversedKw: { 'zh-TW': '延緩變革・內部微震・主動改組降風險', en: 'Controlled Change · Avoiding Larger Disruption' }, uprightText: { 'zh-TW': '脆弱的舊框架被瞬間打破，雖有震撼卻徹底釋放你走向真實根基。', en: 'A sudden breakthrough shatters fragile illusions so you can build on bedrock.' }, reversedText: { 'zh-TW': '趁早主動進行內部改革，可將劇烈動盪化為平順升級。', en: 'Initiate proactive restructuring now to steer change smoothly.' }, uprightScore: -1, reversedScore: 0 },
  { id: 17, name: { 'zh-TW': 'XVII 星星', en: 'XVII · The Star' }, uprightKw: { 'zh-TW': '希望曙光・靈感泉湧・遠大願景', en: 'Hope · Inspiration · Guiding Clarity' }, reversedKw: { 'zh-TW': '暫時灰心・忘記初衷・需重燃信念', en: 'Discouragement · Dimmed Faith · Recharge' }, uprightText: { 'zh-TW': '清澈的幸運與療癒降臨，長期願景正在對齊，放心朝北極星前行。', en: 'Serene renewal and clear vision illuminate your path forward.' }, reversedText: { 'zh-TW': '別因短期疲憊低估自己的天賦，重新連結讓你發光的初心。', en: 'Reconnect with your deeper calling; faith restores momentum.' }, uprightScore: 2, reversedScore: 0 },
  { id: 18, name: { 'zh-TW': 'XVIII 月亮', en: 'XVIII · The Moon' }, uprightKw: { 'zh-TW': '潛意識訊號・迷霧探索・防範幻覺', en: 'Subconscious · Mystery · Discernment' }, reversedKw: { 'zh-TW': '迷霧散去・真相浮現・焦慮解除', en: 'Clarity Emerging · Illusions Clearing' }, uprightText: { 'zh-TW': '表面資訊尚未完全透明，多觀察直覺與細節，勿在迷霧中草率定案。', en: 'Not everything is visible yet; navigate carefully until full facts emerge.' }, reversedText: { 'zh-TW': '先前令人不安的疑團正在解開，清晰度快速回升。', en: 'Fog lifts rapidly and hidden variables become clear.' }, uprightScore: 0, reversedScore: 1 },
  { id: 19, name: { 'zh-TW': 'XIX 太陽', en: 'XIX · The Sun' }, uprightKw: { 'zh-TW': '輝煌成功・喜悅綻放・貴人顯化', en: 'Radiant Success · Joy · Peak Clarity' }, reversedKw: { 'zh-TW': '成果延遲・低調光芒・避免過度樂觀', en: 'Delayed Sunshine · Humble Confidence' }, uprightText: { 'zh-TW': '全牌組最光明的勝利能量！能見度、活力與成果全面開花。', en: 'Unmistakable vitality, clarity, and joyful success shine across your path.' }, reversedText: { 'zh-TW': '成功依然在路上，只需多一點務實細節打磨即可完整綻放。', en: 'Success remains assured—temper optimism with one final detail check.' }, uprightScore: 2, reversedScore: 1 },
  { id: 20, name: { 'zh-TW': 'XX 審判', en: 'XX · Judgement' }, uprightKw: { 'zh-TW': '靈魂召喚・層級躍升・關鍵覺醒', en: 'Awakening · Calling · Quantum Level-Up' }, reversedKw: { 'zh-TW': '自我懷疑・錯過號角・放下過去愧疚', en: 'Self-Doubt · Delaying the Call' }, uprightText: { 'zh-TW': '過去累積的一切迎來總結與升華，回應更高層次的使命召喚。', en: 'A defining milestone calls you to rise into a higher chapter.' }, reversedText: { 'zh-TW': '原諒過去的不完美，別讓自我設限阻擋升級契機。', en: 'Release past hesitation and answer the opportunity in front of you.' }, uprightScore: 2, reversedScore: 0 },
  { id: 21, name: { 'zh-TW': 'XXI 世界', en: 'XXI · The World' }, uprightKw: { 'zh-TW': '圓滿登頂・跨國視野・大功告成', en: 'Completion · Global Reach · Wholeness' }, reversedKw: { 'zh-TW': '收尾最後一哩路・尚未完全結案', en: 'Final Mile Remaining · Tie Up Loose Ends' }, uprightText: { 'zh-TW': '完整圓滿與宏大格局成就！適合跨界、跨國發展與品牌定型。', en: 'Fulfillment, integration, and expanding horizons crown your work.' }, reversedText: { 'zh-TW': '距離圓滿只剩最後收尾細節，補齊即可完美晉級。', en: 'Finish the final remaining piece to lock in full completion.' }, uprightScore: 2, reversedScore: 1 },
];

const SUITS: {
  key: string;
  zh: string;
  en: string;
  domainZh: string;
  domainEn: string;
}[] = [
  { key: 'Wands', zh: '權杖', en: 'Wands', domainZh: '行動、事業與創造熱情', domainEn: 'action, enterprise, and creative fire' },
  { key: 'Cups', zh: '聖杯', en: 'Cups', domainZh: '情感、關係與靈感共鳴', domainEn: 'emotion, relationships, and intuition' },
  { key: 'Swords', zh: '寶劍', en: 'Swords', domainZh: '思維、決策與溝通破局', domainEn: 'intellect, strategy, and clear truth' },
  { key: 'Pentacles', zh: '錢幣', en: 'Pentacles', domainZh: '財務、實力與物質落地', domainEn: 'wealth, craft, and tangible results' },
];

const RANKS: {
  zh: string;
  en: string;
  upKwZh: string;
  upKwEn: string;
  revKwZh: string;
  revKwEn: string;
  upScore: number;
  revScore: number;
}[] = [
  { zh: '王牌', en: 'Ace', upKwZh: '純粹新種子・高能啟動', upKwEn: 'Pure Spark · New Opportunity', revKwZh: '時機未熟・蓄勢延後', revKwEn: 'Delayed Start · Needs Grounding', upScore: 2, revScore: 0 },
  { zh: '二', en: 'Two', upKwZh: '雙向選擇・平衡布局', upKwEn: 'Dual Choice · Strategic Planning', revKwZh: '猶豫拉鋸・權衡失焦', revKwEn: 'Indecision · Stalled Choice', upScore: 1, revScore: -1 },
  { zh: '三', en: 'Three', upKwZh: '初步擴張・團隊協作', upKwEn: 'Expansion · Collaboration', revKwZh: '進度微阻・需調整分工', revKwEn: 'Friction · Realign Teamwork', upScore: 2, revScore: 0 },
  { zh: '四', en: 'Four', upKwZh: '穩固結構・階段安穩', upKwEn: 'Stability · Solid Milestone', revKwZh: '過度安逸・需打破停滯', revKwEn: 'Restlessness · Outgrowing Comfort', upScore: 1, revScore: 0 },
  { zh: '五', en: 'Five', upKwZh: '競爭考驗・磨合升級', upKwEn: 'Challenge · Catalyst for Growth', revKwZh: '衝突緩解・走出內耗', revKwEn: 'Resolving Tension · Recovery', upScore: -1, revScore: 0 },
  { zh: '六', en: 'Six', upKwZh: '順流凱旋・和諧回饋', upKwEn: 'Victory · Flow & Recognition', revKwZh: '自我驗證・莫忘初心', revKwEn: 'Private Progress · Rebalance Giving', upScore: 2, revScore: 0 },
  { zh: '七', en: 'Seven', upKwZh: '堅守陣地・策略評估', upKwEn: 'Perseverance · Tactical Assessment', revKwZh: '改變打法・勿硬撐舊策', revKwEn: 'Rethink Approach · Release Overload', upScore: 1, revScore: -1 },
  { zh: '八', en: 'Eight', upKwZh: '高速精進・專注突破', upKwEn: 'Rapid Craft · Mastery in Motion', revKwZh: '放慢節奏・檢視盲點', revKwEn: 'Slow Down · Correct Technique', upScore: 1, revScore: 0 },
  { zh: '九', en: 'Nine', upKwZh: '近乎圓滿・獨立豐足', upKwEn: 'Near Mastery · Self-Sufficiency', revKwZh: '最後考驗・釋放焦慮', revKwEn: 'Guard Against Burnout · Ask Help', upScore: 2, revScore: 0 },
  { zh: '十', en: 'Ten', upKwZh: '週期極致・豐盛或重擔', upKwEn: 'Culmination · Full Cycle Realized', revKwZh: '卸下多餘重擔・精簡再出發', revKwEn: 'Delegate Load · Simplify Next Cycle', upScore: 1, revScore: 0 },
  { zh: '侍者', en: 'Page', upKwZh: '新訊號・好奇學習・萌芽', upKwEn: 'Fresh Message · Curious Apprentice', revKwZh: '經驗尚淺・先練基本功', revKwEn: 'Unfinished Prep · Sharpen Basics', upScore: 1, revScore: 0 },
  { zh: '騎士', en: 'Knight', upKwZh: '果敢推進・行動任務', upKwEn: 'Active Pursuit · Bold Quest', revKwZh: '衝勁過頭・留意精準度', revKwEn: 'Haste Warning · Channel Energy', upScore: 1, revScore: -1 },
  { zh: '皇后', en: 'Queen', upKwZh: '成熟磁場・內在掌握與魅力', upKwEn: 'Mature Mastery · Magnetic Wisdom', revKwZh: '收回界線・避免情緒消耗', revKwEn: 'Reclaim Boundaries · Self-Care', upScore: 2, revScore: 0 },
  { zh: '國王', en: 'King', upKwZh: '最高權威・大格局掌舵者', upKwEn: 'Sovereign Mastery · Executive Vision', revKwZh: '避免專斷・傾聽多元回饋', revKwEn: 'Lead Flexibly · Avoid Rigidity', upScore: 2, revScore: 0 },
];

export const TAROT_DECK: TarotDef[] = [
  ...MAJOR_ARCANA.map((m) => ({ ...m, arcana: 'Major' as const })),
];

let nextId = 22;
for (const suit of SUITS) {
  for (const rank of RANKS) {
    TAROT_DECK.push({
      id: nextId++,
      arcana: 'Minor',
      suit: { 'zh-TW': suit.zh, en: suit.en },
      name: { 'zh-TW': `${suit.zh}${rank.zh}`, en: `${rank.en} of ${suit.en}` },
      uprightKw: { 'zh-TW': rank.upKwZh, en: rank.upKwEn },
      reversedKw: { 'zh-TW': rank.revKwZh, en: rank.revKwEn },
      uprightText: {
        'zh-TW': `在「${suit.domainZh}」領域呈現「${rank.upKwZh}」態勢，宜順勢深化核心成果。`,
        en: `In the sphere of ${suit.domainEn}, this signals ${rank.upKwEn}—lean into steady execution.`,
      },
      reversedText: {
        'zh-TW': `在「${suit.domainZh}」領域出現「${rank.revKwZh}」提醒，調整策略即可重回順流。`,
        en: `In the sphere of ${suit.domainEn}, this advises attention to ${rank.revKwEn}—adjust course calmly.`,
      },
      uprightScore: rank.upScore,
      reversedScore: rank.revScore,
    });
  }
}

const POS_LABELS: Record<DrawnTarotInput['position'], BilingualText> = {
  past: { 'zh-TW': '根源與背景', en: 'Root / Background' },
  present: { 'zh-TW': '當下核心能量', en: 'Present Core' },
  future: { 'zh-TW': '近期演化趨勢', en: 'Near-Term Trend' },
  advice: { 'zh-TW': '高維行動建議', en: 'Strategic Counsel' },
  outcome: { 'zh-TW': '階段顯化結果', en: 'Likely Outcome' },
};

export function drawRandomTarotCrypto(count: 3 | 5 = 3): DrawnTarotInput[] {
  const positions: DrawnTarotInput['position'][] =
    count === 5
      ? ['past', 'present', 'future', 'advice', 'outcome']
      : ['present', 'advice', 'outcome'];

  const buf = new Uint32Array(count * 3);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }

  const used = new Set<number>();
  const out: DrawnTarotInput[] = [];
  let cursor = 0;
  for (const pos of positions) {
    let cardId = buf[cursor++] % TAROT_DECK.length;
    while (used.has(cardId)) cardId = (cardId + 1) % TAROT_DECK.length;
    used.add(cardId);
    const reversed = (buf[cursor++] % 100) < 30;
    out.push({ cardId, reversed, position: pos });
  }
  return out;
}

function fallbackDeterministicDraw(seedKey: string): DrawnTarotInput[] {
  let hash = 5381;
  for (let i = 0; i < seedKey.length; i++) {
    hash = ((hash << 5) + hash + seedKey.charCodeAt(i)) >>> 0;
  }
  const positions: DrawnTarotInput['position'][] = ['present', 'advice', 'outcome'];
  const used = new Set<number>();
  const out: DrawnTarotInput[] = [];
  let s = hash;
  for (const pos of positions) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    let cardId = s % TAROT_DECK.length;
    while (used.has(cardId)) cardId = (cardId + 1) % TAROT_DECK.length;
    used.add(cardId);
    out.push({ cardId, reversed: ((s >>> 16) % 100) < 25, position: pos });
  }
  return out;
}

export function calculateTarot(drawnInput: DrawnTarotInput[] | undefined, seedKey: string): TarotResult {
  const picks = drawnInput && drawnInput.length > 0 ? drawnInput : fallbackDeterministicDraw(seedKey);

  const cards: TarotCardReading[] = picks.map((p) => {
    const def = TAROT_DECK[p.cardId % TAROT_DECK.length];
    return {
      id: def.id,
      name: def.name,
      arcana: def.arcana,
      suit: def.suit,
      reversed: p.reversed,
      position: POS_LABELS[p.position],
      keywords: p.reversed ? def.reversedKw : def.uprightKw,
      interpretation: p.reversed ? def.reversedText : def.uprightText,
      energyScore: p.reversed ? def.reversedScore : def.uprightScore,
    };
  });

  const avgScore = cards.reduce((a, c) => a + c.energyScore, 0) / Math.max(1, cards.length);
  const overallEnergy: BilingualText =
    avgScore >= 1.2
      ? { 'zh-TW': '高頻順流顯化期（強烈正向動能）', en: 'High-Momentum Expansion (Strong Tailwind)' }
      : avgScore >= 0.2
      ? { 'zh-TW': '穩健推進校準期（攻守平衡）', en: 'Balanced Progression (Steady Calibration)' }
      : { 'zh-TW': '深度重整轉折期（宜內省蓄勢）', en: 'Strategic Recalibration (Reflect & Realign)' };

  const namesZh = cards.map((c) => `${c.name['zh-TW']}${c.reversed ? '(逆)' : '(正)'}`).join(' → ');
  const namesEn = cards.map((c) => `${c.name.en}${c.reversed ? ' (Rev)' : ''}`).join(' → ');

  return {
    cards,
    overallEnergy,
    summary: {
      'zh-TW': `塔羅牌陣揭示「${namesZh}」，整體能量呈現「${overallEnergy['zh-TW']}」。核心指引：${cards[cards.length - 1].interpretation['zh-TW']}`,
      en: `Tarot spread reveals ${namesEn}, signaling ${overallEnergy.en}. Outcome guidance: ${cards[cards.length - 1].interpretation.en}`,
    },
  };
}
