import { BilingualText, CenterId, GateActivation, HumanDesignResult } from '../types';
import { AstronomicalContext, getTropicalLongitude, normDeg } from './astronomy';
import { buildHumanDesignCenterInsights } from './deepReadings';

/**
 * Official Rave Mandala 64-Gate Order starting at 2°00'00" Aquarius (302.0° tropical ecliptic).
 * Each gate covers exactly 5.625° (5°37'30"); each line covers 0.9375° (0°56'15").
 */
export const RAVE_MANDALA_GATES: number[] = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36,
  25, 17, 21, 51, 42, 3, 27, 24, 2, 23,
  8, 20, 16, 35, 45, 12, 15, 52, 39, 53,
  62, 56, 31, 33, 7, 4, 29, 59, 40, 64,
  47, 6, 46, 18, 48, 57, 32, 50, 28, 44,
  1, 43, 14, 34, 9, 5, 26, 11, 10, 58,
  38, 54, 61, 60,
];

const MANDALA_START_DEG = 302.0; // 2°00'00" Aquarius -> Gate 41 Line 1

export function longitudeToGateLine(lon: number): { gate: number; line: number } {
  const offset = normDeg(lon - MANDALA_START_DEG);
  const gateIdx = Math.floor(offset / 5.625) % 64;
  const rem = offset - gateIdx * 5.625;
  const line = Math.min(6, Math.floor(rem / 0.9375) + 1);
  return { gate: RAVE_MANDALA_GATES[gateIdx], line };
}

interface ChannelDef {
  id: string;
  gates: [number, number];
  centers: [CenterId, CenterId];
  name: BilingualText;
}

