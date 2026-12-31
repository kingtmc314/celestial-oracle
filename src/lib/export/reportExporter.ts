import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FullPredictionReport, Locale } from '../types';

export function buildPlainTextSummary(report: FullPredictionReport, locale: Locale): string {
  const { synthesis, precision, bazi, ziwei, astrology, humanDesign, mayan, numerology } = report;
  const elZh: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
  const peakMonths = [...synthesis.monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 3);
  if (locale === 'zh-TW') {
    return [
      `✦ 天機全維度命理觀星台｜28 大全門派合參與黃金擇日命書 ✦`,
      `核心原型：${synthesis.archetypeTitle['zh-TW']}`,
      `跨系統共識度：${synthesis.overallResonanceScore}%（天文誤差 ${precision.computationalTolerancePct}% < 0.005%｜Run ${report.audit.runFingerprint}）`,
      `真太陽時：${precision.trueSolarTimeDisplay}`,
      ``,
      `【先直答總判定】${synthesis.masterDigest.directAnswer.stanceLabel['zh-TW']}`,
      synthesis.masterDigest.directAnswer.directAnswer['zh-TW'],
      `• ${synthesis.masterDigest.directAnswer.bestWindow['zh-TW']}`,
      ``,
      `【一句話終極定命總斷】`,
      synthesis.masterDigest.oneSentenceVerdict['zh-TW'],
      ``,
      `【今年三要做 (3 DOs)】`,
      ...synthesis.masterDigest.threeDos.map((d) => `✓ ${d['zh-TW']}`),
      ``,
      `【今年三唔好做 (3 DON'Ts)】`,
      ...synthesis.masterDigest.threeDonts.map((d) => `✕ ${d['zh-TW']}`),
      ``,
      `【跨派分歧誠實揭露（絕不平均）】`,
      ...synthesis.masterDigest.divergences.map(
        (dv) => `• ${dv.topic['zh-TW']}：${dv.resolutionAdvice['zh-TW']}`
      ),
      ``,
      `【28 大門派核心亮點】`,
      `• 八字 / 稱骨 / 三式合一：${bazi.pillars.year.stem}${bazi.pillars.year.branch}・${bazi.pillars.month.stem}${bazi.pillars.month.branch}・${bazi.pillars.day.stem}${bazi.pillars.day.branch}・${bazi.pillars.hour.stem}${bazi.pillars.hour.branch}（${bazi.geJu.name['zh-TW'].split('（')[0]}）｜太乙第${report.sanShiExtended.taiyi.bureauNumber}局・三式共振 ${report.sanShiExtended.sanShiUnited.harmonyScore}%`,
      `• 河洛梅花 / 黃金擇日：元堂第${report.heluoMeihua.heluo.yuantangLine}爻・梅花「${report.heluoMeihua.meihua.tiYongRelation['zh-TW'].split('（')[0]}」｜首選吉日 ${report.auspiciousDates.topDates[0]?.dateStr}（${report.auspiciousDates.topDates[0]?.score}分）`,
      `• 紫微 / 風水八宅：${ziwei.fiveElementsClass['zh-TW']}｜${ziwei.bodyPalaceName['zh-TW']}｜八宅 ${report.fengShui.mingGuaName['zh-TW']}（生氣方：${report.fengShui.auspiciousDirections[0]?.direction['zh-TW']}）`,
      `• 西洋本命 / 深度推運四重奏：太陽${astrology.planets[0].sign['zh-TW']} / 月亮${astrology.planets[1].sign['zh-TW']} / 上升${astrology.ascendant.sign['zh-TW']}｜小限第${report.westernPredictive.profection.profectedHouse}宮（主星${report.westernPredictive.profection.timeLord['zh-TW']}）｜法達${report.westernPredictive.firdaria.majorLord['zh-TW']}大限`,
      `• 人類圖 / 瑪雅 / 九型阿卡西：${humanDesign.type['zh-TW']} ${humanDesign.profile}｜Kin ${mayan.kin} ${mayan.seal.name['zh-TW']}｜${report.enneagramAkashic.typeName['zh-TW']} (${report.enneagramAkashic.wing})｜天使數 ${report.angelOracle.primaryNumber}`,
      `• ${report.inputEcho.targetYear} 黃金高峰月：${peakMonths.map((m) => `${m.monthLabel['zh-TW']}(${m.score}分)`).join('、')}`,
      ...(synthesis.synastry ? [`• 雙人合盤（${synthesis.synastry.partnerLabel}）：${synthesis.synastry.overallScore}/100 — ${synthesis.synastry.verdict['zh-TW']}`] : []),
      ``,
      `【排盤技法依據尾注】`,
      ...report.audit.settingsAudit.slice(0, 5).map((s) => `· ${s.label['zh-TW']}：${s.value['zh-TW']}`),
      `（100% 本地零雲端引擎演算 · Run ${report.audit.runFingerprint} · 完整命書請見隨附 PDF / JPG）`,
    ].join('\n');
  }

  return [
    `✦ Celestial Oracle · 28-School Master Synthesis & Date Selector Report ✦`,
    `Archetype: ${synthesis.archetypeTitle.en}`,
    `Cross-System Resonance: ${synthesis.overallResonanceScore}% (Ephemeris Error ${precision.computationalTolerancePct}% < 0.005% | Run ${report.audit.runFingerprint})`,
    `True Solar Time: ${precision.trueSolarTimeDisplay}`,
    ``,
    `[Direct Verdict] ${synthesis.masterDigest.directAnswer.stanceLabel.en}`,
    synthesis.masterDigest.directAnswer.directAnswer.en,
    `• ${synthesis.masterDigest.directAnswer.bestWindow.en}`,
    ``,
    `[One-Sentence Verdict]`,
    synthesis.masterDigest.oneSentenceVerdict.en,
    ``,
    `[Top 3 DOs]`,
    ...synthesis.masterDigest.threeDos.map((d) => `✓ ${d.en}`),
    ``,
    `[Top 3 DON'Ts]`,
    ...synthesis.masterDigest.threeDonts.map((d) => `✕ ${d.en}`),
    ``,
    `[Core Blueprint & Predictive Highlights]`,
    `• BaZi & San Shi United: ${bazi.pillars.year.stem}${bazi.pillars.year.branch}/${bazi.pillars.month.stem}${bazi.pillars.month.branch}/${bazi.pillars.day.stem}${bazi.pillars.day.branch}/${bazi.pillars.hour.stem}${bazi.pillars.hour.branch} | Taiyi #${report.sanShiExtended.taiyi.bureauNumber} (${report.sanShiExtended.sanShiUnited.harmonyScore}%)`,
    `• Western Predictive: H${report.westernPredictive.profection.profectedHouse} Profection (${report.westernPredictive.profection.timeLord.en}) | ${report.westernPredictive.firdaria.majorLord.en} Firdaria | SR Sun H${report.westernPredictive.solarReturn.sunHouse}`,
    `• Top Golden Date: ${report.auspiciousDates.topDates[0]?.dateStr} (${report.auspiciousDates.topDates[0]?.score}/100)`,
    `• Human Design & Mayan: ${humanDesign.type.en} (${humanDesign.profile}) | Kin ${mayan.kin} ${mayan.seal.name.en}`,
    ``,
    `[Provenance Footer]`,
    `Run ${report.audit.runFingerprint} | Completeness ${report.audit.dataCompletenessPct}% | 100% Local Zero-Cloud.`,
  ].join('\n');
}

