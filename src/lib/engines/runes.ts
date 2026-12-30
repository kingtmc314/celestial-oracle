import { BilingualText, DrawnRuneInput, RuneReading, RunesResult } from '../types';

export interface RuneDef {
  id: number;
  symbol: string;
  name: BilingualText;
  phonetic: string;
  reversible: boolean;
  upright: BilingualText;
  reversed: BilingualText;
  advice: BilingualText;
}

export const ELDER_FUTHARK: RuneDef[] = [
  { id: 0, symbol: 'ᚠ', name: { 'zh-TW': 'Fehu 財富', en: 'Fehu (Wealth)' }, phonetic: 'F', reversible: true, upright: { 'zh-TW': '豐盛流動、財富收成、資源啟動', en: 'Mobile wealth, abundance, fruitful gains' }, reversed: { 'zh-TW': '資源耗損警示、切忌貪急或過度透支', en: 'Financial leakage warning; protect reserves and avoid haste' }, advice: { 'zh-TW': '善用流動資源投資核心價值，守成與開源並重。', en: 'Circulate resources wisely; invest in durable value.' } },
  { id: 1, symbol: 'ᚢ', name: { 'zh-TW': 'Uruz 力量', en: 'Uruz (Vitality)' }, phonetic: 'U', reversible: true, upright: { 'zh-TW': '原始生命力、強韌體魄、重大轉化潛能', en: 'Primal strength, vitality, transformative power' }, reversed: { 'zh-TW': '體力透支或自我懷疑，需重整節奏', en: 'Depleted energy or hesitation; rebuild physical grounding' }, advice: { 'zh-TW': '相信你的耐力與恢復力，用實際行動化壓力為動能。', en: 'Trust your resilience and channel raw energy into disciplined action.' } },
  { id: 2, symbol: 'ᚦ', name: { 'zh-TW': 'Thurisaz 荊棘之門', en: 'Thurisaz (Gateway)' }, phonetic: 'Th', reversible: true, upright: { 'zh-TW': '關鍵門檻、防禦保護、先思後行', en: 'Threshold moment, protection, pause before crossing' }, reversed: { 'zh-TW': '衝動決策風險、忽略警訊', en: 'Impulsivity risk; ignoring clear warning signs' }, advice: { 'zh-TW': '在跨越關鍵門檻前冷靜盤點風險，清晰界線即是保護。', en: 'Pause at the threshold; clear boundaries are your shield.' } },
  { id: 3, symbol: 'ᚨ', name: { 'zh-TW': 'Ansuz 智慧訊號', en: 'Ansuz (Wisdom)' }, phonetic: 'A', reversible: true, upright: { 'zh-TW': '高階洞察、貴人訊息、口語與談判優勢', en: 'Divine insight, mentor message, persuasive clarity' }, reversed: { 'zh-TW': '溝通誤解或資訊雜訊，需核對事實', en: 'Miscommunication or signal noise; verify assumptions' }, advice: { 'zh-TW': '留意關鍵對話、文字與靈感，真理藏在清楚的表達之中。', en: 'Listen closely to mentors and signs; speak with precision.' } },
  { id: 4, symbol: 'ᚱ', name: { 'zh-TW': 'Raidho 旅程節奏', en: 'Raidho (Journey)' }, phonetic: 'R', reversible: true, upright: { 'zh-TW': '順勢推進、移動出差、對齊正軌', en: 'Right timing, forward travel, aligned momentum' }, reversed: { 'zh-TW': '行程延誤或方向偏移，宜重新導航', en: 'Delays or detours; recalibrate your route' }, advice: { 'zh-TW': '重視過程中的節奏感，方向正確比盲目加速更重要。', en: 'Focus on alignment and rhythm rather than rushing.' } },
  { id: 5, symbol: 'ᚲ', name: { 'zh-TW': 'Kenaz 火炬啟明', en: 'Kenaz (Torch)' }, phonetic: 'K', reversible: true, upright: { 'zh-TW': '靈感點亮、工藝精進、撥雲見日', en: 'Illumination, craftsmanship, creative breakthrough' }, reversed: { 'zh-TW': '創意枯竭或刻意忽視真相', en: 'Dimmed inspiration or avoiding an uncomfortable clarity' }, advice: { 'zh-TW': '把專注力當作火炬，深入打磨最核心的專業作品。', en: 'Focus your inner torch on mastering one craft deeply.' } },
  { id: 6, symbol: 'ᚷ', name: { 'zh-TW': 'Gebo 平衡贈禮', en: 'Gebo (Gift)' }, phonetic: 'G', reversible: false, upright: { 'zh-TW': '對等合作、契約聯盟、互惠共贏', en: 'Equal exchange, strategic partnership, sacred reciprocity' }, reversed: { 'zh-TW': '對等合作、契約聯盟、互惠共贏', en: 'Equal exchange, strategic partnership, sacred reciprocity' }, advice: { 'zh-TW': '檢視付出與回報的對等性，優質結盟將放大成果。', en: 'Seek fair reciprocity; true partnerships multiply outcomes.' } },
  { id: 7, symbol: 'ᚹ', name: { 'zh-TW': 'Wunjo 喜悅圓滿', en: 'Wunjo (Joy)' }, phonetic: 'W', reversible: true, upright: { 'zh-TW': '和諧共鳴、願景實現、內外一致', en: 'Harmony, fulfillment, shared joy and alignment' }, reversed: { 'zh-TW': '暫時失落或過度執著完美，宜回歸初心', en: 'Temporary discontent or perfectionism; reconnect with joy' }, advice: { 'zh-TW': '與理念一致的夥伴同行，享受階段性成果的滋養。', en: 'Align with kindred allies and celebrate milestones.' } },
  { id: 8, symbol: 'ᚺ', name: { 'zh-TW': 'Hagalaz 破舊冰雹', en: 'Hagalaz (Disruption)' }, phonetic: 'H', reversible: false, upright: { 'zh-TW': '不可抗力重整、打破僵局、危機即轉機', en: 'Sudden reset, clearing stagnation, radical renewal' }, reversed: { 'zh-TW': '不可抗力重整、打破僵局、危機即轉機', en: 'Sudden reset, clearing stagnation, radical renewal' }, advice: { 'zh-TW': '接納突如其來的環境洗牌，它正在清除過時結構。', en: 'Embrace unexpected disruption—it clears outdated structures.' } },
  { id: 9, symbol: 'ᚾ', name: { 'zh-TW': 'Nauthiz 淬鍊需求', en: 'Nauthiz (Necessity)' }, phonetic: 'N', reversible: true, upright: { 'zh-TW': '紀律自律、分辨「想要」與「真正需要」', en: 'Resilience under constraint, clarifying true needs' }, reversed: { 'zh-TW': '內在匱乏焦慮，避免因急躁做錯誤妥協', en: 'Scarcity anxiety; avoid making compromises out of panic' }, advice: { 'zh-TW': '限制孕育精準創新，聚焦最不可替代的核心需求。', en: 'Constraints sharpen mastery; prioritize what truly matters.' } },
  { id: 10, symbol: 'ᛁ', name: { 'zh-TW': 'Isa 凝結靜止', en: 'Isa (Stillness)' }, phonetic: 'I', reversible: false, upright: { 'zh-TW': '暫時凍結、沉澱觀察、忌硬碰硬', en: 'Pause, stillness, strategic patience and observation' }, reversed: { 'zh-TW': '暫時凍結、沉澱觀察、忌硬碰硬', en: 'Pause, stillness, strategic patience and observation' }, advice: { 'zh-TW': '現在不是強推的時刻，靜心觀察局勢將在融冰後明朗。', en: 'Hold steady instead of forcing movement; clarity forms in stillness.' } },
  { id: 11, symbol: 'ᛃ', name: { 'zh-TW': 'Jera 豐收週期', en: 'Jera (Harvest)' }, phonetic: 'J', reversible: false, upright: { 'zh-TW': '因果成熟、長期耕耘迎來合法豐收', en: 'Rightful harvest, natural cycle reaching fruition' }, reversed: { 'zh-TW': '因果成熟、長期耕耘迎來合法豐收', en: 'Rightful harvest, natural cycle reaching fruition' }, advice: { 'zh-TW': '尊重自然成熟週期，持續耕耘必有回報。', en: 'Honor natural timing; steady cultivation delivers harvest.' } },
  { id: 12, symbol: 'ᛇ', name: { 'zh-TW': 'Eihwaz 世界樹軸心', en: 'Eihwaz (Yew / Endurance)' }, phonetic: 'Ei', reversible: false, upright: { 'zh-TW': '深根韌性、長期戰略定力、跨界守護', en: 'Deep roots, strategic endurance, spiritual protection' }, reversed: { 'zh-TW': '深根韌性、長期戰略定力、跨界守護', en: 'Deep roots, strategic endurance, spiritual protection' }, advice: { 'zh-TW': '站在長期視角布局，穩住內在軸心即可穿越波動。', en: 'Anchor in long-term strategy; deep roots weather every storm.' } },
  { id: 13, symbol: 'ᛈ', name: { 'zh-TW': 'Perthro 命運之杯', en: 'Perthro (Mystery)' }, phonetic: 'P', reversible: true, upright: { 'zh-TW': '隱藏機緣、秘密揭曉、高維共時幸運', en: 'Hidden opportunity, revelation, serendipitous timing' }, reversed: { 'zh-TW': '變數未明，切忌賭博式孤注一擲', en: 'Hidden variables; avoid gambling before all facts surface' }, advice: { 'zh-TW': '保留彈性空間迎接意外驚喜，同時守護核心底牌。', en: 'Stay receptive to synchronicity while protecting your core hand.' } },
  { id: 14, symbol: 'ᛉ', name: { 'zh-TW': 'Algiz 神聖守護', en: 'Algiz (Protection)' }, phonetic: 'Z', reversible: true, upright: { 'zh-TW': '高度警覺、天佑屏障、直覺導航', en: 'Divine protection, heightened intuition, safe sanctuary' }, reversed: { 'zh-TW': '防線鬆懈，需留意身心耗損與損友', en: 'Lowered guard; reinforce emotional and practical boundaries' }, advice: { 'zh-TW': '信任第一直覺的預警，主動維護身心與財務防線。', en: 'Trust intuitive radar and actively protect your energy.' } },
  { id: 15, symbol: 'ᛊ', name: { 'zh-TW': 'Sowilo 太陽勝利', en: 'Sowilo (Sun)' }, phonetic: 'S', reversible: false, upright: { 'zh-TW': '光明成功、目標達成、高度自信與生命力', en: 'Radiant victory, clarity, wholeness, and peak vitality' }, reversed: { 'zh-TW': '光明成功、目標達成、高度自信與生命力', en: 'Radiant victory, clarity, wholeness, and peak vitality' }, advice: { 'zh-TW': '大方展現光芒與成果，這是順風顯化的高光時刻。', en: 'Step boldly into the light; momentum strongly favors clarity.' } },
  { id: 16, symbol: 'ᛏ', name: { 'zh-TW': 'Tiwaz 正義長矛', en: 'Tiwaz (Justice / Victory)' }, phonetic: 'T', reversible: true, upright: { 'zh-TW': '果斷出擊、原則勝利、領導擔當', en: 'Honorable victory, decisive focus, principled leadership' }, reversed: { 'zh-TW': '過度好勝或能量分散，需確認方向正義性', en: 'Misdirected force or burnout; realign aim with ethics' }, advice: { 'zh-TW': '鎖定唯一關鍵目標，以誠信與勇氣直接推進。', en: 'Aim cleanly at one worthy target and lead with integrity.' } },
  { id: 17, symbol: 'ᛒ', name: { 'zh-TW': 'Berkano 樺樹新生', en: 'Berkano (Growth)' }, phonetic: 'B', reversible: true, upright: { 'zh-TW': '溫柔孕育、新專案誕生、身心療癒修復', en: 'Organic birth, nurturing growth, gentle renewal' }, reversed: { 'zh-TW': '過度焦慮催熟，給新計畫更多養分與時間', en: 'Impatience with early growth; protect tender beginnings' }, advice: { 'zh-TW': '像培育幼苗般耐心滋養新方向，勿過早暴露於批評。', en: 'Nurture emerging ventures gently before scaling publicly.' } },
  { id: 18, symbol: 'ᛖ', name: { 'zh-TW': 'Ehwaz 駿馬協作', en: 'Ehwaz (Partnership)' }, phonetic: 'E', reversible: true, upright: { 'zh-TW': '團隊默契、穩步躍進、信任加速', en: 'Trusted alliance, smooth progress, loyal collaboration' }, reversed: { 'zh-TW': '步調不一或渴望改變現狀，先對齊共識', en: 'Restlessness or misaligned pace; realign expectations first' }, advice: { 'zh-TW': '透過深度信任的搭檔關係，能跑得比單打獨鬥更快更遠。', en: 'Harmonious collaboration accelerates your progress.' } },
  { id: 19, symbol: 'ᛗ', name: { 'zh-TW': 'Mannaz 人本覺知', en: 'Mannaz (Humanity)' }, phonetic: 'M', reversible: true, upright: { 'zh-TW': '自我覺察、社群支持、理性與人情平衡', en: 'Self-awareness, community wisdom, balanced perspective' }, reversed: { 'zh-TW': '自我設限或孤立感，主動尋求客觀回饋', en: 'Self-isolation or blind spots; welcome honest reflection' }, advice: { 'zh-TW': '從他人身上看見自己的鏡像，善用集體智慧。', en: 'Practice self-awareness and draw strength from community.' } },
  { id: 20, symbol: 'ᛚ', name: { 'zh-TW': 'Laguz 靈流之水', en: 'Laguz (Flow)' }, phonetic: 'L', reversible: true, upright: { 'zh-TW': '順流而行、潛意識直覺、情感淨化', en: 'Intuitive flow, emotional adaptability, subconscious insight' }, reversed: { 'zh-TW': '情緒卡頓或逆勢硬扛，學會放手與疏導', en: 'Emotional resistance or fighting the current; let go' }, advice: { 'zh-TW': '像水一樣靈活繞過障礙，直覺比純邏輯更早看見答案。', en: 'Adapt like water and honor intuitive undercurrents.' } },
  { id: 21, symbol: 'ᛜ', name: { 'zh-TW': 'Ingwaz 種子蓄勢', en: 'Ingwaz (Potential)' }, phonetic: 'Ng', reversible: false, upright: { 'zh-TW': '內在熟成、能量集中、破繭而出前夕', en: 'Gestation complete, concentrated potential ready to emerge' }, reversed: { 'zh-TW': '內在熟成、能量集中、破繭而出前夕', en: 'Gestation complete, concentrated potential ready to emerge' }, advice: { 'zh-TW': '收束外務、保護能量，關鍵成果即將完整呈現。', en: 'Contain your focus; a major cycle is ready to bear fruit.' } },
  { id: 22, symbol: 'ᛞ', name: { 'zh-TW': 'Dagaz 黎明破曉', en: 'Dagaz (Breakthrough)' }, phonetic: 'D', reversible: false, upright: { 'zh-TW': '豁然開朗、思維量子跳躍、全面翻轉契機', en: 'Dawn breakthrough, clarity shift, rapid transformation' }, reversed: { 'zh-TW': '豁然開朗、思維量子跳躍、全面翻轉契機', en: 'Dawn breakthrough, clarity shift, rapid transformation' }, advice: { 'zh-TW': '迎接黎明般的認知升級，大膽踏入全新階段。', en: 'Step boldly through this dawn—an entire paradigm is shifting.' } },
  { id: 23, symbol: 'ᛟ', name: { 'zh-TW': 'Othala 傳承根基', en: 'Othala (Heritage)' }, phonetic: 'O', reversible: true, upright: { 'zh-TW': '家族傳承、資產護城河、歸屬與長遠根基', en: 'Legacy, enduring assets, ancestral wisdom, home stability' }, reversed: { 'zh-TW': '執著舊習或傳統束縛，保留精髓、更新形式', en: 'Outdated attachment to tradition; keep essence, update form' }, advice: { 'zh-TW': '建立可累積的長期資產與核心價值觀，傳承大於短期套利。', en: 'Invest in lasting legacy, roots, and compounding value.' } },
];