// All 36 Official Human Design BodyGraph Channels
export const HD_CHANNELS: ChannelDef[] = [
  { id: '64-47', gates: [64, 47], centers: ['Head', 'Ajna'], name: { 'zh-TW': '抽象通道（設計與靈感）', en: 'Abstraction' } },
  { id: '61-24', gates: [61, 24], centers: ['Head', 'Ajna'], name: { 'zh-TW': '覺察通道（深邃思考者）', en: 'Awareness' } },
  { id: '63-4', gates: [63, 4], centers: ['Head', 'Ajna'], name: { 'zh-TW': '邏輯通道（驗證與求解）', en: 'Logic' } },
  { id: '17-62', gates: [17, 62], centers: ['Ajna', 'Throat'], name: { 'zh-TW': '接受通道（組織化思維）', en: 'Acceptance' } },
  { id: '43-23', gates: [43, 23], centers: ['Ajna', 'Throat'], name: { 'zh-TW': '架構通道（天才洞見）', en: 'Structuring' } },
  { id: '11-56', gates: [11, 56], centers: ['Ajna', 'Throat'], name: { 'zh-TW': '好奇通道（故事探索者）', en: 'Curiosity' } },
  { id: '16-48', gates: [16, 48], centers: ['Throat', 'Spleen'], name: { 'zh-TW': '波長通道（天賦精熟）', en: 'The Wavelength' } },
  { id: '20-57', gates: [20, 57], centers: ['Throat', 'Spleen'], name: { 'zh-TW': '腦波通道（當下直覺）', en: 'The Brainwave' } },
  { id: '20-34', gates: [20, 34], centers: ['Throat', 'Sacral'], name: { 'zh-TW': '魅力通道（忙碌顯化力）', en: 'Charisma' } },
  { id: '20-10', gates: [20, 10], centers: ['Throat', 'G'], name: { 'zh-TW': '覺醒通道（活出真我）', en: 'Awakening' } },
  { id: '31-7', gates: [31, 7], centers: ['Throat', 'G'], name: { 'zh-TW': '創始者通道（領袖風範）', en: 'The Alpha' } },
  { id: '8-1', gates: [8, 1], centers: ['Throat', 'G'], name: { 'zh-TW': '靈感通道（創意典範）', en: 'Inspiration' } },
  { id: '33-13', gates: [33, 13], centers: ['Throat', 'G'], name: { 'zh-TW': '浪子通道（歷史見證者）', en: 'The Prodigal' } },
  { id: '45-21', gates: [45, 21], centers: ['Throat', 'Heart'], name: { 'zh-TW': '金錢線通道（物質掌舵）', en: 'The Money Line' } },
  { id: '12-22', gates: [12, 22], centers: ['Throat', 'SolarPlexus'], name: { 'zh-TW': '開放通道（優雅感染力）', en: 'Openness' } },
  { id: '35-36', gates: [35, 36], centers: ['Throat', 'SolarPlexus'], name: { 'zh-TW': '無常通道（萬事通體驗）', en: 'Transitoriness' } },
  { id: '10-34', gates: [10, 34], centers: ['G', 'Sacral'], name: { 'zh-TW': '探索通道（追隨內在信念）', en: 'Exploration' } },
  { id: '10-57', gates: [10, 57], centers: ['G', 'Spleen'], name: { 'zh-TW': '完美形式通道（美學求生）', en: 'Perfected Form' } },
  { id: '25-51', gates: [25, 51], centers: ['G', 'Heart'], name: { 'zh-TW': '發起通道（無畏開創）', en: 'Initiation' } },
  { id: '15-5', gates: [15, 5], centers: ['G', 'Sacral'], name: { 'zh-TW': '韻律通道（自然流暢節奏）', en: 'Rhythm' } },
  { id: '2-14', gates: [2, 14], centers: ['G', 'Sacral'], name: { 'zh-TW': '脈動通道（煉金資源掌門）', en: 'The Beat' } },
  { id: '46-29', gates: [46, 29], centers: ['G', 'Sacral'], name: { 'zh-TW': '發現通道（全心投入成功）', en: 'Discovery' } },
  { id: '26-44', gates: [26, 44], centers: ['Heart', 'Spleen'], name: { 'zh-TW': '傳遞通道（商業策略家）', en: 'Surrender' } },
  { id: '40-37', gates: [40, 37], centers: ['Heart', 'SolarPlexus'], name: { 'zh-TW': '社群通道（家族與契約）', en: 'Community' } },
  { id: '57-34', gates: [57, 34], centers: ['Spleen', 'Sacral'], name: { 'zh-TW': '力量通道（直覺行動原型）', en: 'Power' } },
  { id: '50-27', gates: [50, 27], centers: ['Spleen', 'Sacral'], name: { 'zh-TW': '保存通道（守護與滋養）', en: 'Preservation' } },
  { id: '59-6', gates: [59, 6], centers: ['Sacral', 'SolarPlexus'], name: { 'zh-TW': '親密通道（創造與融合）', en: 'Mating' } },
  { id: '42-53', gates: [42, 53], centers: ['Sacral', 'Root'], name: { 'zh-TW': '成熟通道（週期圓滿）', en: 'Maturation' } },
  { id: '3-60', gates: [3, 60], centers: ['Sacral', 'Root'], name: { 'zh-TW': '突變通道（突破創新脈衝）', en: 'Mutation' } },
  { id: '9-52', gates: [9, 52], centers: ['Sacral', 'Root'], name: { 'zh-TW': '專注通道（深度決心）', en: 'Concentration' } },
  { id: '18-58', gates: [18, 58], centers: ['Spleen', 'Root'], name: { 'zh-TW': '批判通道（精益求精）', en: 'Judgement' } },
  { id: '28-38', gates: [28, 38], centers: ['Spleen', 'Root'], name: { 'zh-TW': '掙扎通道（意義與毅力）', en: 'Struggle' } },
  { id: '32-54', gates: [32, 54], centers: ['Spleen', 'Root'], name: { 'zh-TW': '蛻變通道（野心與傳承）', en: 'Transformation' } },
  { id: '19-49', gates: [19, 49], centers: ['Root', 'SolarPlexus'], name: { 'zh-TW': '整合通道（高敏革命家）', en: 'Synthesis' } },
  { id: '39-55', gates: [39, 55], centers: ['Root', 'SolarPlexus'], name: { 'zh-TW': '情緒通道（藝術靈魂豐盛）', en: 'Emoting' } },
  { id: '41-30', gates: [41, 30], centers: ['Root', 'SolarPlexus'], name: { 'zh-TW': '夢想家通道（聚焦熱情）', en: 'Recognition' } },
];

const ALL_CENTERS: CenterId[] = [
  'Head', 'Ajna', 'Throat', 'G', 'Heart', 'Sacral', 'SolarPlexus', 'Spleen', 'Root',
];

const MOTOR_CENTERS: CenterId[] = ['Sacral', 'SolarPlexus', 'Heart', 'Root'];

