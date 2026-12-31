'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  Dices,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import {
  CareerStage,
  CityInfo,
  FocusArea,
  Locale,
  PredictionInput,
  RelationshipStatus,
} from '@/lib/types';
import { FOCUS_LABELS, UI_STRINGS } from '@/lib/i18n';
import { searchOfflineCities } from '@/lib/cities';
import { drawRandomTarotCrypto, TAROT_DECK } from '@/lib/engines/tarot';
import { tossIChingCoinsCrypto } from '@/lib/engines/iching';
import { drawRandomRunesCrypto, ELDER_FUTHARK } from '@/lib/engines/runes';
import {
  drawRandomLenormandCrypto,
  LENORMAND_DECK,
  rollAstroDiceCrypto,
} from '@/lib/engines/westernLineages';

interface Props {
  locale: Locale;
  value: PredictionInput;
  onChange: (next: PredictionInput) => void;
  onSubmit: () => void;
  isCalculating: boolean;
  compact?: boolean;
}

export function IntakeWizard({
  locale,
  value,
  onChange,
  onSubmit,
  isCalculating,
  compact = false,
}: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [cityQuery, setCityQuery] = useState('');
  const [showCustomCoords, setShowCustomCoords] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportProfile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const profile = parsed?.celestialOracleProfile ? parsed.celestialOracleProfile : parsed;
        if (profile && typeof profile.birthDate === 'string' && profile.city?.timezone) {
          onChange({
            ...value,
            ...profile,
            calibration: {
              ...(value.calibration || {}),
              ...(profile.calibration || {}),
            },
            currentReality: {
              ...(value.currentReality || {}),
              ...(profile.currentReality || {}),
            },
          });
          setImportNotice(
            locale === 'zh-TW'
              ? `✓ 已於本機載入跨裝置設定檔（${profile.birthDate} · ${profile.city.nameZh || profile.city.nameEn}），可直接點擊排盤！`
              : `✓ Loaded cross-device profile locally (${profile.birthDate} · ${profile.city.nameEn})—ready to calculate!`
          );
        } else {
          setImportNotice(
            locale === 'zh-TW' ? '檔案格式不符，請選擇本系統匯出的 .json 設定檔。' : 'Invalid profile JSON file.'
          );
        }
      } catch {
        setImportNotice(locale === 'zh-TW' ? '無法讀取此檔案，請確認為有效 JSON。' : 'Could not parse JSON file.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const cityResults = useMemo(() => searchOfflineCities(cityQuery, 12), [cityQuery]);

  const update = (patch: Partial<PredictionInput>) => onChange({ ...value, ...patch });

  const handleCitySelect = (city: CityInfo) => {
    update({ city });
    setCityQuery('');
  };

  const stepsMeta = [
    { id: 1 as const, title: UI_STRINGS.step1Title[locale], icon: Compass },
    { id: 2 as const, title: UI_STRINGS.step2Title[locale], icon: User },
    { id: 3 as const, title: UI_STRINGS.step3Title[locale], icon: Dices },
    { id: 4 as const, title: UI_STRINGS.step4Title[locale], icon: SlidersHorizontal },
  ];

  const handleDrawTarot = (count: 3 | 5) => {
    update({ tarotDraw: drawRandomTarotCrypto(count) });
  };

  const handleTossIChing = () => {
    update({ ichingCoins: tossIChingCoinsCrypto() });
  };

  const handleDrawRunes = () => {
    update({ runeDraw: drawRandomRunesCrypto() });
  };

  const handleDrawLenormand = () => {
    update({ lenormandDraw: drawRandomLenormandCrypto() });
  };

  const handleRollDice = () => {
    update({ astroDice: rollAstroDiceCrypto() });
  };

  return (
    <div id="intake-wizard" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-8 sm:px-6">
      {/* Hero Intro */}
      <div className={`mb-8 text-center ${compact ? 'hidden' : ''}`}>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#d4af63]/35 bg-[#d4af63]/10 px-4 py-1 text-xs font-medium text-[#f0d593]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{UI_STRINGS.precisionGuarantee[locale]}</span>
        </div>
        <h2 className="font-serif-celestial text-3xl font-bold tracking-wide sm:text-4xl">
          <span className="gold-text-gradient">
            {locale === 'zh-TW'
              ? '二十八大全門派・精算合參與黃金擇日'
              : '28-School Full-Lineage Master Oracle & Date Selector'}
          </span>
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          {locale === 'zh-TW'
            ? '全面整合中式 13 大派（八字、紫微三合飛星、易經、奇門、姓名、大六壬、鐵板、稱骨、八宅玄空、手面相、三式合一太乙金口、河洛梅花、老黃曆黃金擇日）＋ 西洋 9 大派（熱帶本命、太陽返照／小限／法達深度推運、印度吠陀、塔羅、雷諾曼、靈數、卡巴拉、盧恩、占星骰）＋ 身心靈 6 大派。缺項先追問、每盤附技法依據卡，100% 本機零雲端。'
            : 'All 28 lineages unified locally with Pre-Chart Clarification Gate & Verifiable Provenance Cards: 13 Eastern (incl. San Shi United, Heluo/Meihua, Auspicious Date Selector), 9 Western (incl. Solar Return, Annual Profections & Firdaria), and 6 Holistic systems.'}
        </p>
      </div>

      {/* Animated progress rail */}
      <div className="mb-3 h-1 overflow-hidden rounded-full bg-slate-800/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#b88c3a] via-[#f0d593] to-emerald-300 transition-all duration-500"
          style={{ width: `${step * 25}%` }}
        />
      </div>

      {/* Stepper */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stepsMeta.map((s) => {
          const Icon = s.icon;
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? 'border-[#d4af63] bg-[#d4af63]/15 text-[#f8e7bc] shadow-[0_0_20px_rgba(212,175,99,0.16)]'
                  : completed
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  active
                    ? 'bg-[#d4af63] text-[#060913]'
                    : completed
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div className="font-mono-astro text-[10px] opacity-75">STEP 0{s.id}</div>
                <div className="truncate text-xs font-semibold">{s.title}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Step Card */}
      <div className="glass-panel rounded-2xl p-4 sm:p-7">
        {/* Zero-Cloud Cross-Device Import Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3 text-[11px]">
          <span className="text-slate-400">
            {locale === 'zh-TW'
              ? '📱 支援手機／平板／電腦全裝置離線使用（可從他機匯入本機設定檔）'
              : '📱 Mobile, Tablet & Desktop Ready (Zero-Cloud Local Import)'}
          </span>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportProfile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 font-medium text-[#f0d593] transition hover:border-[#d4af63]"
            >
              <Upload className="h-3 w-3" />
              {locale === 'zh-TW' ? '匯入跨裝置本機檔 (.json)' : 'Import Local Profile (.json)'}
            </button>
          </div>
        </div>
        {importNotice && (
          <div className="mb-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-200">
            {importNotice}
          </div>
        )}
        {/* STEP 1: CORE BIRTH COORDINATES */}
        {step === 1 && (
          <div key="s1" className="step-enter space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Birth Date (Gregorian / Lunar Toggle) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#f0d593]">
                    <Calendar className="h-3.5 w-3.5" />
                    {value.calendarType === 'lunar'
                      ? locale === 'zh-TW'
                        ? '出生農曆日期（陰曆）'
                        : 'Birth Date (Chinese Lunar)'
                      : locale === 'zh-TW'
                      ? '出生國曆日期（西元）'
                      : 'Birth Date (Gregorian)'}
                  </label>
                  <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => update({ calendarType: 'solar', lunarIsLeapMonth: false })}
                      className={`rounded px-2 py-0.5 font-semibold transition ${
                        (value.calendarType || 'solar') === 'solar'
                          ? 'bg-[#d4af63] text-[#060913]'
                          : 'text-slate-400'
                      }`}
                    >
                      {locale === 'zh-TW' ? '國曆' : 'Solar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => update({ calendarType: 'lunar' })}
                      className={`rounded px-2 py-0.5 font-semibold transition ${
                        value.calendarType === 'lunar'
                          ? 'bg-[#d4af63] text-[#060913]'
                          : 'text-slate-400'
                      }`}
                    >
                      {locale === 'zh-TW' ? '農曆' : 'Lunar'}
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  value={value.birthDate}
                  min="1905-01-01"
                  max="2030-12-31"
                  onChange={(e) => update({ birthDate: e.target.value })}
                  className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono-astro text-sm text-white outline-none focus:border-[#d4af63]"
                />
                {value.calendarType === 'lunar' && (
                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-[11px] text-emerald-300">
                    <input
                      type="checkbox"
                      checked={Boolean(value.lunarIsLeapMonth)}
                      onChange={(e) => update({ lunarIsLeapMonth: e.target.checked })}
                      className="accent-[#d4af63]"
                    />
                    {locale === 'zh-TW'
                      ? '出生月份為農曆「閏月」（系統將精準轉換為國曆真太陽時）'
                      : 'Born during a Lunar Leap Month (auto-converted to exact Gregorian)'}
                  </label>
                )}
              </div>

              {/* Birth Time */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#f0d593]">
                    <Clock className="h-3.5 w-3.5" />
                    {locale === 'zh-TW' ? '出生當地鐘錶時間 (24H)' : 'Local Birth Clock Time (24H)'}
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={Boolean(value.birthTimeUnknown)}
                      onChange={(e) => update({ birthTimeUnknown: e.target.checked })}
                      className="accent-[#d4af63]"
                    />
                    {locale === 'zh-TW' ? '不確定出生時間' : 'Unknown time'}
                  </label>
                </div>
                <input
                  type="time"
                  value={value.birthTime}
                  disabled={Boolean(value.birthTimeUnknown)}
                  onChange={(e) => update({ birthTime: e.target.value })}
                  className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono-astro text-sm text-white outline-none focus:border-[#d4af63] disabled:opacity-40"
                />
                {!value.birthTimeUnknown && (
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{locale === 'zh-TW' ? '時間精準度範圍：' : 'Time uncertainty:'}</span>
                    {[0, 15, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => update({ birthTimeUncertaintyMinutes: m })}
                        className={`rounded px-2 py-0.5 font-mono-astro transition ${
                          (value.birthTimeUncertaintyMinutes ?? 15) === m
                            ? 'bg-[#d4af63]/25 text-[#f8e7bc] border border-[#d4af63]/50'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {m === 0 ? (locale === 'zh-TW' ? '出生證明精確' : 'Exact') : `±${m}m`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Offline City Search */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#f0d593]">
                  <MapPin className="h-3.5 w-3.5" />
                  {locale === 'zh-TW'
                    ? '出生地點（內建 7,329 城市離線經緯度與歷史夏令時間庫）'
                    : 'Birth City (7,329 Offline Cities · Exact Lat/Lng & Historical DST)'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowCustomCoords((v) => !v)}
                  className="text-[11px] text-emerald-300 underline-offset-2 hover:underline"
                >
                  {showCustomCoords
                    ? locale === 'zh-TW'
                      ? '隱藏手動經緯度'
                      : 'Hide custom coords'
                    : locale === 'zh-TW'
                    ? '手動微調經緯度'
                    : 'Fine-tune Lat/Lng'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d4af63]/40 bg-[#d4af63]/10 px-3.5 py-2 text-xs">
                <div>
                  <span className="text-slate-400">{locale === 'zh-TW' ? '已選城市：' : 'Selected: '}</span>
                  <strong className="text-[#f8e7bc]">
                    {locale === 'zh-TW'
                      ? `${value.city.nameZh} (${value.city.nameEn}), ${value.city.countryZh}`
                      : `${value.city.nameEn}, ${value.city.countryEn}`}
                  </strong>
                </div>
                <div className="font-mono-astro text-[11px] text-emerald-300">
                  {value.city.lat.toFixed(4)}°, {value.city.lng.toFixed(4)}° · {value.city.timezone}
                </div>
              </div>

              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={
                  locale === 'zh-TW'
                    ? '輸入中英文城市搜尋（例：台北、香港、東京、New York、London...）'
                    : 'Search offline city (e.g., Taipei, Hong Kong, Tokyo, New York, London...)'
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#d4af63]"
              />

              <div className="flex flex-wrap gap-1.5">
                {cityResults.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleCitySelect(c)}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                      value.city.id === c.id
                        ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {locale === 'zh-TW' ? `${c.nameZh} · ${c.countryZh}` : `${c.nameEn}, ${c.countryEn}`}
                  </button>
                ))}
              </div>

              {showCustomCoords && (
                <div className="grid gap-3 border-t border-slate-800 pt-3 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] text-slate-400">Latitude (°N positive)</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={value.city.lat}
                      onChange={(e) =>
                        update({ city: { ...value.city, lat: parseFloat(e.target.value) || 0 } })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono-astro text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">Longitude (°E positive)</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={value.city.lng}
                      onChange={(e) =>
                        update({ city: { ...value.city, lng: parseFloat(e.target.value) || 0 } })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono-astro text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">IANA Timezone</label>
                    <input
                      type="text"
                      value={value.city.timezone}
                      onChange={(e) =>
                        update({ city: { ...value.city, timezone: e.target.value } })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono-astro text-xs text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Gender & Target Forecast Year */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW'
                    ? '命盤陰陽性別（用於八字大運順逆與紫微排盤）'
                    : 'Chart Polarity / Gender (For BaZi Da Yun & Zi Wei Rules)'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['male', 'female'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => update({ gender: g })}
                      className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                        value.gender === g
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-700 bg-slate-950/70 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {g === 'male'
                        ? locale === 'zh-TW'
                          ? '乾造・男 (Male)'
                          : 'Male (Yang / Qian)'
                        : locale === 'zh-TW'
                        ? '坤造・女 (Female)'
                        : 'Female (Yin / Kun)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '主要推算流年年份（生成全年 12 流月詳批）' : 'Target Forecast Year (Generates Full 12-Month Curve)'}
                </label>
                <input
                  type="number"
                  min={2020}
                  max={2040}
                  value={value.targetYear || new Date().getFullYear()}
                  onChange={(e) => update({ targetYear: parseInt(e.target.value, 10) || 2026 })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono-astro text-sm text-white outline-none focus:border-[#d4af63]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: IDENTITY, LIFE CONTEXT, SYNASTRY & CALCULATION RULES */}
        {step === 2 && (
          <div key="s2" className="step-enter space-y-6">
            <p className="text-xs text-slate-400">
              {locale === 'zh-TW'
                ? '以下皆為選填欄位，填寫愈細緻，系統生成的宗師剖析、行業建議與感情策略將愈貼合您的真實狀態（100% 僅留存於本機記憶體）。'
                : 'All fields below are optional—adding context sharpens your tailored career, relationship, MBTI cross-check, and synastry advice (100% local RAM only).'}
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '繁體中文姓名（選填・啟動康熙姓名學）' : 'Traditional Chinese Name (Optional · Nameology)'}
                </label>
                <input
                  type="text"
                  value={value.chineseName || ''}
                  onChange={(e) => update({ chineseName: e.target.value })}
                  placeholder={locale === 'zh-TW' ? '例如：陳明志' : 'e.g. 陳明志'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af63]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '英文護照／常用全名（選填・啟動完整靈數）' : 'Full English Name (Optional · Full Numerology)'}
                </label>
                <input
                  type="text"
                  value={value.englishName || ''}
                  onChange={(e) => update({ englishName: e.target.value })}
                  placeholder="e.g. Alex Ming-Chih Chen"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af63]"
                />
              </div>
            </div>

            {/* Optional Life Context (Career Stage, Relationship Status, MBTI) */}
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="text-xs font-semibold text-[#f0d593]">
                {locale === 'zh-TW'
                  ? '個人現況與心理類型（選填・讓建議高度貼合你目前的真實處境）'
                  : 'Personal Context & MBTI (Optional · Tailors Deep Strategy Advice)'}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-[11px] text-slate-400">
                    {locale === 'zh-TW' ? '目前職涯階段' : 'Career Stage'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'employed', zh: '在職發展', en: 'Employed' },
                        { id: 'entrepreneur', zh: '創業經營', en: 'Founder' },
                        { id: 'transition', zh: '轉職探索期', en: 'Pivoting' },
                        { id: 'freelance', zh: '自由業/接案', en: 'Freelance' },
                        { id: 'executive', zh: '高階管理', en: 'Executive' },
                        { id: 'student', zh: '在學進修', en: 'Student' },
                      ] as { id: CareerStage; zh: string; en: string }[]
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          update({ careerStage: value.careerStage === item.id ? undefined : item.id })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.careerStage === item.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? item.zh : item.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] text-slate-400">
                    {locale === 'zh-TW' ? '目前感情狀態' : 'Relationship Status'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'single', zh: '單身', en: 'Single' },
                        { id: 'dating', zh: '交往中', en: 'Dating' },
                        { id: 'married', zh: '已婚/伴侶', en: 'Married' },
                        { id: 'complicated', zh: '曖昧/磨合期', en: 'Complicated' },
                      ] as { id: RelationshipStatus; zh: string; en: string }[]
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          update({
                            relationshipStatus: value.relationshipStatus === item.id ? undefined : item.id,
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.relationshipStatus === item.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? item.zh : item.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? 'MBTI 16 型人格（選填・進行心理 × 命理交叉校驗）'
                    : 'MBTI Type (Optional · Cross-Validated Against Charts)'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'INTJ', 'INTP', 'ENTJ', 'ENTP',
                    'INFJ', 'INFP', 'ENFJ', 'ENFP',
                    'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
                    'ISTP', 'ISFP', 'ESTP', 'ESFP',
                  ].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => update({ mbti: value.mbti === m ? undefined : m })}
                      className={`rounded-md border px-2 py-0.5 font-mono-astro text-[11px] transition ${
                        value.mbti === m
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional Palmistry & Physiognomy Self-Check (麻衣神相) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
              <div className="text-xs font-semibold text-[#f0d593]">
                ✋ {locale === 'zh-TW' ? '手相與面相自評（選填・啟動麻衣神相「相命合參」）' : 'Palmistry & Face Reading Self-Check (Optional)'}
              </div>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-400">{locale === 'zh-TW' ? '五行手型' : 'Hand Shape'}</label>
                  <select
                    value={value.palmistryFace?.handShape || ''}
                    onChange={(e) =>
                      update({
                        palmistryFace: {
                          ...value.palmistryFace,
                          handShape: (e.target.value || undefined) as NonNullable<PredictionInput['palmistryFace']>['handShape'],
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="">{locale === 'zh-TW' ? '自動由命盤推演' : 'Auto from Chart'}</option>
                    <option value="wood">{locale === 'zh-TW' ? '木形手（修長靈秀）' : 'Wood (Slender)'}</option>
                    <option value="fire">{locale === 'zh-TW' ? '火形手（掌長指尖）' : 'Fire (Tapered)'}</option>
                    <option value="earth">{locale === 'zh-TW' ? '土形手（掌方厚實）' : 'Earth (Square/Solid)'}</option>
                    <option value="metal">{locale === 'zh-TW' ? '金形手（骨節分明）' : 'Metal (Defined)'}</option>
                    <option value="water">{locale === 'zh-TW' ? '水形手（圓潤柔軟）' : 'Water (Supple)'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">{locale === 'zh-TW' ? '智慧線走向' : 'Head Line'}</label>
                  <select
                    value={value.palmistryFace?.headLine || ''}
                    onChange={(e) =>
                      update({
                        palmistryFace: {
                          ...value.palmistryFace,
                          headLine: (e.target.value || undefined) as NonNullable<PredictionInput['palmistryFace']>['headLine'],
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="">{locale === 'zh-TW' ? '未選填' : 'Skip'}</option>
                    <option value="straight">{locale === 'zh-TW' ? '平直清晰（理性邏輯）' : 'Straight (Logical)'}</option>
                    <option value="sloped">{locale === 'zh-TW' ? '微彎向下（創意直覺）' : 'Sloped (Creative)'}</option>
                    <option value="forked">{locale === 'zh-TW' ? '尾端分叉（理感雙核）' : 'Forked (Dual-Core)'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">{locale === 'zh-TW' ? '鼻準（財帛宮面相）' : 'Nose (Wealth Palace)'}</label>
                  <select
                    value={value.palmistryFace?.noseBridge || ''}
                    onChange={(e) =>
                      update({
                        palmistryFace: {
                          ...value.palmistryFace,
                          noseBridge: (e.target.value || undefined) as NonNullable<PredictionInput['palmistryFace']>['noseBridge'],
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="">{locale === 'zh-TW' ? '未選填' : 'Skip'}</option>
                    <option value="highFull">{locale === 'zh-TW' ? '挺拔有肉（獨當一面）' : 'Strong & Full'}</option>
                    <option value="roundedTip">{locale === 'zh-TW' ? '鼻頭圓潤（人緣偏財）' : 'Rounded Tip'}</option>
                    <option value="straightLean">{locale === 'zh-TW' ? '清秀挺直（專業美感）' : 'Straight & Refined'}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Optional 2-Person Partner / Co-Founder Synastry */}
            <div className="rounded-xl border border-[#d4af63]/25 bg-slate-950/60 p-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[#f0d593]">
                <span>
                  ✦{' '}
                  {locale === 'zh-TW'
                    ? '加開「雙人緣分／商業合夥合盤分析」（選填對象生日）'
                    : 'Enable 2-Person Synastry / Compatibility Analysis (Optional)'}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(value.partner?.enabled)}
                  onChange={(e) =>
                    update({
                      partner: {
                        enabled: e.target.checked,
                        relationshipType: value.partner?.relationshipType || 'romance',
                        birthDate: value.partner?.birthDate || '1991-06-15',
                        gender: value.partner?.gender || (value.gender === 'male' ? 'female' : 'male'),
                        label: value.partner?.label || '',
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#d4af63]"
                />
              </label>

              {value.partner?.enabled && (
                <div className="grid gap-3 pt-1 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] text-slate-400">
                      {locale === 'zh-TW' ? '對象關係類型' : 'Relationship Type'}
                    </label>
                    <select
                      value={value.partner.relationshipType}
                      onChange={(e) =>
                        update({
                          partner: {
                            ...value.partner!,
                            relationshipType: e.target.value as 'romance' | 'business' | 'family',
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                    >
                      <option value="romance">{locale === 'zh-TW' ? '感情伴侶 / 暗戀對象' : 'Romantic Partner'}</option>
                      <option value="business">{locale === 'zh-TW' ? '商業合夥人 / 搭檔' : 'Business Co-Founder'}</option>
                      <option value="family">{locale === 'zh-TW' ? '家人至親' : 'Family Member'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">
                      {locale === 'zh-TW' ? '對方國曆生日' : 'Partner Birth Date'}
                    </label>
                    <input
                      type="date"
                      value={value.partner.birthDate}
                      onChange={(e) =>
                        update({ partner: { ...value.partner!, birthDate: e.target.value } })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-astro text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400">
                      {locale === 'zh-TW' ? '稱呼代號（選填）' : 'Nickname (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={value.partner.label || ''}
                      onChange={(e) =>
                        update({ partner: { ...value.partner!, label: e.target.value } })
                      }
                      placeholder={locale === 'zh-TW' ? '例：伴侶 A / 合夥人' : 'e.g. Partner / Co-founder'}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-2 text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '子時換日流派規則 (23:00–23:59)' : 'Zi-Hour (23:00–23:59) Day Pillar Rule'}
                </div>
                <div className="space-y-2 text-xs">
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 p-2.5 hover:border-[#d4af63]/40">
                    <input
                      type="radio"
                      checked={value.ziHourRule === 'split'}
                      onChange={() => update({ ziHourRule: 'split' })}
                      className="mt-0.5 accent-[#d4af63]"
                    />
                    <span>
                      <strong className="text-slate-100">
                        {locale === 'zh-TW' ? '區分早／晚子時（推薦正統派）' : 'Split Early/Late Zi Hour (Recommended)'}
                      </strong>
                      <span className="block text-[11px] text-slate-400">
                        {locale === 'zh-TW' ? '23:00–23:59 維持當日日柱，00:00 才換日。' : 'Keeps same Day Pillar during 23:00–23:59; shifts at 00:00.'}
                      </span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 p-2.5 hover:border-[#d4af63]/40">
                    <input
                      type="radio"
                      checked={value.ziHourRule === 'nextDay'}
                      onChange={() => update({ ziHourRule: 'nextDay' })}
                      className="mt-0.5 accent-[#d4af63]"
                    />
                    <span>
                      <strong className="text-slate-100">
                        {locale === 'zh-TW' ? '23:00 直接換次日日柱' : 'Advance Day Pillar at 23:00'}
                      </strong>
                      <span className="block text-[11px] text-slate-400">
                        {locale === 'zh-TW' ? '部分傳統盲派與子平流派採用。' : 'Used by classical schools starting the next day at 23:00.'}
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-2 text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '西洋占星分宮制 (House System)' : 'Western Astrology House System'}
                </div>
                <div className="space-y-2 text-xs">
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 p-2.5 hover:border-[#d4af63]/40">
                    <input
                      type="radio"
                      checked={value.houseSystem === 'placidus'}
                      onChange={() => update({ houseSystem: 'placidus' })}
                      className="mt-0.5 accent-[#d4af63]"
                    />
                    <span>
                      <strong className="text-slate-100">
                        {locale === 'zh-TW' ? 'Placidus 普拉西德制（現代主流）' : 'Placidus (Modern Standard)'}
                      </strong>
                      <span className="block text-[11px] text-slate-400">
                        {locale === 'zh-TW' ? '依出生緯度精確迭代求解晝夜半弧。' : 'Iterative semi-arc cusps sensitive to exact latitude.'}
                      </span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 p-2.5 hover:border-[#d4af63]/40">
                    <input
                      type="radio"
                      checked={value.houseSystem === 'alcabitius'}
                      onChange={() => update({ houseSystem: 'alcabitius' })}
                      className="mt-0.5 accent-[#d4af63]"
                    />
                    <span>
                      <strong className="text-slate-100">
                        {locale === 'zh-TW' ? 'Alcabitius 阿卡比特制（星闕／古典推運推薦）' : 'Alcabitius (Classical Medieval / Horosa Default)'}
                      </strong>
                      <span className="block text-[11px] text-slate-400">
                        {locale === 'zh-TW' ? '依上升點赤道半弧三等分，古典推運與阿拉伯占星標準。' : 'Equatorial semi-arc trisection favored in classical predictive astrology.'}
                      </span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-800 p-2.5 hover:border-[#d4af63]/40">
                    <input
                      type="radio"
                      checked={value.houseSystem === 'wholeSign'}
                      onChange={() => update({ houseSystem: 'wholeSign' })}
                      className="mt-0.5 accent-[#d4af63]"
                    />
                    <span>
                      <strong className="text-slate-100">
                        {locale === 'zh-TW' ? 'Whole Sign 整宮制（古希臘占星）' : 'Whole Sign (Hellenistic Classical)'}
                      </strong>
                      <span className="block text-[11px] text-slate-400">
                        {locale === 'zh-TW' ? '每宮對應完整 30° 星座，極高緯度亦穩健。' : 'One whole 30° sign per house; ideal at any latitude.'}
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: LIVE DIVINATION & FOCUS */}
        {step === 3 && (
          <div key="s3" className="step-enter space-y-6">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#f0d593]">
                {locale === 'zh-TW' ? '本次最想深度聚焦的領域' : 'Primary Focus Area'}
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(FOCUS_LABELS) as FocusArea[]).map((fa) => (
                  <button
                    key={fa}
                    type="button"
                    onClick={() => update({ focusArea: fa })}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      value.focusArea === fa
                        ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {FOCUS_LABELS[fa][locale]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                {locale === 'zh-TW'
                  ? '心中默念的具體問題（選填・供易經／塔羅／盧恩共振解讀）'
                  : 'Specific Question in Mind (Optional · Focuses I Ching, Tarot & Runes)'}
              </label>
              <input
                type="text"
                value={value.userQuestion || ''}
                onChange={(e) => update({ userQuestion: e.target.value })}
                placeholder={
                  locale === 'zh-TW'
                    ? '例：今年是否適合啟動新事業合作或轉換跑道？'
                    : 'e.g. Should I launch a new venture or pivot roles this year?'
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af63]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#d4af63]/30 bg-slate-950/70 p-4 space-y-3">
                <div className="text-xs font-bold text-[#f8e7bc]">
                  ✦ {locale === 'zh-TW' ? '塔羅牌即時抽牌 (78張)' : 'Live Tarot Draw (78 Cards)'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? '使用瀏覽器硬體加密亂數 (Web Crypto RNG) 現場洗牌抽取。'
                    : 'Drawn live via hardware Web Crypto RNG.'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDrawTarot(3)}
                    className="flex-1 rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/15 py-2 text-xs font-semibold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                  >
                    {locale === 'zh-TW' ? '抽 3 張牌陣' : 'Draw 3 Cards'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDrawTarot(5)}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#d4af63]/50"
                  >
                    {locale === 'zh-TW' ? '抽 5 張深度陣' : 'Draw 5 Cards'}
                  </button>
                </div>
                {value.tarotDraw && value.tarotDraw.length > 0 && (
                  <div className="space-y-1 border-t border-slate-800 pt-2 text-[11px]">
                    {value.tarotDraw.map((c, i) => (
                      <div key={i} className="flex justify-between text-emerald-300">
                        <span>{TAROT_DECK[c.cardId]?.name[locale]}</span>
                        <span className="text-slate-400">
                          {c.reversed ? (locale === 'zh-TW' ? '逆' : 'Rev') : locale === 'zh-TW' ? '正' : 'Up'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#d4af63]/30 bg-slate-950/70 p-4 space-y-3">
                <div className="text-xs font-bold text-[#f8e7bc]">
                  ☰ {locale === 'zh-TW' ? '易經六爻銅錢搖卦' : 'I Ching 3-Coin Hexagram Cast'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? '靜心點擊搖出六爻（若略過將自動採用真太陽時「梅花易數」起卦）。'
                    : 'Cast 6 lines with 3-coin odds (or auto-uses True Solar Plum Blossom).'}
                </p>
                <button
                  type="button"
                  onClick={handleTossIChing}
                  className="w-full rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/15 py-2 text-xs font-semibold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                >
                  {value.ichingCoins
                    ? locale === 'zh-TW'
                      ? '重新搖出六爻卦象'
                      : 'Recast 6 Hexagram Lines'
                    : locale === 'zh-TW'
                    ? '誠心搖卦（六爻一次成卦）'
                    : 'Cast 6 Lines Now'}
                </button>
                {value.ichingCoins && (
                  <div className="flex justify-between border-t border-slate-800 pt-2 font-mono-astro text-[11px] text-emerald-300">
                    <span>{locale === 'zh-TW' ? '初→上爻：' : 'Lines 1–6:'}</span>
                    <span>{value.ichingCoins.join(' · ')}</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#d4af63]/30 bg-slate-950/70 p-4 space-y-3">
                <div className="text-xs font-bold text-[#f8e7bc]">
                  ᚱ {locale === 'zh-TW' ? '北歐盧恩三女神抽石' : 'Elder Futhark 3-Rune Cast'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? '從 24 顆古北歐符文石中抽取過去、當下與未來趨勢。'
                    : 'Draw 3 Norn rune stones (Origin, Present Pivot, Path).'}
                </p>
                <button
                  type="button"
                  onClick={handleDrawRunes}
                  className="w-full rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/15 py-2 text-xs font-semibold text-[#f8e7bc] transition hover:bg-[#d4af63]/25"
                >
                  {value.runeDraw
                    ? locale === 'zh-TW'
                      ? '重新抽取盧恩石'
                      : 'Redraw 3 Runes'
                    : locale === 'zh-TW'
                    ? '抽取三顆盧恩符文石'
                    : 'Draw 3 Rune Stones'}
                </button>
                {value.runeDraw && (
                  <div className="flex justify-around border-t border-slate-800 pt-2 text-base text-emerald-300">
                    {value.runeDraw.map((r, i) => (
                      <span key={i} title={ELDER_FUTHARK[r.runeId]?.name[locale]}>
                        {ELDER_FUTHARK[r.runeId]?.symbol}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Lenormand 36-Card Live Draw */}
              <div className="rounded-xl border border-sky-400/30 bg-slate-950/70 p-4 space-y-3">
                <div className="text-xs font-bold text-sky-200">
                  🍀 {locale === 'zh-TW' ? '雷諾曼 36 牌現場抽五張' : 'Lenormand 5-Card Live Line'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? '歐洲最精準的現實事件占卜系統，現場抽取 5 張串聯解碼。'
                    : 'Draw 5 cards from the 36-card Lenormand deck for pair-chained foresight.'}
                </p>
                <button
                  type="button"
                  onClick={handleDrawLenormand}
                  className="w-full rounded-lg border border-sky-400/50 bg-sky-500/15 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
                >
                  {value.lenormandDraw
                    ? locale === 'zh-TW'
                      ? '重新抽取雷諾曼 5 牌陣'
                      : 'Redraw 5 Lenormand Cards'
                    : locale === 'zh-TW'
                    ? '現場抽取 5 張雷諾曼牌'
                    : 'Draw 5 Lenormand Cards'}
                </button>
                {value.lenormandDraw && (
                  <div className="flex justify-around border-t border-slate-800 pt-2 text-base">
                    {value.lenormandDraw.cardIds.map((id, i) => {
                      const c = LENORMAND_DECK[(id - 1) % 36];
                      return (
                        <span key={i} title={locale === 'zh-TW' ? c.zh : c.en}>
                          {c.symbol}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* AstroDice Live Roll */}
              <div className="rounded-xl border border-emerald-400/30 bg-slate-950/70 p-4 space-y-3 md:col-span-2">
                <div className="text-xs font-bold text-emerald-200">
                  🎲 {locale === 'zh-TW' ? '西洋占星骰子三維擲骰（行星 × 星座 × 宮位）' : 'Live AstroDice Roll (Planet × Sign × House)'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {locale === 'zh-TW'
                    ? '針對你的問題現場投擲三顆 12 面占星骰，瞬間給出行動策略與發生領域。'
                    : 'Roll three 12-sided AstroDice via Web Crypto RNG for instant tactical clarity.'}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRollDice}
                    className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    {value.astroDice
                      ? locale === 'zh-TW'
                        ? '重新擲出占星骰子'
                        : 'Reroll AstroDice'
                      : locale === 'zh-TW'
                      ? '立即擲出三顆占星骰子'
                      : 'Roll 3 AstroDice Now'}
                  </button>
                  {value.astroDice && (
                    <span className="font-mono-astro text-xs text-emerald-300">
                      ✓ {locale === 'zh-TW' ? `已鎖定：行星#${value.astroDice.planetIdx + 1} · 星座#${value.astroDice.signIdx + 1} · 第${value.astroDice.houseNum}宮` : `Locked: Planet #${value.astroDice.planetIdx + 1} · Sign #${value.astroDice.signIdx + 1} · House ${value.astroDice.houseNum}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CURRENT 5-DIMENSION REALITY + CALIBRATION / RECTIFICATION */}
        {step === 4 && (
          <div key="s4" className="step-enter space-y-6">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3.5 text-xs text-emerald-200">
              <ShieldCheck className="mr-1.5 inline h-4 w-4" />
              {locale === 'zh-TW'
                ? '現行五維實況 ＋ 定盤校準（選填）：勾選您目前的真實性格狀態、健康、財富、事業與感情近況，系統將把「現實處境 × 24 大門派先天命盤」直接比對，開出最精準的專屬調頻處方！'
                : 'Current 5-Dimension Reality + Rectification (Optional): Share your current state across personality, health, wealth, career, and love so all 24 schools deliver razor-sharp prescriptions.'}
            </div>

            {/* Current 5-Dimension Reality Selector */}
            <div className="space-y-4 rounded-xl border border-[#d4af63]/30 bg-slate-950/65 p-4 text-xs">
              <div className="font-bold text-[#f8e7bc]">
                ✦ {locale === 'zh-TW' ? '一、現行五維實況速檢（性格・健康・財富・事業・感情）' : 'I. Current 5-Dimension Reality Check'}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* 1. Personality */}
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '現行人物性格／心理狀態' : 'Current Personality / Mindset'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'driven', zh: '積極衝刺・企圖心強', en: 'Driven' },
                        { id: 'balanced', zh: '平穩從容・身心協調', en: 'Balanced' },
                        { id: 'reflective', zh: '內省沉澱・思考期', en: 'Reflective' },
                        { id: 'seekingChange', zh: '渴望突破・醞釀蛻變', en: 'Seeking Change' },
                        { id: 'anxious', zh: '內耗焦慮・想太多', en: 'Anxious' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          update({
                            currentReality: {
                              ...value.currentReality,
                              personalityMood: value.currentReality?.personalityMood === opt.id ? undefined : opt.id,
                            },
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.currentReality?.personalityMood === opt.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? opt.zh : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Health */}
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '現行健康與體能近況' : 'Current Health & Vitality'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'vital', zh: '體力充沛良好', en: 'Vital' },
                        { id: 'sleepFatigue', zh: '淺眠失眠・易累', en: 'Sleep/Fatigue' },
                        { id: 'digestion', zh: '腸胃脾胃敏感', en: 'Digestion' },
                        { id: 'neckShoulder', zh: '肩頸緊繃僵硬', en: 'Neck/Shoulder' },
                        { id: 'emotionalStress', zh: '情緒壓力偏高', en: 'Emotional Stress' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          update({
                            currentReality: {
                              ...value.currentReality,
                              healthFocus: value.currentReality?.healthFocus === opt.id ? undefined : opt.id,
                            },
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.currentReality?.healthFocus === opt.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? opt.zh : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Wealth */}
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '現行財富與現金流狀況' : 'Current Wealth & Cashflow'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'tightDebt', zh: '現金緊繃/負債', en: 'Tight/Debt' },
                        { id: 'buildingSavings', zh: '穩步累積儲蓄', en: 'Building Savings' },
                        { id: 'steady', zh: '收支穩健小康', en: 'Steady' },
                        { id: 'investingGrowth', zh: '資產擴張投資中', en: 'Investing Growth' },
                        { id: 'seekingBreakthrough', zh: '瓶頸・求財富翻倍', en: 'Seeking Breakthrough' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          update({
                            currentReality: {
                              ...value.currentReality,
                              wealthState: value.currentReality?.wealthState === opt.id ? undefined : opt.id,
                            },
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.currentReality?.wealthState === opt.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? opt.zh : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Career */}
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '現行事業／工作痛點' : 'Current Career Pulse'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'rising', zh: '順風上升受肯定', en: 'Rising' },
                        { id: 'bottleneck', zh: '天花板停滯卡關', en: 'Bottleneck' },
                        { id: 'burnout', zh: '高壓耗竭倦怠', en: 'Burnout' },
                        { id: 'officePolitics', zh: '職場人際政治', en: 'Politics' },
                        { id: 'launchingNew', zh: '籌備創業/新賽道', en: 'Launching New' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          update({
                            currentReality: {
                              ...value.currentReality,
                              careerPulse: value.currentReality?.careerPulse === opt.id ? undefined : opt.id,
                            },
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.currentReality?.careerPulse === opt.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? opt.zh : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Love + Optional Self Note */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '現行感情與人際溫度' : 'Current Love / Relationship Pulse'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'seekingMatch', zh: '渴望遇見正緣', en: 'Seeking Match' },
                        { id: 'harmonious', zh: '甜蜜穩定支持', en: 'Harmonious' },
                        { id: 'communicationGap', zh: '溝通磨合考驗', en: 'Communication Gap' },
                        { id: 'fadingSpark', zh: '平淡需升溫', en: 'Needs Spark' },
                        { id: 'selfFocus', zh: '專注自我隨緣', en: 'Self-Focused' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          update({
                            currentReality: {
                              ...value.currentReality,
                              lovePulse: value.currentReality?.lovePulse === opt.id ? undefined : opt.id,
                            },
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                          value.currentReality?.lovePulse === opt.id
                            ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {locale === 'zh-TW' ? opt.zh : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#f0d593]">
                    {locale === 'zh-TW' ? '補充一句你目前的真實感受或目標（選填）' : 'One-Line Personal Context Note (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={value.currentReality?.selfNote || ''}
                    onChange={(e) =>
                      update({ currentReality: { ...value.currentReality, selfNote: e.target.value } })
                    }
                    placeholder={
                      locale === 'zh-TW'
                        ? '例：最近睡眠較差，正考慮年底創業並改善現金流'
                        : 'e.g. Sleeping lightly lately, planning a Q4 venture launch'
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63]"
                  />
                </div>
              </div>
            </div>

            <div className="text-xs font-bold text-[#f8e7bc]">
              ✦ {locale === 'zh-TW' ? '二、出生時辰定盤校準（驗證八字大運與人類圖權威）' : 'II. Birth-Time Rectification Check'}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '1. 面對重大抉擇時，最讓你事後滿意的決策模式？' : '1. Which decision style consistently gives you the best results?'}
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'gut', zh: '當下直覺／腹部感應', en: 'Instant Gut / Instinct' },
                    { id: 'emotional', zh: '睡一覺等情緒沉澱清明', en: 'Wait for Emotional Clarity' },
                    { id: 'analytical', zh: '邏輯拆解與數據盤點', en: 'Analytical Research' },
                    { id: 'wait', zh: '等待被看見或長週期觀察', en: 'Wait for Invitation / Cycle' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        update({
                          calibration: {
                            ...value.calibration,
                            decisionStyle: opt.id as NonNullable<PredictionInput['calibration']>['decisionStyle'],
                          },
                        })
                      }
                      className={`rounded-lg border p-2.5 text-left transition ${
                        value.calibration?.decisionStyle === opt.id
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300'
                      }`}
                    >
                      {locale === 'zh-TW' ? opt.zh : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '2. 您日常最自然的精力與工作節律？' : '2. Your most natural work & energy cadence?'}
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'steady', zh: '喜歡熱愛的事能持續續航', en: 'Steady Sustaining Engine' },
                    { id: 'bursts', zh: '高強度爆發推進＋快速切換', en: 'High-Output Bursts' },
                    { id: 'guide', zh: '擅長看透系統並指導他人', en: 'Focused Guiding & Strategy' },
                    { id: 'reflective', zh: '深受環境影響需大量留白', en: 'Reflective & Environment-Led' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        update({
                          calibration: {
                            ...value.calibration,
                            energyRhythm: opt.id as NonNullable<PredictionInput['calibration']>['energyRhythm'],
                          },
                        })
                      }
                      className={`rounded-lg border p-2.5 text-left transition ${
                        value.calibration?.energyRhythm === opt.id
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300'
                      }`}
                    >
                      {locale === 'zh-TW' ? opt.zh : opt.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW'
                    ? '3. 過去人生中印象最深刻的重大轉折年份（選填，用於比對大運換運點）'
                    : '3. One past major life turning-point year (Optional · verifies Da Yun shifts)'}
                </label>
                <input
                  type="number"
                  min={1950}
                  max={2026}
                  placeholder="e.g. 2020"
                  value={value.calibration?.majorTurningYear || ''}
                  onChange={(e) =>
                    update({
                      calibration: {
                        ...value.calibration,
                        majorTurningYear: e.target.value ? parseInt(e.target.value, 10) : null,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono-astro text-sm text-white outline-none focus:border-[#d4af63]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#f0d593]">
                  {locale === 'zh-TW' ? '4. 目前身心壓力指數 (1 輕鬆 — 5 高壓)' : '4. Current Stress Level (1 Calm — 5 High)'}
                </label>
                <div className="flex gap-2">
                  {([1, 2, 3, 4, 5] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        update({ calibration: { ...value.calibration, currentStressLevel: lvl } })
                      }
                      className={`flex-1 rounded-xl border py-2.5 font-mono-astro text-sm font-bold transition ${
                        (value.calibration?.currentStressLevel || 3) === lvl
                          ? 'border-[#d4af63] bg-[#d4af63]/20 text-[#f8e7bc]'
                          : 'border-slate-800 bg-slate-950/70 text-slate-400'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pre-Calculation Clarification Gate (缺什麼先追問你・排盤口徑預檢) */}
        {(() => {
          const missingItems: { stepTarget: 1 | 2 | 3 | 4; severity: 'warn' | 'info'; zh: string; en: string }[] = [];
          let score = 100;
          if (value.birthTimeUnknown) {
            score -= 26;
            missingItems.push({
              stepTarget: 1,
              severity: 'warn',
              zh: '出生精確時辰未填（紫微、上升點、八字時柱、奇門將降級；建議補填或於結果頁使用「生時校正表」）',
              en: 'Exact birth time omitted (Zi Wei, Ascendant, BaZi Hour & Qi Men degraded—fill Step 1 or use Rectification Table)',
            });
          }
          if (!value.chineseName?.trim()) {
            score -= 8;
            missingItems.push({
              stepTarget: 2,
              severity: 'info',
              zh: '繁體中文姓名未填（康熙五格姓名學將自動標記「跳過」，不強行臆測）',
              en: 'Chinese name empty (Kangxi Nameology will honestly mark as Skipped)',
            });
          }
          if (!value.englishName?.trim()) {
            score -= 6;
            missingItems.push({
              stepTarget: 2,
              severity: 'info',
              zh: '英文全名未填（靈數表現數／靈魂渴望數暫以主命數取代）',
              en: 'English name empty (Numerology Expression/Soul Urge optional)',
            });
          }
          if (!value.userQuestion?.trim()) {
            score -= 4;
            missingItems.push({
              stepTarget: 3,
              severity: 'info',
              zh: '未輸入具體單一問題（將輸出「年度全盤綜合」；輸入具體問題可啟動「先直答」專斷）',
              en: 'No custom question entered (runs comprehensive annual reading; add a question for Direct Verdict mode)',
            });
          }
          if (!value.currentReality?.careerPulse && !value.currentReality?.personalityMood) {
            score -= 4;
            missingItems.push({
              stepTarget: 4,
              severity: 'info',
              zh: '尚未勾選「現行五維狀態」（補填後可開啟先天命盤 vs 現實偏離處方）',
              en: 'Current 5-Dimension Reality not checked (fill Step 4 to unlock Natal-vs-Reality Prescription)',
            });
          }
          const houseLabel =
            value.houseSystem === 'alcabitius'
              ? 'Alcabitius 古典制'
              : value.houseSystem === 'wholeSign'
              ? 'Whole Sign 整宮制'
              : 'Placidus 分宮制';
          const ziLabel = value.ziHourRule === 'split' ? '晚子時分日 (00:00換日)' : '過子時換日 (23:00換日)';

          return (
            <div className="mt-6 rounded-xl border border-[#d4af63]/35 bg-slate-950/85 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[#f8e7bc]">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>
                    {locale === 'zh-TW'
                      ? '起盤前澄清閘門・缺項核對與口徑確認（絕不瞎猜補數）'
                      : 'Pre-Chart Clarification Gate · Missing Facts & Rule Check'}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono-astro text-[11px] font-bold ${
                    score >= 88
                      ? 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {locale === 'zh-TW' ? `資料完整度 ${score}%` : `Completeness ${score}%`}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-slate-300">
                <span className="rounded bg-slate-900 px-2 py-0.5">
                  {locale === 'zh-TW' ? `口徑：${ziLabel}` : `Zi Rule: ${value.ziHourRule}`}
                </span>
                <span className="rounded bg-slate-900 px-2 py-0.5">
                  {locale === 'zh-TW' ? `宮制：${houseLabel}` : `Houses: ${value.houseSystem}`}
                </span>
                <span className="rounded bg-slate-900 px-2 py-0.5">
                  {locale === 'zh-TW' ? '黃道：回歸＋恒星Lahiri雙軌' : 'Zodiac: Tropical + Sidereal'}
                </span>
                <span className="rounded bg-slate-900 px-2 py-0.5">
                  {locale === 'zh-TW' ? `地點：${value.city.nameZh} (${value.city.timezone})` : `Place: ${value.city.nameEn}`}
                </span>
              </div>

              {missingItems.length > 0 ? (
                <div className="mt-3 space-y-1.5">
                  {missingItems.map((m, i) => (
                    <div
                      key={i}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        m.severity === 'warn'
                          ? 'border-amber-500/45 bg-amber-950/30 text-amber-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300'
                      }`}
                    >
                      <span>
                        {m.severity === 'warn' ? '⚠ ' : '• '}
                        {locale === 'zh-TW' ? m.zh : m.en}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(m.stepTarget)}
                        className="shrink-0 rounded border border-[#d4af63]/45 bg-[#d4af63]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#f0d593] hover:bg-[#d4af63]/20"
                      >
                        {locale === 'zh-TW' ? `前往補填 (Step ${m.stepTarget})` : `Fill Step ${m.stepTarget}`}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2.5 rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-1.5 text-[11px] text-emerald-200">
                  ✓ {locale === 'zh-TW' ? '所有關鍵事實與個人脈絡皆已補齊，28 大全門派將以 100% 滿血精度演算！' : 'All key facts & context provided — ready for 100% full-precision 28-school calculation!'}
                </div>
              )}
            </div>
          );
        })()}

        {/* Wizard Footer Navigation */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === 'zh-TW' ? '上一步' : 'Previous'}
            </button>
          ) : (
            <div className="text-[11px] text-slate-500">
              {locale === 'zh-TW' ? '零雲端・資料僅存在本機記憶體' : 'Zero cloud · Data stays strictly in local RAM'}
            </div>
          )}

          <div className="flex items-center gap-2.5">
            {step < 4 && (
              <button
                type="button"
                onClick={onSubmit}
                disabled={isCalculating}
                className="rounded-xl border border-[#d4af63]/45 bg-[#d4af63]/10 px-4 py-2.5 text-xs font-semibold text-[#f0d593] transition hover:bg-[#d4af63]/20"
              >
                {locale === 'zh-TW' ? '直接快速排盤' : 'Quick Calculate Now'}
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d4af63] to-[#b88c3a] px-5 py-2.5 text-xs font-bold text-[#060913] shadow-lg transition hover:brightness-110"
              >
                {locale === 'zh-TW' ? '下一步' : 'Continue'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                disabled={isCalculating}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f0d593] via-[#d4af63] to-[#b88c3a] px-6 py-3 text-sm font-bold text-[#060913] shadow-[0_0_28px_rgba(212,175,99,0.35)] transition hover:brightness-110 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {isCalculating
                  ? locale === 'zh-TW'
                    ? '28 大門派精密演算中...'
                    : 'Computing 28 Engines...'
                  : UI_STRINGS.calculateBtn[locale]}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