async function withExportMode<T>(fn: () => Promise<T>): Promise<T> {
  const root = document.documentElement;
  root.classList.add('exporting');
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  try {
    return await fn();
  } finally {
    root.classList.remove('exporting');
  }
}

export async function generateJpgDataUrl(element: HTMLElement): Promise<string> {
  return withExportMode(() => generateJpgDataUrlRaw(element));
}

async function generateJpgDataUrlRaw(element: HTMLElement): Promise<string> {
  const isCompactDevice = typeof window !== 'undefined' && window.innerWidth < 768;
  return toJpeg(element, {
    quality: 0.93,
    pixelRatio: isCompactDevice ? 1.5 : 2,
    backgroundColor: '#060913',
    cacheBust: false,
    filter: (node) => {
      if (node instanceof HTMLElement && node.classList.contains('no-print')) {
        return false;
      }
      return true;
    },
  });
}

export async function generateMultiPagePdfDataUrl(
  element: HTMLElement
): Promise<{ dataUrl: string; blob: Blob; base64: string }> {
  return withExportMode(() => generateMultiPagePdfDataUrlRaw(element));
}

async function generateMultiPagePdfDataUrlRaw(
  element: HTMLElement
): Promise<{ dataUrl: string; blob: Blob; base64: string }> {
  const isCompactDevice = typeof window !== 'undefined' && window.innerWidth < 768;
  const imgDataUrl = await toJpeg(element, {
    quality: 0.9,
    pixelRatio: isCompactDevice ? 1.35 : 1.75,
    backgroundColor: '#060913',
    cacheBust: false,
    filter: (node) => {
      if (node instanceof HTMLElement && node.classList.contains('no-print')) {
        return false;
      }
      return true;
    },
  });

  // Load image dimensions to slice cleanly across A4 portrait pages
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = imgDataUrl;
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 8;
  const contentWidth = pageWidth - margin * 2;
  const contentHeight = pageHeight - margin * 2;

  const pxPerMm = img.width / contentWidth;
  const sliceHeightPx = Math.floor(contentHeight * pxPerMm);

  let yPx = 0;
  let pageIndex = 0;

  while (yPx < img.height) {
    if (pageIndex > 0) pdf.addPage();
    // Fill obsidian background on every PDF page
    pdf.setFillColor(6, 9, 19);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    const curSlicePx = Math.min(sliceHeightPx, img.height - yPx);
    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = img.width;
    sliceCanvas.height = curSlicePx;
    const ctx = sliceCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(img, 0, yPx, img.width, curSlicePx, 0, 0, img.width, curSlicePx);
      const sliceUrl = sliceCanvas.toDataURL('image/jpeg', 0.92);
      const sliceHeightMm = curSlicePx / pxPerMm;
      pdf.addImage(sliceUrl, 'JPEG', margin, margin, contentWidth, sliceHeightMm);
    }

    yPx += sliceHeightPx;
    pageIndex++;
  }

  const blob = pdf.output('blob');
  const dataUrl = pdf.output('datauristring');
  const base64 = dataUrl.split(',')[1] || '';
  return { dataUrl, blob, base64 };
}

export function triggerLocalDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function dataUrlToFile(dataUrl: string, filename: string, mimeType: string): File {
  const parts = dataUrl.split(',');
  const bstr = atob(parts[1] || '');
  const bytes = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) bytes[i] = bstr.charCodeAt(i);
  return new File([bytes], filename, { type: mimeType });
}
