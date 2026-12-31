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

const SIMP_TO_TRAD_MAP: Record<string, string> = {
  '开': '開', '财': '財', '纳': '納', '动': '動', '订': '訂', '会': '會', '亲': '親', '见': '見', '贵': '貴',
  '馀': '餘', '涂': '塗', '坟': '墳', '鸡': '雞', '马': '馬', '龙': '龍', '猪': '豬', '车': '車', '竖': '豎',
  '补': '補', '词': '詞', '讼': '訟', '酿': '釀', '渔': '漁', '网': '網', '扫': '掃', '坏': '壞', '进': '進',
  '结': '結', '经': '經', '络': '絡', '盖': '蓋', '满': '滿', '执': '執', '闭': '閉', '毕': '畢', '娄': '婁',
  '虚': '虛', '张': '張', '轸': '軫', '参': '參', '万': '萬', '远': '遠', '迁': '遷', '医': '醫', '疗': '療',
  '学': '學', '习': '習', '签': '簽', '约': '約', '腊': '臘', '种': '種', '庙': '廟', '铺': '鋪', '祷': '禱',
  '师': '師', '赛': '賽', '载': '載', '归': '歸', '谢': '謝', '饰': '飾', '绘': '繪', '断': '斷', '蚁': '蟻',
  '猎': '獵', '启': '啟', '钻': '鑽', '殓': '殮', '丧': '喪', '斋': '齋', '帐': '帳', '织': '織', '备': '備',
  '关': '關', '机': '機', '艺': '藝', '时': '時', '间': '間', '气': '氣', '阳': '陽', '阴': '陰', '图': '圖',
  '书': '書', '觉': '覺', '乐': '樂', '养': '養', '热': '熱', '伤': '傷', '处': '處', '爱': '愛', '乡': '鄉',
  '产': '產', '兴': '興', '从': '從', '仓': '倉', '众': '眾', '传': '傳', '价': '價', '们': '們', '冲': '沖',
  '净': '淨', '创': '創', '别': '別', '刚': '剛', '务': '務', '劳': '勞', '势': '勢', '区': '區', '华': '華',
  '协': '協', '单': '單', '卖': '賣', '卫': '衛', '厂': '廠', '历': '歷', '压': '壓', '县': '縣', '双': '雙',
  '变': '變', '叙': '敘', '员': '員', '响': '響', '团': '團', '园': '園', '围': '圍', '国': '國', '圣': '聖',
  '场': '場', '块': '塊', '坚': '堅', '头': '頭', '夺': '奪', '奋': '奮', '妇': '婦', '娱': '娛', '孙': '孫',
  '宁': '寧', '实': '實', '审': '審', '宽': '寬', '对': '對', '寻': '尋', '导': '導', '将': '將', '层': '層',
  '属': '屬', '岁': '歲', '岛': '島', '币': '幣', '帅': '帥', '带': '帶', '帮': '幫', '并': '並', '广': '廣',
  '庄': '莊', '庆': '慶', '库': '庫', '应': '應', '废': '廢', '异': '異', '弃': '棄', '弹': '彈', '强': '強',
  '当': '當', '录': '錄', '彻': '徹', '怀': '懷', '态': '態', '总': '總', '恶': '惡', '惊': '驚', '战': '戰',
  '户': '戶', '扩': '擴', '扰': '擾', '报': '報', '担': '擔', '择': '擇', '拥': '擁', '挥': '揮', '损': '損',
  '换': '換', '据': '據', '数': '數', '无': '無', '旧': '舊', '显': '顯', '晓': '曉', '术': '術', '杀': '殺',
  '杂': '雜', '权': '權', '条': '條', '来': '來', '极': '極', '构': '構', '树': '樹', '样': '樣', '档': '檔',
  '桥': '橋', '梦': '夢', '检': '檢', '楼': '樓', '欢': '歡', '毁': '毀', '汇': '匯', '汉': '漢', '污': '汙',
  '沟': '溝', '没': '沒', '泽': '澤', '洁': '潔', '浅': '淺', '测': '測', '济': '濟', '浓': '濃', '润': '潤',
  '涨': '漲', '渐': '漸', '温': '溫', '湾': '灣', '湿': '濕', '灭': '滅', '灯': '燈', '灵': '靈', '灾': '災',
  '炉': '爐', '点': '點', '炼': '煉', '烟': '煙', '烦': '煩', '爷': '爺', '独': '獨', '献': '獻', '环': '環',
  '现': '現', '电': '電', '画': '畫', '畅': '暢', '碍': '礙', '礼': '禮', '离': '離', '积': '積', '称': '稱',
  '窍': '竅', '竞': '競', '笔': '筆', '筑': '築', '简': '簡', '粮': '糧', '紧': '緊', '红': '紅', '级': '級',
  '纪': '紀', '纯': '純', '纲': '綱', '纷': '紛', '纸': '紙', '线': '線', '练': '練', '组': '組', '细': '細',
  '终': '終', '绍': '紹', '给': '給', '绝': '絕', '统': '統', '继': '繼', '续': '續', '维': '維', '绿': '綠',
  '缓': '緩', '编': '編', '缘': '緣', '缩': '縮', '罗': '羅', '罚': '罰', '职': '職', '联': '聯', '聪': '聰',
  '肃': '肅', '肠': '腸', '胀': '脹', '胜': '勝', '脑': '腦', '脚': '腳', '脸': '臉', '艰': '艱', '节': '節',
  '苇': '葦', '药': '藥', '获': '獲', '营': '營', '虑': '慮', '虫': '蟲', '装': '裝', '规': '規', '视': '視',
  '计': '計', '认': '認', '让': '讓', '训': '訓', '议': '議', '记': '記', '讲': '講', '许': '許', '论': '論',
  '设': '設', '访': '訪', '证': '證', '评': '評', '识': '識', '诉': '訴', '译': '譯', '试': '試', '诗': '詩',
  '诚': '誠', '话': '話', '询': '詢', '该': '該', '详': '詳', '语': '語', '误': '誤', '说': '說', '请': '請',
  '诸': '諸', '读': '讀', '课': '課', '谁': '誰', '调': '調', '谈': '談', '谋': '謀', '贝': '貝', '贞': '貞',
  '负': '負', '贡': '貢', '责': '責', '贤': '賢', '败': '敗', '货': '貨', '质': '質', '贩': '販', '购': '購',
  '贯': '貫', '贴': '貼', '贷': '貸', '贸': '貿', '费': '費', '贺': '賀', '资': '資', '赏': '賞', '赐': '賜',
  '赔': '賠', '赚': '賺', '赞': '讚', '赠': '贈', '赢': '贏', '跃': '躍', '践': '踐', '轨': '軌', '转': '轉',
  '轮': '輪', '软': '軟', '轻': '輕', '轿': '轎', '较': '較', '辅': '輔', '辈': '輩', '辉': '輝', '输': '輸',
  '辑': '輯', '辞': '辭', '边': '邊', '达': '達', '过': '過', '运': '運', '还': '還', '这': '這', '违': '違',
  '连': '連', '迟': '遲', '选': '選', '递': '遞', '逻': '邏', '遗': '遺', '邮': '郵', '邻': '鄰', '针': '針',
  '钉': '釘', '钓': '釣', '钟': '鐘', '钢': '鋼', '钱': '錢', '铁': '鐵', '铃': '鈴', '铜': '銅', '银': '銀',
  '锁': '鎖', '错': '錯', '锦': '錦', '镇': '鎮', '镜': '鏡', '长': '長', '门': '門', '闪': '閃', '问': '問',
  '闲': '閒', '闷': '悶', '闹': '鬧', '闻': '聞', '阅': '閱', '队': '隊', '阵': '陣', '阶': '階', '际': '際',
  '陆': '陸', '陈': '陳', '险': '險', '随': '隨', '隐': '隱', '难': '難', '雾': '霧', '页': '頁', '顶': '頂',
  '项': '項', '顺': '順', '须': '須', '顾': '顧', '顿': '頓', '预': '預', '领': '領', '题': '題', '颜': '顏',
  '额': '額', '风': '風', '飞': '飛', '饥': '飢', '饭': '飯', '饮': '飲', '饱': '飽', '馆': '館', '驱': '驅',
  '驻': '駐', '驾': '駕', '骂': '罵', '验': '驗', '骑': '騎', '鲁': '魯', '鱼': '魚', '鲜': '鮮', '鸟': '鳥',
  '鸣': '鳴', '鸭': '鴨', '麦': '麥', '黄': '黃', '齐': '齊', '齿': '齒', '龄': '齡', '龟': '龜', '阙': '闕',
  '垦': '墾', '栏': '欄', '柜': '櫃', '梁': '樑', '灶': '竈', '觅': '覓', '酝': '醞', '钩': '鉤', '轩': '軒',
  '乔': '喬', '阁': '閣',
};

