import { FullPredictionReport, Locale } from './types';
import {
  CalibrationResult,
  calibrateTimeline,
  TimelineTier,
  TimelineYear,
  UserEventCategory,
  UserLifeEvent,
} from './engines/lifeTimeline';

export interface PosterOptions {
  locale: Locale;
  hideDetails: boolean;
  auraRgb: string;
  auraHex: string;
  auraLabel: string;
}

export type TimelinePosterRange = 'full' | 'window30';

export interface TimelinePosterOptions extends PosterOptions {
  focusYear: number;
  range: TimelinePosterRange;
  showUserEvents: boolean;
  userEvents: UserLifeEvent[];
}

export interface TimelinePosterHighlights {
  windowSlice: TimelineYear[];
  focusEntry: TimelineYear;
  turningHighlights: TimelineYear[];
  upcomingWindows: TimelineYear[];
  displayedUserEvents: UserLifeEvent[];
  calibration: CalibrationResult;
}

export const POSTER_W = 1080;
export const POSTER_H = 1440;

const SANS = '"PingFang TC","Noto Sans TC","Microsoft JhengHei","Segoe UI",sans-serif';
const SERIF = '"Songti TC","Noto Serif TC","STSong",Georgia,serif';

const TIER_HEX: Record<TimelineTier, string> = {
  peak: '#34d399',
  favorable: '#f0d593',
  steady: '#94a3b8',
  caution: '#fb7185',
};

const BAND_FILL: Record<string, string> = {
  peak: 'rgba(52,211,153,0.34)',
  favorable: 'rgba(240,213,147,0.28)',
  balanced: 'rgba(148,163,184,0.22)',
  tempering: 'rgba(251,113,133,0.3)',
};

const CAT_EMOJI: Record<UserEventCategory, string> = {
  career: '💼',
  love: '❤️',
  wealth: '💰',
  health: '🩺',
  family: '🏠',
  move: '✈️',
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const tokens = text.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]|[^\s\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+\s*/g) || [];
  const lines: string[] = [];
  let line = '';
  const CLOSERS = /^[)）」』】〉》,.，。、:：;；!?！？%]+\s*$/;
  for (const t of tokens) {
    // Never start a line with a closing bracket / punctuation: let it hang on the previous line instead
    if (CLOSERS.test(t) && line) {
      line += t;
      continue;
    }
    if (ctx.measureText(line + t).width > maxW && line) {
      lines.push(line.trimEnd());
      line = t;
      if (lines.length === maxLines) break;
    } else {
      line += t;
    }
  }
  if (lines.length < maxLines && line) lines.push(line.trimEnd());
  if (lines.length === maxLines && tokens.join('').length > lines.join('').length + 2) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,1}$/, '…');
  }
  return lines;
}

function centerText(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, lh: number): number {
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + lines.length * lh;
}

function titleOf(text: string, locale: Locale): string {
  const m = locale === 'zh-TW' ? text.match(/【(.+?)】/) : text.match(/\[(.+?)\]/);
  const raw = m ? m[1] : text.slice(0, 18);
  const parts = raw.split('·');
  return (parts[parts.length - 1] || raw).trim();
}

