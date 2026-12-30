import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FullPredictionReport, Locale } from '../types';

export function buildPlainTextSummary(report: FullPredictionReport, locale: Locale): string {
  const { synthesis, precision, bazi, ziwei, astrology, humanDesign, mayan, numerology } = report;
  const elZh: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
  const peakMonths = [...synthesis.monthlyForecast].sort((a, b) => b.score - a.score).slice(0, 3);
  if (locale === 'zh-TW') {
    return [
      `✦ 天機全維度命理觀星台｜24 大全門派宗師詳批命書 ✦`,
      `核心原型：${synthesis.archetypeTitle['zh-TW']}`,
      `跨系統共識度：${synthesis.overallResonanceScore}%（天文誤差 ${precision.computationalTolerancePct}% < 0.005%）`,
      `真太陽時：${precision.trueSolarTimeDisplay}`,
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
      `【核心摘要】`,
      synthesis.executiveSummary['zh-TW'],
      ``,
      `【24 大門派核心摘要】`,
      `• 八字 / 稱骨 / 大六壬：${bazi.pillars.year.stem}${bazi.pillars.year.branch}・${bazi.pillars.month.stem}${bazi.pillars.month.branch}・${bazi.pillars.day.stem}${bazi.pillars.day.branch}・${bazi.pillars.hour.stem}${bazi.pillars.hour.branch}（${bazi.geJu.name['zh-TW'].split('（')[0]}）｜稱骨 ${report.boneWeight.weightDisplayZh}｜六壬 ${report.daLiuRen.keTi['zh-TW'].split('（')[0]}`,
      `• 紫微 / 風水八宅：${ziwei.fiveElementsClass['zh-TW']}｜${ziwei.bodyPalaceName['zh-TW']}｜八宅 ${report.fengShui.mingGuaName['zh-TW']}（生氣方：${report.fengShui.auspiciousDirections[0]?.direction['zh-TW']}）`,
      `• 西洋 / 吠陀占星：太陽${astrology.planets[0].sign['zh-TW']} / 月亮${astrology.planets[1].sign['zh-TW']} / 上升${astrology.ascendant.sign['zh-TW']}｜吠陀月宿 ${report.vedic.nakshatra.name['zh-TW']}`,
      `• 卡巴拉 / 雷諾曼 / 占星骰：${report.kabbalah.dominantSephirah.name['zh-TW']}｜雷諾曼中心「${report.lenormand.cards[2].name['zh-TW']}」｜占星骰 ${report.astroDice.planet.symbol}${report.astroDice.sign.symbol} H${report.astroDice.house.number}`,
      `• 人類圖 / 瑪雅 / 九型阿卡西：${humanDesign.type['zh-TW']} ${humanDesign.profile}｜Kin ${mayan.kin} ${mayan.seal.name['zh-TW']}｜${report.enneagramAkashic.typeName['zh-TW']} (${report.enneagramAkashic.wing})｜天使數 ${report.angelOracle.primaryNumber}`,
      `• 生命靈數：主命數 ${numerology.lifePath}｜${report.inputEcho.targetYear} 流年數 ${numerology.personalYear}`,
      `• ${report.inputEcho.targetYear} 黃金高峰月：${peakMonths.map((m) => `${m.monthLabel['zh-TW']}(${m.score}分)`).join('、')}`,
      `• 專屬開運色 / 幸運數：${synthesis.luckyBlueprint.powerColors.slice(0, 2).map((c) => c.name['zh-TW']).join('、')} / ${synthesis.luckyBlueprint.luckyNumbers.join(', ')}`,
      ...(synthesis.synastry ? [`• 雙人合盤（${synthesis.synastry.partnerLabel}）：${synthesis.synastry.overallScore}/100 — ${synthesis.synastry.verdict['zh-TW']}`] : []),
      ``,
      `【行動建議】`,
      ...synthesis.actionPlan.map((a) => `• ${a.timeframe['zh-TW']}：${a.action['zh-TW']}`),
      ``,
      `（由本地零雲端命理觀星台生成，完整命書請見隨附 PDF / JPG 檔案）`,
    ].join('\n');
  }

  return [
    `✦ Celestial Oracle · 24-School Master Synthesis Report ✦`,
    `Archetype: ${synthesis.archetypeTitle.en}`,
    `Cross-System Resonance: ${synthesis.overallResonanceScore}% (Ephemeris Error ${precision.computationalTolerancePct}% < 0.005%)`,
    `True Solar Time: ${precision.trueSolarTimeDisplay}`,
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
    `[Executive Summary]`,
    synthesis.executiveSummary.en,
    ``,
    `[Core Blueprint Highlights]`,
    `• BaZi: ${bazi.pillars.year.stem}${bazi.pillars.year.branch} / ${bazi.pillars.month.stem}${bazi.pillars.month.branch} / ${bazi.pillars.day.stem}${bazi.pillars.day.branch} / ${bazi.pillars.hour.stem}${bazi.pillars.hour.branch} (Favorable: ${bazi.favorableElements.join(', ')})`,
    `• Zi Wei: ${ziwei.fiveElementsClass.en} | ${ziwei.bodyPalaceName.en}`,
    `• Astrology: Sun ${astrology.planets[0].sign.en} / Moon ${astrology.planets[1].sign.en} / Rising ${astrology.ascendant.sign.en}`,
    `• Human Design: ${humanDesign.type.en} (${humanDesign.profile})`,
    `• Mayan Calendar: Kin ${mayan.kin} (${mayan.tone.name.en} ${mayan.seal.name.en})`,
    `• Numerology: Life Path ${numerology.lifePath} | ${report.inputEcho.targetYear} Personal Year ${numerology.personalYear}`,
    ``,
    `[Action Roadmap]`,
    ...synthesis.actionPlan.map((a) => `• ${a.timeframe.en}: ${a.action.en}`),
    ``,
    `(Generated 100% locally with zero cloud storage. Full dossier attached as PDF/JPG.)`,
  ].join('\n');
}

export async function generateJpgDataUrl(element: HTMLElement): Promise<string> {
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