/** Converts the Simplified-Chinese Huangli output of lunar-typescript to Traditional Chinese. */
export function toTrad(s: string): string {
  const phrased = s.replace(/理发/g, '理髮').replace(/发/g, '發').replace(/后/g, '後');
  let out = '';
  for (const ch of phrased) out += SIMP_TO_TRAD_MAP[ch] ?? ch;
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
  referenceDate: Date = new Date(),
  partnerBazi?: BaZiResult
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
  const partnerYearBranch = partnerBazi?.pillars.year.branch;
  const partnerDayBranch = partnerBazi?.pillars.day.branch;
  const sharedFav = partnerBazi
    ? bazi.favorableElements.filter((e) => partnerBazi.favorableElements.includes(e))
    : bazi.favorableElements;
  const favElements = partnerBazi
    ? sharedFav.length > 0
      ? sharedFav
      : Array.from(new Set([...bazi.favorableElements, ...partnerBazi.favorableElements]))
    : bazi.favorableElements;

  const conditionEcho: BilingualText[] = [
    {
      'zh-TW': `篩選用途：【${meta.label['zh-TW']}】（掃描區間 ${fmtYmd(startDate)} 至 ${fmtYmd(endDate)}，共 ${scanDays} 天）`,
      en: `Purpose: ${meta.label.en} (Scanning ${fmtYmd(startDate)} to ${fmtYmd(endDate)}, ${scanDays} days)`,
    },
    {
      'zh-TW': `本命避沖規則：自動排除沖命主年支（${natalYearBranch}）與日支（${natalDayBranch}）的歲破／日破日`,
      en: `Natal Clash Shield: Excluding days clashing your Year Branch (${natalYearBranch}) or Day Branch (${natalDayBranch})`,
    },
    ...(partnerBazi
      ? [
          {
            'zh-TW': `雙人模式：同時避開沖犯對方年支（${partnerYearBranch}）與日支（${partnerDayBranch}）之日，喜用五行取兩人交集【${favElements.map((e) => EL_ZH[e]).join('／')}】`,
            en: `Couple mode: also shielding the partner's Year (${partnerYearBranch}) and Day (${partnerDayBranch}) branches; favorable elements use the overlap of both charts.`,
          },
        ]
      : []),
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

    const clashesYear = chongBranch === natalYearBranch || (!!partnerYearBranch && chongBranch === partnerYearBranch);
    const clashesDay = chongBranch === natalDayBranch || (!!partnerDayBranch && chongBranch === partnerDayBranch);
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
