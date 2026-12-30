import { BilingualText, FocusArea, Locale } from './types';

export function t(text: BilingualText, locale: Locale): string {
  return text[locale];
}

export const FOCUS_LABELS: Record<FocusArea, BilingualText> = {
  overall: { 'zh-TW': '全維度人生總盤', en: 'Complete Life Blueprint' },
  career: { 'zh-TW': '事業發展與天賦定位', en: 'Career & Calling' },
  wealth: { 'zh-TW': '財富格局與投資流年', en: 'Wealth & Prosperity' },
  love: { 'zh-TW': '感情姻緣與人際合盤', en: 'Love & Relationships' },
  health: { 'zh-TW': '身心能量與養生節律', en: 'Health & Vitality' },
  decision: { 'zh-TW': '重大決策與時機選擇', en: 'Key Decision & Timing' },
  annual: { 'zh-TW': '流年運勢與年度規劃', en: 'Annual Forecast & Strategy' },
};

export const UI_STRINGS = {
  appName: { 'zh-TW': '天機全維度命理觀星台', en: 'Celestial Oracle · Unified Metaphysics' },
  tagline: {
    'zh-TW': '融合中式命理術數・西洋神秘占星・新興身心靈系統｜本地零雲端高精度演算',
    en: 'Eastern Metaphysics · Western Occult · Modern Holistic Systems | 100% Local Zero-Cloud Precision',
  },
  privacyBadge: {
    'zh-TW': '本地零雲端・記憶體演算',
    en: '100% Local · Zero Cloud Storage',
  },
  burnSession: {
    'zh-TW': '一鍵銷毀隱私資料',
    en: 'Burn & Wipe Session',
  },
  step1Title: { 'zh-TW': '出生時空座標', en: 'Birth Coordinates' },
  step2Title: { 'zh-TW': '姓名與排盤規則', en: 'Identity & Rules' },
  step3Title: { 'zh-TW': '即時占卜與提問', en: 'Live Divination' },
  step4Title: { 'zh-TW': '定盤校準驗證', en: 'Rectification Check' },
  calculateBtn: { 'zh-TW': '啟動 24 大全門派高精度合參演算', en: 'Run 24-School Full-Lineage Synthesis' },
  exportPdf: { 'zh-TW': '下載完整 PDF 命書', en: 'Download Full PDF Dossier' },
  exportJpg: { 'zh-TW': '下載高清 JPG 命盤摘要圖', en: 'Download HD JPG Summary Card' },
  shareEmail: { 'zh-TW': '以 Email 寄送結果', en: 'Send via Email' },
  shareWhatsapp: { 'zh-TW': '以 WhatsApp 傳送結果', en: 'Share via WhatsApp' },
  precisionGuarantee: {
    'zh-TW': '天文曆法數學精度 < 0.005% 誤差容許（VSOP87 真太陽時・均時差・88° 太陽弧精算）',
    en: 'Astronomical & Calendrical Math Precision < 0.005% Tolerance (VSOP87 True Solar Time · Eq. of Time · Exact 88° Solar Arc)',
  },
} as const;