const POSITION_LABELS: Record<DrawnRuneInput['position'], BilingualText> = {
  past: { 'zh-TW': '過去根源（Urd 命運之源）', en: 'Origin / Past (Urd)' },
  present: { 'zh-TW': '當下樞紐（Verdandi 正在顯化）', en: 'Present Pivot (Verdandi)' },
  future: { 'zh-TW': '未來趨勢（Skuld 演化走向）', en: 'Emerging Path (Skuld)' },
};

function deterministicIndices(seedStr: string, count: number, max: number): { id: number; reversed: boolean }[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const used = new Set<number>();
  const out: { id: number; reversed: boolean }[] = [];
  let cursor = hash >>> 0;
  while (out.length < count) {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    const id = cursor % max;
    if (!used.has(id)) {
      used.add(id);
      const rev = ((cursor >>> 16) % 100) < 28;
      out.push({ id, reversed: rev });
    }
  }
  return out;
}

export function drawRandomRunesCrypto(): DrawnRuneInput[] {
  const positions: DrawnRuneInput['position'][] = ['past', 'present', 'future'];
  const used = new Set<number>();
  const result: DrawnRuneInput[] = [];
  const buf = new Uint32Array(12);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }
  let idx = 0;
  for (const pos of positions) {
    let runeId = buf[idx++] % ELDER_FUTHARK.length;
    while (used.has(runeId)) runeId = (runeId + 1) % ELDER_FUTHARK.length;
    used.add(runeId);
    const def = ELDER_FUTHARK[runeId];
    const reversed = def.reversible && (buf[idx++] % 100) < 30;
    result.push({ runeId, reversed, position: pos });
  }
  return result;
}

