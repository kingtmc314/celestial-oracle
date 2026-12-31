import { FullPredictionReport, Locale } from './types';

export interface PosterOptions {
  locale: Locale;
  hideDetails: boolean;
  auraRgb: string;
  auraHex: string;
  auraLabel: string;
}

export const POSTER_W = 1080;
export const POSTER_H = 1440;

const SANS = '"PingFang TC","Noto Sans TC","Microsoft JhengHei","Segoe UI",sans-serif';
const SERIF = '"Songti TC","Noto Serif TC","STSong",Georgia,serif';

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

/** Renders a shareable 1080×1440 poster fully on-device (Canvas 2D). Can hide birth details. */
export function drawPoster(canvas: HTMLCanvasElement, report: FullPredictionReport, o: PosterOptions): void {
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const zh = o.locale === 'zh-TW';
  const W = POSTER_W;
  const cx = W / 2;
  const digest = report.synthesis.masterDigest;
  const da = digest.directAnswer;

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, POSTER_H);
  bg.addColorStop(0, '#0a1022');
  bg.addColorStop(1, '#060913');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, POSTER_H);
  const glow = ctx.createRadialGradient(cx, 300, 10, cx, 300, 760);
  glow.addColorStop(0, `rgba(${o.auraRgb},0.32)`);
  glow.addColorStop(1, `rgba(${o.auraRgb},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, POSTER_H);

  // Seeded stars
  let seed = hash(report.audit.runFingerprint);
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

  // Frame
  ctx.strokeStyle = 'rgba(212,175,99,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, POSTER_H - 72);
  ctx.strokeStyle = 'rgba(212,175,99,0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, 50, W - 100, POSTER_H - 100);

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

export function canvasToBlob(canvas: HTMLCanvasElement, type: 'image/png' | 'image/jpeg'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, 0.93);
  });
}