const HD_PLANETS: { id: string; label: BilingualText }[] = [
  { id: 'Sun', label: { 'zh-TW': '太陽', en: 'Sun' } },
  { id: 'Earth', label: { 'zh-TW': '地球', en: 'Earth' } },
  { id: 'Moon', label: { 'zh-TW': '月亮', en: 'Moon' } },
  { id: 'NorthNode', label: { 'zh-TW': '北交點', en: 'North Node' } },
  { id: 'SouthNode', label: { 'zh-TW': '南交點', en: 'South Node' } },
  { id: 'Mercury', label: { 'zh-TW': '水星', en: 'Mercury' } },
  { id: 'Venus', label: { 'zh-TW': '金星', en: 'Venus' } },
  { id: 'Mars', label: { 'zh-TW': '火星', en: 'Mars' } },
  { id: 'Jupiter', label: { 'zh-TW': '木星', en: 'Jupiter' } },
  { id: 'Saturn', label: { 'zh-TW': '土星', en: 'Saturn' } },
  { id: 'Uranus', label: { 'zh-TW': '天王星', en: 'Uranus' } },
  { id: 'Neptune', label: { 'zh-TW': '海王星', en: 'Neptune' } },
  { id: 'Pluto', label: { 'zh-TW': '冥王星', en: 'Pluto' } },
];

const PROFILE_LABELS: Record<string, BilingualText> = {
  '1/3': { 'zh-TW': '1/3 探究者 / 烈士（深耕根基・在實驗中精進）', en: '1/3 Investigator / Martyr' },
  '1/4': { 'zh-TW': '1/4 探究者 / 機會主義者（專業權威・人脈擴散）', en: '1/4 Investigator / Opportunist' },
  '2/4': { 'zh-TW': '2/4 隱士 / 機會主義者（天然天賦・靠伯樂發光）', en: '2/4 Hermit / Opportunist' },
  '2/5': { 'zh-TW': '2/5 隱士 / 異端者（獨到天賦・解決關鍵難題）', en: '2/5 Hermit / Heretic' },
  '3/5': { 'zh-TW': '3/5 烈士 / 異端者（實戰試錯・務實破局領袖）', en: '3/5 Martyr / Heretic' },
  '3/6': { 'zh-TW': '3/6 烈士 / 人生典範（三階段蛻變・智慧導師）', en: '3/6 Martyr / Role Model' },
  '4/6': { 'zh-TW': '4/6 機會主義者 / 人生典範（社群影響・遠見榜樣）', en: '4/6 Opportunist / Role Model' },
  '4/1': { 'zh-TW': '4/1 機會主義者 / 探究者（固定軌跡・堅實橋樑）', en: '4/1 Opportunist / Investigator' },
  '5/1': { 'zh-TW': '5/1 異端者 / 探究者（策略救星・實力解題者）', en: '5/1 Heretic / Investigator' },
  '5/2': { 'zh-TW': '5/2 異端者 / 隱士（自我激勵・低調高能專家）', en: '5/2 Heretic / Hermit' },
  '6/2': { 'zh-TW': '6/2 人生典範 / 隱士（沉澱昇華・天生優雅典範）', en: '6/2 Role Model / Hermit' },
  '6/3': { 'zh-TW': '6/3 人生典範 / 烈士（終生探索・真實智慧先鋒）', en: '6/3 Role Model / Martyr' },
};