export function calculateRunes(drawnInput: DrawnRuneInput[] | undefined, seedKey: string): RunesResult {
  const picks: DrawnRuneInput[] =
    drawnInput && drawnInput.length > 0
      ? drawnInput
      : deterministicIndices(seedKey, 3, ELDER_FUTHARK.length).map((item, i) => ({
          runeId: item.id,
          reversed: ELDER_FUTHARK[item.id].reversible && item.reversed,
          position: (['past', 'present', 'future'] as const)[i],
        }));

  const drawn: RuneReading[] = picks.map((p) => {
    const def = ELDER_FUTHARK[p.runeId % ELDER_FUTHARK.length];
    const isRev = def.reversible && p.reversed;
    return {
      id: def.id,
      symbol: def.symbol,
      name: def.name,
      phonetic: def.phonetic,
      reversed: isRev,
      position: POSITION_LABELS[p.position],
      meaning: isRev ? def.reversed : def.upright,
      advice: def.advice,
    };
  });

  const lead = drawn[1] || drawn[0];
  const future = drawn[2] || drawn[drawn.length - 1];

  return {
    drawn,
    summary: {
      'zh-TW': `北歐盧恩諾恩三女神陣顯示：當下核心符文為「${lead.symbol} ${lead.name['zh-TW']}」${lead.reversed ? '（逆位警示）' : '（正位顯化）'}，走向「${future.symbol} ${future.name['zh-TW']}」。核心提醒：${lead.advice['zh-TW']}`,
      en: `The Norn 3-Rune spread centers on ${lead.symbol} ${lead.name.en} (${lead.reversed ? 'Merkstave/Reversed' : 'Upright'}) evolving toward ${future.symbol} ${future.name.en}. Key counsel: ${lead.advice.en}`,
    },
  };
}