function paintCosmicBase(
  ctx: CanvasRenderingContext2D,
  fingerprint: string,
  auraRgb: string,
  glowCenterY = 300
): void {
  const W = POSTER_W;
  const cx = W / 2;
  const bg = ctx.createLinearGradient(0, 0, 0, POSTER_H);
  bg.addColorStop(0, '#0a1022');
  bg.addColorStop(1, '#060913');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, POSTER_H);

  const glow = ctx.createRadialGradient(cx, glowCenterY, 10, cx, glowCenterY, 760);
  glow.addColorStop(0, `rgba(${auraRgb},0.32)`);
  glow.addColorStop(1, `rgba(${auraRgb},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, POSTER_H);

  let seed = hash(fingerprint);
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 170; i++) {
    ctx.globalAlpha = 0.2 + rnd() * 0.6;
    ctx.fillStyle = rnd() > 0.7 ? '#f8e7bc' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * POSTER_H, rnd() * 1.6 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Double gold frame
  ctx.strokeStyle = 'rgba(212,175,99,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, POSTER_H - 72);
  ctx.strokeStyle = 'rgba(212,175,99,0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, 50, W - 100, POSTER_H - 100);
}

/** Renders a shareable 1080×1440 overview poster fully on-device (Canvas 2D). Can hide birth details. */
export function drawPoster(canvas: HTMLCanvasElement, report: FullPredictionReport, o: PosterOptions): void {
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const zh = o.locale === 'zh-TW';
  const cx = POSTER_W / 2;
  const digest = report.synthesis.masterDigest;
  const da = digest.directAnswer;

  paintCosmicBase(ctx, report.audit.runFingerprint, o.auraRgb, 300);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4af63';
  ctx.font = `600 28px ${SANS}`;
  ctx.fillText(zh ? '天機觀星台 · CELESTIAL ORACLE' : 'CELESTIAL ORACLE', cx, 104);
  ctx.fillStyle = 'rgba(148,163,184,0.9)';
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText(zh ? `${report.inputEcho.targetYear} 年・28 大門派合參` : `${report.inputEcho.targetYear} · 28-School Synthesis`, cx, 142);

  // Resonance ring
  const ry = 318;
  const R = 132;
  ctx.lineWidth = 18;
  ctx.strokeStyle = 'rgba(148,163,184,0.2)';
  ctx.beginPath();
  ctx.arc(cx, ry, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = o.auraHex;
  ctx.lineCap = 'round';
  ctx.shadowColor = o.auraHex;
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(cx, ry, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * report.synthesis.overallResonanceScore) / 100);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f8e7bc';
  ctx.font = `700 84px ${SERIF}`;
  ctx.fillText(`${report.synthesis.overallResonanceScore}%`, cx, ry + 18);
  ctx.fillStyle = 'rgba(203,213,225,0.9)';
  ctx.font = `500 24px ${SANS}`;
  ctx.fillText(zh ? '跨系統共識度' : 'Cross-System Resonance', cx, ry + 56);
  ctx.fillStyle = o.auraHex;
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(o.auraLabel, cx, ry + R + 54);

  // Archetype
  ctx.fillStyle = '#f8e7bc';
  ctx.font = `700 44px ${SERIF}`;
  const archLines = wrapLines(ctx, report.synthesis.archetypeTitle[o.locale], 900, 3);
  let y = centerText(ctx, archLines, cx, ry + R + 128, 56);

  // Stance pill
  y += 6;
  ctx.font = `700 28px ${SANS}`;
  const stance = da.stanceLabel[o.locale];
  const pw = Math.min(900, ctx.measureText(stance).width + 70);
  ctx.fillStyle = `rgba(${o.auraRgb},0.16)`;
  ctx.strokeStyle = o.auraHex;
  ctx.lineWidth = 2;
  const px = cx - pw / 2;
  ctx.beginPath();
  ctx.roundRect(px, y - 34, pw, 56, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8e7bc';
  ctx.fillText(stance, cx, y + 4);
  y += 70;

  // Verdict
  ctx.fillStyle = 'rgba(226,232,240,0.96)';
  ctx.font = `400 30px ${SANS}`;
  const verdict = digest.oneSentenceVerdict[o.locale].replace(/^一句話定乾坤：|^One-Line Verdict:\s*/, '');
  y = centerText(ctx, wrapLines(ctx, verdict, 880, 4), cx, y + 22, 42);

  // 3 DOs
  y += 14;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#34d399';
  ctx.font = `700 25px ${SANS}`;
  ctx.fillText(zh ? '今年必做三件事' : '3 Golden DOs', 130, y);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = `500 29px ${SANS}`;
  digest.threeDos.forEach((d, i) => {
    ctx.fillText(`✓  ${titleOf(d[o.locale], o.locale)}`, 130, y + 42 + i * 40);
  });
  y += 42 + 3 * 40 + 8;

  // Golden date + peak months
  const top = report.auspiciousDates.topDates[0];
  const peaks = [...report.synthesis.monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 3);
  ctx.fillStyle = '#f0d593';
  ctx.font = `600 28px ${SANS}`;
  if (top) {
    ctx.fillText(
      zh
        ? `📅 黃金吉日  ${top.dateStr}（${top.dayGanZhi}日・${top.score}分）`
        : `📅 Golden Date  ${top.dateStr} (${top.score}/100)`,
      130,
      y
    );
  }
  ctx.fillStyle = 'rgba(203,213,225,0.95)';
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText(
    zh
      ? `🌟 高峰月  ${peaks.map((m) => m.monthLabel['zh-TW']).join('、')}`
      : `🌟 Peak months  ${peaks.map((m) => m.monthLabel.en).join(', ')}`,
    130,
    y + 44
  );

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(148,163,184,0.85)';
  ctx.font = `400 22px ${SANS}`;
  const detail = o.hideDetails
    ? zh
      ? '出生資料已隱藏 · 僅分享結論'
      : 'Birth details hidden · conclusions only'
    : `${report.inputEcho.birthDate} ${report.inputEcho.birthTime} · ${report.inputEcho.cityName[o.locale]}`;
  ctx.fillText(detail, cx, POSTER_H - 100);
  ctx.fillStyle = 'rgba(100,116,139,0.95)';
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(
    zh
      ? `100% 本機運算・零雲端上傳・Run ${report.audit.runFingerprint}`
      : `100% on-device · zero upload · Run ${report.audit.runFingerprint}`,
    cx,
    POSTER_H - 68
  );
}

/** Pure selector preparing curated timeline highlights for the 1080×1440 Timeline Poster. */
export function selectTimelinePosterHighlights(
  timeline: TimelineYear[],
  focusYear: number,
  range: TimelinePosterRange,
  userEvents: UserLifeEvent[]
): TimelinePosterHighlights {
  const first = timeline[0];
  const last = timeline[timeline.length - 1];
  const clampedFocus = Math.max(first.year, Math.min(last.year, focusYear));
  const focusEntry = timeline.find((t) => t.year === clampedFocus) ?? first;

  let windowSlice = timeline;
  if (range === 'window30') {
    const startIdx = Math.max(0, Math.min(timeline.length - 31, focusEntry.age - 10));
    windowSlice = timeline.slice(startIdx, startIdx + 31);
  }

  // Pick 4 standout turning years distributed nicely across the active window
  const turningPool = windowSlice.filter((t) => t.isTurning);
  const rankTurning = (t: TimelineYear) =>
    t.events.reduce(
      (s, e) => s + (e.kind === 'return' ? 5 : e.kind === 'daYun' ? 4 : e.kind === 'firdaria' ? 3 : 2),
      0
    ) +
    (t.score >= 82 ? 3 : 0) -
    Math.abs(t.year - clampedFocus) * 0.04;

  const pickedTurning: TimelineYear[] = [];
  for (const cand of [...turningPool].sort((a, b) => rankTurning(b) - rankTurning(a))) {
    if (pickedTurning.length >= 4) break;
    if (pickedTurning.every((x) => Math.abs(x.year - cand.year) >= 3)) {
      pickedTurning.push(cand);
    }
  }
  if (pickedTurning.length < 4) {
    for (const cand of turningPool) {
      if (pickedTurning.length >= 4) break;
      if (!pickedTurning.some((x) => x.year === cand.year)) pickedTurning.push(cand);
    }
  }
  pickedTurning.sort((a, b) => a.year - b.year);

  // Upcoming golden & turning windows from focusYear forward
  const upcomingPool = timeline.filter((t) => t.year >= clampedFocus && t.year <= clampedFocus + 15);
  const upcomingWindows = [...upcomingPool]
    .sort((a, b) => (b.score + (b.isTurning ? 8 : 0)) - (a.score + (a.isTurning ? 8 : 0)))
    .slice(0, 4)
    .sort((a, b) => a.year - b.year);

  const displayedUserEvents = [...userEvents].sort((a, b) => a.year - b.year).slice(0, 4);
  const calibration = calibrateTimeline(timeline, userEvents);

  return {
    windowSlice,
    focusEntry,
    turningHighlights: pickedTurning,
    upcomingWindows,
    displayedUserEvents,
    calibration,
  };
}

function eventHeadline(t: TimelineYear, zh: boolean): string {
  if (t.events.length === 0) {
    return zh
      ? `大運 ${t.daYunLabel} · 個人流年數 ${t.personalYear}（平穩蓄力年）`
      : `Da Yun ${t.daYunLabel} · Personal Year ${t.personalYear} (steady consolidation)`;
  }
  const e = t.events[0];
  const icon = e.kind === 'daYun' ? '🔁 ' : e.kind === 'firdaria' ? '🔄 ' : e.kind === 'return' ? '⭕ ' : '☄️ ';
  return `${icon}${zh ? e.zh : e.en}`;
}

/** Renders a shareable 1080×1440 Life Timeline & Annual Events Poster fully on-device (Canvas 2D). */
export function drawTimelinePoster(
  canvas: HTMLCanvasElement,
  report: FullPredictionReport,
  timeline: TimelineYear[],
  o: TimelinePosterOptions
): void {
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx || timeline.length === 0) return;

  const zh = o.locale === 'zh-TW';
  const cx = POSTER_W / 2;
  const hi = selectTimelinePosterHighlights(timeline, o.focusYear, o.range, o.userEvents);
  const focus = hi.focusEntry;
  const slice = hi.windowSlice;

  paintCosmicBase(ctx, `${report.audit.runFingerprint}|tl|${o.focusYear}`, o.auraRgb, 260);

  // 1. Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4af63';
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(
    zh ? '天機觀星台 · 流年大事紀海報' : 'CELESTIAL ORACLE · LIFE TIMELINE POSTER',
    cx,
    96
  );

  ctx.fillStyle = '#f8e7bc';
  ctx.font = `700 34px ${SERIF}`;
  const archLine = wrapLines(ctx, report.synthesis.archetypeTitle[o.locale], 900, 1)[0] || '';
  ctx.fillText(archLine, cx, 140);

  ctx.fillStyle = o.auraHex;
  ctx.font = `600 22px ${SANS}`;
  const rangeTag =
    o.range === 'window30'
      ? zh
        ? `${slice[0].year}–${slice[slice.length - 1].year} 近 30 年焦點`
        : `${slice[0].year}–${slice[slice.length - 1].year} 30-Year Focus`
      : zh
      ? '0–90 歲全人生能量曲線'
      : 'Age 0–90 Full Life Curve';
  ctx.fillText(`${o.auraLabel}  ·  ${rangeTag}`, cx, 176);

  // 2. Focus Year Hero Card (y = 202..360)
  ctx.fillStyle = 'rgba(13,19,38,0.88)';
  ctx.strokeStyle = 'rgba(212,175,99,0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(76, 202, 928, 158, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8e7bc';
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillText(
    zh ? `${focus.year} 年（${focus.age} 歲）· 焦點流年` : `${focus.year} (Age ${focus.age}) · Spotlight Year`,
    104,
    252
  );

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `500 21px ${SANS}`;
  ctx.fillText(
    zh
      ? `流年 ${focus.ganZhi}（${focus.tenGod['zh-TW']}） · 大運 ${focus.daYunLabel} · 法達 ${focus.firdariaLord['zh-TW']} · 流年數 ${focus.personalYear}`
      : `Annual ${focus.ganZhi} · Da Yun ${focus.daYunLabel} · Firdaria ${focus.firdariaLord.en} · Personal Yr ${focus.personalYear}`,
    104,
    290
  );

  const focusEv = eventHeadline(focus, zh);
  ctx.fillStyle = TIER_HEX[focus.tier];
  ctx.font = `600 21px ${SANS}`;
  const evLine = wrapLines(ctx, focusEv, 730, 1)[0] || focusEv;
  ctx.fillText(evLine, 104, 330);

  // Focus score badge ring
  const scX = 924;
  const scY = 281;
  const scR = 46;
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.beginPath();
  ctx.arc(scX, scY, scR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = TIER_HEX[focus.tier];
  ctx.lineCap = 'round';
  ctx.shadowColor = TIER_HEX[focus.tier];
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(scX, scY, scR, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * focus.score) / 100);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8e7bc';
  ctx.font = `700 36px ${SERIF}`;
  ctx.fillText(String(focus.score), scX, scY + 10);
  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 14px ${SANS}`;
  ctx.fillText(zh ? '年度指數' : 'INDEX', scX, scY + 29);

  // 3. Life Energy Curve Card (y = 382..724)
  ctx.fillStyle = 'rgba(9,14,28,0.92)';
  ctx.strokeStyle = 'rgba(148,163,184,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(76, 382, 928, 342, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0d593';
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText(zh ? '人生能量曲線與大運色帶' : 'Life Energy Curve & Da Yun Bands', 104, 418);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.font = `400 17px ${SANS}`;
  ctx.fillText(
    zh ? '◆ 轉折年   ● 焦點年   📌 我的大事' : '◆ Turning   ● Spotlight   📌 My Event',
    976,
    418
  );

  const pxL = 130;
  const pxR = 976;
  const pw = pxR - pxL;
  const pyT = 450;
  const pyB = 640;
  const ph = pyB - pyT;

  const minAge = slice[0].age;
  const maxAge = slice[slice.length - 1].age;
  const ageSpan = Math.max(1, maxAge - minAge);
  const xAt = (age: number) => pxL + ((age - minAge) / ageSpan) * pw;
  const yAt = (score: number) => pyT + ph * (1 - (Math.max(35, Math.min(100, score)) - 35) / 65);

  // Horizontal grid lines
  ctx.save();
  ctx.setLineDash([5, 6]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148,163,184,0.2)';
  ctx.textAlign = 'right';
  ctx.font = `500 16px ui-monospace, Menlo, monospace`;
  for (const v of [90, 75, 60, 45]) {
    const gy = yAt(v);
    ctx.beginPath();
    ctx.moveTo(pxL, gy);
    ctx.lineTo(pxR, gy);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.fillText(String(v), pxL - 10, gy + 5);
  }
  ctx.restore();

  // Area fill under curve
  const areaGrad = ctx.createLinearGradient(0, pyT, 0, pyB);
  areaGrad.addColorStop(0, `rgba(${o.auraRgb},0.36)`);
  areaGrad.addColorStop(0.55, 'rgba(212,175,99,0.18)');
  areaGrad.addColorStop(1, 'rgba(212,175,99,0.01)');
  ctx.fillStyle = areaGrad;
  ctx.beginPath();
  slice.forEach((t, i) => {
    const x = xAt(t.age);
    const y = yAt(t.score);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(xAt(maxAge), pyB);
  ctx.lineTo(xAt(minAge), pyB);
  ctx.closePath();
  ctx.fill();

  // Curve stroke
  ctx.strokeStyle = '#f0d593';
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  slice.forEach((t, i) => {
    const x = xAt(t.age);
    const y = yAt(t.score);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Da Yun decade bands
  const bands: { from: number; to: number; label: string; rating: string }[] = [];
  for (const t of slice) {
    const last = bands[bands.length - 1];
    if (last && last.label === t.daYunLabel) last.to = t.age;
    else bands.push({ from: t.age, to: t.age, label: t.daYunLabel, rating: t.daYunRating ?? 'balanced' });
  }
  for (const b of bands) {
    const bx1 = xAt(b.from);
    const bx2 = xAt(Math.min(maxAge, b.to + 1));
    const bw = Math.max(4, bx2 - bx1 - 2);
    ctx.fillStyle = BAND_FILL[b.rating] ?? BAND_FILL.balanced;
    ctx.strokeStyle = 'rgba(212,175,99,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx1, 650, bw, 28, 5);
    ctx.fill();
    ctx.stroke();
    if (bw >= 44) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `600 15px ${SANS}`;
      ctx.fillText(b.label, bx1 + bw / 2, 669);
    }
  }

  // X-axis labels (collision-guarded so adjacent edge ticks like 2045/2046 never overlap)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 16px ui-monospace, Menlo, monospace`;
  const step = o.range === 'window30' ? 5 : 10;
  let lastTickX = -999;
  for (const t of slice) {
    const isEdge = t.age === minAge || t.age === maxAge;
    const isMajor = o.range === 'window30' ? t.year % step === 0 : t.age % step === 0;
    if (!isMajor && !isEdge) continue;
    const tx = xAt(t.age);
    if (tx - lastTickX < 56) continue;
    if (t.age !== maxAge && xAt(maxAge) - tx < 48) continue;
    const lbl = o.range === 'window30' ? String(t.year) : zh ? `${t.age}歲` : `${t.age}`;
    ctx.fillText(lbl, tx, 704);
    lastTickX = tx;
  }

  // Turning year diamonds
  for (const t of slice) {
    if (!t.isTurning) continue;
    const tx = xAt(t.age);
    const ty = yAt(t.score);
    ctx.fillStyle = TIER_HEX[t.tier];
    ctx.strokeStyle = '#060913';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 8);
    ctx.lineTo(tx + 7, ty);
    ctx.lineTo(tx, ty + 8);
    ctx.lineTo(tx - 7, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Plotted user events on chart
  if (o.showUserEvents && o.userEvents.length > 0) {
    const startYr = timeline[0].year;
    for (const ev of o.userEvents) {
      const age = ev.year - startYr;
      if (age < minAge || age > maxAge) continue;
      const ex = xAt(age);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = ev.tone === 'up' ? 'rgba(52,211,153,0.75)' : 'rgba(251,113,133,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex, pyT - 6);
      ctx.lineTo(ex, pyB);
      ctx.stroke();
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.font = `20px ${SANS}`;
      ctx.fillText(CAT_EMOJI[ev.category], ex, pyT - 10);
    }
  }

  // Focus year cyan beam + glowing dot
  if (focus.age >= minAge && focus.age <= maxAge) {
    const fx = xAt(focus.age);
    const fy = yAt(focus.score);
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(56,189,248,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, pyT - 4);
    ctx.lineTo(fx, pyB + 32);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.beginPath();
    ctx.arc(fx, fy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = TIER_HEX[focus.tier];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Bottom Two-Column Milestone Cards (y = 746..1264)
  const cardTop = 746;
  const cardH = 518;
  const drawCardShell = (x: number, title: string, accent: string) => {
    ctx.fillStyle = 'rgba(13,19,38,0.86)';
    ctx.strokeStyle = 'rgba(212,175,99,0.34)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, cardTop, 452, cardH, 20);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = `700 24px ${SANS}`;
    ctx.fillText(title, x + 24, cardTop + 42);
  };

  // Left card: Turning Milestones
  drawCardShell(76, zh ? '◆ 關鍵轉折里程碑' : '◆ Key Turning Years', '#f0d593');
  hi.turningHighlights.forEach((t, i) => {
    const ry = cardTop + 62 + i * 108;
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(96, ry, 412, 96, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8e7bc';
    ctx.font = `700 22px ui-monospace, Menlo, monospace`;
    ctx.fillText(`${t.year}`, 114, ry + 32);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 18px ${SANS}`;
    ctx.fillText(zh ? `· ${t.age} 歲 · ${t.ganZhi}` : `· age ${t.age} · ${t.ganZhi}`, 182, ry + 32);

    // Score pill
    ctx.fillStyle = `${TIER_HEX[t.tier]}26`;
    ctx.strokeStyle = TIER_HEX[t.tier];
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(436, ry + 12, 58, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = TIER_HEX[t.tier];
    ctx.font = `700 18px ui-monospace, Menlo, monospace`;
    ctx.fillText(String(t.score), 465, ry + 32);

    // Wrapped event description (up to 2 lines)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `400 18px ${SANS}`;
    const lines = wrapLines(ctx, eventHeadline(t, zh), 376, 2);
    lines.forEach((ln, li) => ctx.fillText(ln, 114, ry + 60 + li * 23));
  });

  // Right card: User Life Events + Calibration OR Upcoming Golden Windows
  const showUserCard = o.showUserEvents && hi.displayedUserEvents.length > 0;
  if (showUserCard) {
    drawCardShell(552, zh ? '📌 我的人生大事紀' : '📌 My Life Milestones', '#38bdf8');
    hi.displayedUserEvents.forEach((ev, i) => {
      const ry = cardTop + 62 + i * 92;
      const det = hi.calibration.details.find((d) => d.event.id === ev.id);
      const matched = Boolean(det?.timingMatch);
      ctx.fillStyle = 'rgba(15,23,42,0.82)';
      ctx.strokeStyle = matched ? 'rgba(52,211,153,0.45)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(572, ry, 412, 82, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8e7bc';
      ctx.font = `700 21px ${SANS}`;
      ctx.fillText(`${CAT_EMOJI[ev.category]} ${ev.year}`, 590, ry + 33);

      // Match pill
      ctx.fillStyle = matched ? 'rgba(52,211,153,0.2)' : 'rgba(148,163,184,0.16)';
      ctx.beginPath();
      ctx.roundRect(872, ry + 13, 98, 26, 13);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = matched ? '#34d399' : '#94a3b8';
      ctx.font = `700 15px ${SANS}`;
      ctx.fillText(matched ? (zh ? '✓ 轉折吻合' : '✓ Match') : zh ? '平穩年' : 'Steady', 921, ry + 31);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `500 19px ${SANS}`;
      const lbl = wrapLines(ctx, `${ev.tone === 'up' ? '▲ ' : '▼ '}${ev.label}`, 376, 1)[0] || ev.label;
      ctx.fillText(lbl, 590, ry + 64);
    });

    // Calibration summary box at bottom of right card
    const calY = cardTop + 436;
    ctx.fillStyle = 'rgba(212,175,99,0.14)';
    ctx.strokeStyle = 'rgba(212,175,99,0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(572, calY, 412, 64, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8e7bc';
    ctx.font = `700 18px ${SANS}`;
    ctx.fillText(
      zh
        ? `命盤校準：${hi.calibration.timingHits}/${hi.calibration.total} 件落在轉折 ±1 年（${hi.calibration.timingPct}%）`
        : `Calibration: ${hi.calibration.timingHits}/${hi.calibration.total} within ±1y (${hi.calibration.timingPct}%)`,
      572 + 206,
      calY + 39
    );
  } else {
    drawCardShell(552, zh ? '🌟 未來黃金與轉折窗口' : '🌟 Upcoming Prime Windows', '#34d399');
    hi.upcomingWindows.forEach((t, i) => {
      const ry = cardTop + 62 + i * 108;
      ctx.fillStyle = 'rgba(15,23,42,0.82)';
      ctx.strokeStyle = t.tier === 'peak' ? 'rgba(52,211,153,0.42)' : 'rgba(148,163,184,0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(572, ry, 412, 96, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8e7bc';
      ctx.font = `700 22px ui-monospace, Menlo, monospace`;
      ctx.fillText(`${t.year}`, 590, ry + 32);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `500 18px ${SANS}`;
      ctx.fillText(zh ? `· ${t.age} 歲 · ${t.ganZhi}` : `· age ${t.age} · ${t.ganZhi}`, 658, ry + 32);

      ctx.fillStyle = `${TIER_HEX[t.tier]}26`;
      ctx.strokeStyle = TIER_HEX[t.tier];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(912, ry + 12, 58, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = TIER_HEX[t.tier];
      ctx.font = `700 18px ui-monospace, Menlo, monospace`;
      ctx.fillText(String(t.score), 941, ry + 32);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `400 18px ${SANS}`;
      const lines = wrapLines(ctx, eventHeadline(t, zh), 376, 2);
      lines.forEach((ln, li) => ctx.fillText(ln, 590, ry + 60 + li * 23));
    });
  }

  // 5. Footer (y = 1326..1366)
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(148,163,184,0.88)';
  ctx.font = `400 22px ${SANS}`;
  const detail = o.hideDetails
    ? zh
      ? '出生資料已隱藏 · 僅分享流年能量與大事趨勢'
      : 'Birth details hidden · timeline trends only'
    : `${report.inputEcho.birthDate} ${report.inputEcho.birthTime} · ${report.inputEcho.cityName[o.locale]}`;
  ctx.fillText(detail, cx, POSTER_H - 110);

  ctx.fillStyle = 'rgba(100,116,139,0.95)';
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(
    zh
      ? `100% 本機運算・零雲端上傳・Run ${report.audit.runFingerprint}`
      : `100% on-device · zero upload · Run ${report.audit.runFingerprint}`,
    cx,
    POSTER_H - 74
  );
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: 'image/png' | 'image/jpeg'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, 0.93);
  });
}