function hasPath(adj: Map<CenterId, Set<CenterId>>, start: CenterId, target: CenterId): boolean {
  if (start === target) return true;
  const visited = new Set<CenterId>([start]);
  const queue: CenterId[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const nxt of adj.get(cur) || []) {
      if (nxt === target) return true;
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return false;
}

function countConnectedComponents(defined: CenterId[], adj: Map<CenterId, Set<CenterId>>): number {
  const visited = new Set<CenterId>();
  let count = 0;
  for (const c of defined) {
    if (visited.has(c)) continue;
    count++;
    const queue: CenterId[] = [c];
    visited.add(c);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
  }
  return count;
}

export function calculateHumanDesign(ctx: AstronomicalContext): HumanDesignResult {
  const computeActivations = (date: Date): GateActivation[] =>
    HD_PLANETS.map((p) => {
      const lon = getTropicalLongitude(p.id, date);
      const { gate, line } = longitudeToGateLine(lon);
      return {
        planet: p.id,
        planetLabel: p.label,
        longitude: Number(lon.toFixed(4)),
        gate,
        line,
      };
    });

  const personalityActivations = computeActivations(ctx.utcDate);
  const designActivations = computeActivations(ctx.designUtcDate);

  const activeGates = new Set<number>([
    ...personalityActivations.map((a) => a.gate),
    ...designActivations.map((a) => a.gate),
  ]);

  const activeChannels = HD_CHANNELS.filter(
    (ch) => activeGates.has(ch.gates[0]) && activeGates.has(ch.gates[1])
  );

  // Build BodyGraph adjacency graph
  const adj = new Map<CenterId, Set<CenterId>>();
  const definedSet = new Set<CenterId>();
  for (const ch of activeChannels) {
    const [a, b] = ch.centers;
    definedSet.add(a);
    definedSet.add(b);
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a)!.add(b);
    adj.get(b)!.add(a);
  }

  const definedCenters = ALL_CENTERS.filter((c) => definedSet.has(c));
  const openCenters = ALL_CENTERS.filter((c) => !definedSet.has(c));

  // Graph-exact Type derivation
  const hasSacral = definedSet.has('Sacral');
  const hasThroat = definedSet.has('Throat');
  const motorToThroat =
    hasThroat && MOTOR_CENTERS.some((m) => definedSet.has(m) && hasPath(adj, m, 'Throat'));

  let typeCode: HumanDesignResult['typeCode'];
  let type: BilingualText;
  let strategy: BilingualText;
  let notSelfTheme: BilingualText;
  let signature: BilingualText;

  if (definedCenters.length === 0) {
    typeCode = 'Reflector';
    type = { 'zh-TW': '反映者 (Reflector)', en: 'Reflector' };
    strategy = { 'zh-TW': '等待完整月亮週期（28天）再做重大決定', en: 'Wait a full Lunar Cycle (28 days) for major decisions' };
    notSelfTheme = { 'zh-TW': '失望 (Disappointment)', en: 'Disappointment' };
    signature = { 'zh-TW': '驚喜 (Surprise)', en: 'Surprise' };
  } else if (hasSacral && motorToThroat) {
    typeCode = 'Manifesting Generator';
    type = { 'zh-TW': '顯示生產者 (Manifesting Generator)', en: 'Manifesting Generator' };
    strategy = { 'zh-TW': '等待薦骨回應，行動前先告知相關人', en: 'Wait to Respond, then Inform before acting' };
    notSelfTheme = { 'zh-TW': '挫敗與憤怒 (Frustration & Anger)', en: 'Frustration & Anger' };
    signature = { 'zh-TW': '滿足與平和 (Satisfaction & Peace)', en: 'Satisfaction & Peace' };
  } else if (hasSacral) {
    typeCode = 'Generator';
    type = { 'zh-TW': '生產者 (Generator)', en: 'Generator' };
    strategy = { 'zh-TW': '等待外界訊號並聽從薦骨回應', en: 'Wait to Respond from your Sacral gut' };
    notSelfTheme = { 'zh-TW': '挫敗 (Frustration)', en: 'Frustration' };
    signature = { 'zh-TW': '滿足 (Satisfaction)', en: 'Satisfaction' };
  } else if (motorToThroat) {
    typeCode = 'Manifestor';
    type = { 'zh-TW': '顯示者 (Manifestor)', en: 'Manifestor' };
    strategy = { 'zh-TW': '主動發起並在行動前「告知」以消除阻力', en: 'Initiate boldly and Inform those impacted' };
    notSelfTheme = { 'zh-TW': '憤怒 (Anger)', en: 'Anger' };
    signature = { 'zh-TW': '平和 (Peace)', en: 'Peace' };
  } else {
    typeCode = 'Projector';
    type = { 'zh-TW': '投射者 (Projector)', en: 'Projector' };
    strategy = { 'zh-TW': '深耕專長並等待被真正看見與「邀請」', en: 'Wait for Recognition and Invitation' };
    notSelfTheme = { 'zh-TW': '苦澀 (Bitterness)', en: 'Bitterness' };
    signature = { 'zh-TW': '成功 (Success)', en: 'Success' };
  }

  // Exact Inner Authority Hierarchy
  let authority: BilingualText;
  if (definedSet.has('SolarPlexus')) {
    authority = { 'zh-TW': '情緒權威（等待情緒波浪平靜後的清明）', en: 'Emotional (Solar Plexus — ride the wave to clarity)' };
  } else if (definedSet.has('Sacral')) {
    authority = { 'zh-TW': '薦骨權威（當下腹部的直覺「嗯哼／不要」回應）', en: 'Sacral (Immediate in-the-moment gut response)' };
  } else if (definedSet.has('Spleen')) {
    authority = { 'zh-TW': '直覺權威（脾中心瞬間清澈的安危與直覺訊號）', en: 'Splenic (Instantaneous intuitive radar)' };
  } else if (definedSet.has('Heart')) {
    authority = { 'zh-TW': '意志力權威（心臟中心對承諾與價值的純粹意願）', en: 'Ego / Heart (Willpower & heartfelt commitment)' };
  } else if (definedSet.has('G') && hasThroat && hasPath(adj, 'G', 'Throat')) {
    authority = { 'zh-TW': '自我投射權威（在信任的人面前說出來聽見自己的真相）', en: 'Self-Projected (Speak your truth aloud to hear clarity)' };
  } else if (definedCenters.length === 0) {
    authority = { 'zh-TW': '月亮週期權威（觀察28天環境鏡像）', en: 'Lunar Authority (28-day lunar sampling)' };
  } else {
    authority = { 'zh-TW': '環境／心智投射權威（與對的人及環境對話校準）', en: 'Mental / Environmental (Soundboard in the right environment)' };
  }

  // Definition (connected components)
  const components = countConnectedComponents(definedCenters, adj);
  const definition: BilingualText =
    components === 0
      ? { 'zh-TW': '無定義（全開放鏡像）', en: 'No Definition (Lunar Mirror)' }
      : components === 1
      ? { 'zh-TW': '一分人（內在能量自給自足・決策節奏一致）', en: 'Single Definition (Self-contained unified flow)' }
      : components === 2
      ? { 'zh-TW': '二分人（透過橋接合作激發雙倍效能）', en: 'Split Definition (Thrives via bridging partnerships)' }
      : components === 3
      ? { 'zh-TW': '三分人（適合多元社群與公共場域交流）', en: 'Triple Split Definition (Energized by diverse environments)' }
      : { 'zh-TW': '四分人（極罕見深度沉澱整合型）', en: 'Quadruple Split Definition (Deep multi-layered synthesis)' };

  // Profile & Incarnation Cross
  const pSun = personalityActivations[0];
  const pEarth = personalityActivations[1];
  const dSun = designActivations[0];
  const dEarth = designActivations[1];

  const profile = `${pSun.line}/${dSun.line}`;
  const profileLabel = PROFILE_LABELS[profile] || { 'zh-TW': `${profile} 人生角色`, en: `Profile ${profile}` };
  const angleZh =
    pSun.line <= 3 || (pSun.line === 4 && dSun.line === 6)
      ? '右角度交叉'
      : pSun.line === 4 && dSun.line === 1
      ? '並列交叉'
      : '左角度交叉';
  const angleEn =
    pSun.line <= 3 || (pSun.line === 4 && dSun.line === 6)
      ? 'Right Angle Cross'
      : pSun.line === 4 && dSun.line === 1
      ? 'Juxtaposition Cross'
      : 'Left Angle Cross';

  const incarnationCross: BilingualText = {
    'zh-TW': `${angleZh} (${pSun.gate}/${pEarth.gate} | ${dSun.gate}/${dEarth.gate})`,
    en: `${angleEn} (${pSun.gate}/${pEarth.gate} | ${dSun.gate}/${dEarth.gate})`,
  };

  return {
    type,
    typeCode,
    strategy,
    authority,
    profile,
    profileLabel,
    definition,
    notSelfTheme,
    signature,
    incarnationCross,
    definedCenters,
    openCenters,
    centerInsights: buildHumanDesignCenterInsights(definedCenters),
    activeChannels,
    personalityActivations,
    designActivations,
    summary: {
      'zh-TW': `人類圖類型為「${type['zh-TW']}」，人生角色「${profile}」，內在權威「${authority['zh-TW']}」，定義類型「${definition['zh-TW']}」，已接通 ${activeChannels.length} 條天賦通道。遵循策略「${strategy['zh-TW']}」可讓你從非自己主題轉向「${signature['zh-TW']}」。`,
      en: `Human Design Type: ${type.en} (${profile} Profile) with ${authority.en}, ${definition.en}, and ${activeChannels.length} active channel(s). Following your Strategy (${strategy.en}) shifts you into your Signature of ${signature.en}.`,
    },
  };
}
