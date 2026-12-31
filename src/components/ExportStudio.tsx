'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileImage,
  FileJson,
  FileText,
  Mail,
  MessageCircle,
  Printer,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import {
  buildPlainTextSummary,
  dataUrlToFile,
  generateJpgDataUrl,
  generateMultiPagePdfDataUrl,
  triggerLocalDownload,
} from '@/lib/export/reportExporter';

interface Props {
  report: FullPredictionReport;
  input: PredictionInput;
  locale: Locale;
  summaryCardRef: React.RefObject<HTMLDivElement | null>;
  fullReportRef: React.RefObject<HTMLDivElement | null>;
}

export function ExportStudio({ report, input, locale, summaryCardRef, fullReportRef }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [shareFormat, setShareFormat] = useState<'pdf' | 'jpg'>('pdf');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [smtpReady, setSmtpReady] = useState(false);

  useEffect(() => {
    // Skip local SMTP probe in static GitHub Pages builds so zero 404 requests occur
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true') {
      setSmtpReady(false);
      return;
    }
    fetch('/api/send-email')
      .then((r) => r.json())
      .then((d) => setSmtpReady(Boolean(d?.smtpConfigured)))
      .catch(() => setSmtpReady(false));
  }, []);

  const fileStamp = report.inputEcho.birthDate.replace(/[^0-9]/g, '').slice(0, 8) || 'report';
  const pdfFilename = `Celestial-Oracle-Dossier-${fileStamp}.pdf`;
  const jpgFilename = `Celestial-Oracle-Summary-${fileStamp}.jpg`;
  const jsonFilename = `Celestial-Oracle-Profile-${fileStamp}.json`;

  const handleDownloadProfileJson = () => {
    const payload = JSON.stringify(
      {
        version: '28-school-v2',
        privacyNotice: '100% local zero-cloud transfer file. Never uploaded to any server.',
        celestialOracleProfile: input,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    triggerLocalDownload(url, jsonFilename);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setStatusMsg(
      locale === 'zh-TW'
        ? `已下載跨裝置設定檔（${jsonFilename}），可透過 AirDrop / WhatsApp 傳到手機或他機直接匯入（零雲端）。`
        : `Downloaded local transfer file (${jsonFilename})—AirDrop or share to another device to re-import with zero cloud.`
    );
  };

  const handleDownloadJpg = async () => {
    if (!summaryCardRef.current) return;
    setBusy('jpg');
    setStatusMsg(null);
    try {
      const dataUrl = await generateJpgDataUrl(summaryCardRef.current);
      triggerLocalDownload(dataUrl, jpgFilename);
      setStatusMsg(
        locale === 'zh-TW'
          ? `已於本機生成並下載高清 JPG 摘要圖（${jpgFilename}），全程未經雲端。`
          : `Generated & downloaded HD JPG locally (${jpgFilename}) with zero cloud upload.`
      );
    } catch {
      setStatusMsg(locale === 'zh-TW' ? 'JPG 生成失敗，請重試。' : 'Failed to generate JPG.');
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!fullReportRef.current) return;
    setBusy('pdf');
    setStatusMsg(null);
    try {
      const { blob } = await generateMultiPagePdfDataUrl(fullReportRef.current);
      const url = URL.createObjectURL(blob);
      triggerLocalDownload(url, pdfFilename);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatusMsg(
        locale === 'zh-TW'
          ? `已於本機生成並下載多頁完整 PDF 命書（${pdfFilename}），全程未經雲端。`
          : `Generated & downloaded multi-page PDF locally (${pdfFilename}) with zero cloud upload.`
      );
    } catch {
      setStatusMsg(locale === 'zh-TW' ? 'PDF 生成失敗，可使用列印存成 PDF。' : 'PDF capture failed; you may also use Print to PDF.');
    } finally {
      setBusy(null);
    }
  };

  const handleWhatsAppShare = async () => {
    const targetEl = shareFormat === 'jpg' ? summaryCardRef.current : fullReportRef.current;
    if (!targetEl) return;
    setBusy('wa');
    setStatusMsg(null);
    try {
      const text = buildPlainTextSummary(report, locale);
      let file: File;
      let downloadHref: string;
      const filename = shareFormat === 'jpg' ? jpgFilename : pdfFilename;

      if (shareFormat === 'jpg') {
        const jpgUrl = await generateJpgDataUrl(targetEl);
        downloadHref = jpgUrl;
        file = dataUrlToFile(jpgUrl, filename, 'image/jpeg');
      } else {
        const pdfRes = await generateMultiPagePdfDataUrl(targetEl);
        downloadHref = URL.createObjectURL(pdfRes.blob);
        file = new File([pdfRes.blob], filename, { type: 'application/pdf' });
      }

      // 1. Try native OS Share Sheet with attached file if supported (macOS Safari / Mobile)
      if (
        typeof navigator !== 'undefined' &&
        navigator.canShare &&
        navigator.canShare({ files: [file] }) &&
        !whatsappPhone.trim()
      ) {
        await navigator.share({
          title: 'Celestial Oracle Report',
          text,
          files: [file],
        });
        setStatusMsg(
          locale === 'zh-TW' ? '已呼叫系統分享表單傳送檔案！' : 'Opened native share sheet with file attached!'
        );
      } else {
        // 2. Download file locally + open wa.me pre-filled chat (zero cloud intermediary)
        triggerLocalDownload(downloadHref, filename);
        const cleanedPhone = whatsappPhone.replace(/[^\d]/g, '');
        const waUrl = cleanedPhone
          ? `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(text)}`
          : `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        setStatusMsg(
          locale === 'zh-TW'
            ? `已下載 ${filename} 並開啟 WhatsApp 對話視窗，直接拖入剛下載的檔案即可發送（零雲端中轉）。`
            : `Downloaded ${filename} and opened WhatsApp—drag the local file directly into the chat (zero cloud storage).`
        );
      }
      if (shareFormat === 'pdf') setTimeout(() => URL.revokeObjectURL(downloadHref), 15000);
    } catch {
      setStatusMsg(locale === 'zh-TW' ? '已取消分享或生成受阻。' : 'Share cancelled or blocked.');
    } finally {
      setBusy(null);
    }
  };

  const handleEmailShare = async () => {
    const targetEl = shareFormat === 'jpg' ? summaryCardRef.current : fullReportRef.current;
    if (!targetEl) return;
    setBusy('email');
    setStatusMsg(null);
    try {
      const text = buildPlainTextSummary(report, locale);
      const subject =
        locale === 'zh-TW'
          ? `天機全維度命理合參命書 (${report.inputEcho.birthDate})`
          : `Celestial Oracle 28-School Master Dossier (${report.inputEcho.birthDate})`;
      const filename = shareFormat === 'jpg' ? jpgFilename : pdfFilename;

      // If local SMTP is configured in .env.local and user entered an email, dispatch directly from RAM
      if (smtpReady && recipientEmail.trim()) {
        let base64 = '';
        let mimeType = 'application/pdf';
        if (shareFormat === 'jpg') {
          const jpgUrl = await generateJpgDataUrl(targetEl);
          base64 = jpgUrl.split(',')[1] || '';
          mimeType = 'image/jpeg';
        } else {
          const pdfRes = await generateMultiPagePdfDataUrl(targetEl);
          base64 = pdfRes.base64;
          mimeType = 'application/pdf';
        }

        const resp = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipientEmail.trim(),
            subject,
            text,
            attachmentBase64: base64,
            attachmentFilename: filename,
            attachmentMimeType: mimeType,
          }),
        });
        const json = await resp.json();
        if (resp.ok && json.ok) {
          setStatusMsg(
            locale === 'zh-TW'
              ? `已透過本機無痕 SMTP 將 ${filename} 寄送至 ${recipientEmail.trim()}，記憶體緩衝已立即釋放！`
              : `Sent ${filename} to ${recipientEmail.trim()} via local stateless SMTP—RAM buffer immediately cleared!`
          );
          setBusy(null);
          return;
        }
      }

      // Fallback / Zero-Config mode: Download file locally + open user's Mail app via mailto:
      if (shareFormat === 'jpg') {
        const jpgUrl = await generateJpgDataUrl(targetEl);
        triggerLocalDownload(jpgUrl, filename);
      } else {
        const pdfRes = await generateMultiPagePdfDataUrl(targetEl);
        const url = URL.createObjectURL(pdfRes.blob);
        triggerLocalDownload(url, filename);
        setTimeout(() => URL.revokeObjectURL(url), 15000);
      }

      const mailto = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(text)}`;
      window.location.href = mailto;
      setStatusMsg(
        locale === 'zh-TW'
          ? `已下載 ${filename} 並喚起本機郵件程式（欲啟用一鍵自動附檔寄信，可設定 .env.local 的本機 SMTP）。`
          : `Downloaded ${filename} and opened your local email client (configure .env.local SMTP for 1-click auto-attachment dispatch).`
      );
    } catch {
      setStatusMsg(locale === 'zh-TW' ? 'Email 準備失敗，請重試。' : 'Email preparation failed.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="no-print glass-panel rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Download className="h-4 w-4 text-[#f0d593]" />
          <h3 className="font-serif-celestial text-base font-bold text-[#f8e7bc]">
            {locale === 'zh-TW'
              ? '本地私密匯出與寄送中心（PDF / JPG · Email · WhatsApp）'
              : 'Local Export & Delivery Studio (PDF / JPG · Email · WhatsApp)'}
          </h3>
        </div>
        <span className="flex items-center gap-1 text-[11px] text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          {locale === 'zh-TW' ? '本機即時轉檔・零雲端暫存' : 'Rendered locally in RAM · Zero cloud'}
        </span>
      </div>

      {/* Primary Download Buttons */}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={busy !== null}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f0d593] to-[#d4af63] px-4 py-2.5 text-xs font-bold text-[#060913] transition hover:brightness-110 disabled:opacity-50"
        >
          <FileText className="h-4 w-4" />
          {busy === 'pdf'
            ? locale === 'zh-TW'
              ? '正在本機渲染 PDF...'
              : 'Rendering PDF...'
            : locale === 'zh-TW'
            ? '下載完整多頁 PDF 命書'
            : 'Download Full PDF Dossier'}
        </button>

        <button
          type="button"
          onClick={handleDownloadJpg}
          disabled={busy !== null}
          className="flex items-center gap-2 rounded-xl border border-[#d4af63]/50 bg-[#d4af63]/15 px-4 py-2.5 text-xs font-bold text-[#f8e7bc] transition hover:bg-[#d4af63]/25 disabled:opacity-50"
        >
          <FileImage className="h-4 w-4" />
          {busy === 'jpg'
            ? locale === 'zh-TW'
              ? '正在生成高清 JPG...'
              : 'Rendering HD JPG...'
            : locale === 'zh-TW'
            ? '下載高清 JPG 摘要卡'
            : 'Download HD JPG Card'}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
        >
          <Printer className="h-4 w-4" />
          {locale === 'zh-TW' ? '系統列印 / 向量 PDF' : 'System Print / Vector PDF'}
        </button>

        <button
          type="button"
          onClick={handleDownloadProfileJson}
          className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
        >
          <FileJson className="h-4 w-4" />
          {locale === 'zh-TW' ? '跨裝置本機備份 (.json)' : 'Cross-Device File (.json)'}
        </button>

        {/* Format toggle for Email / WhatsApp */}
        <div className="ml-auto flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-1 text-[11px]">
          <span className="px-2 text-slate-400">{locale === 'zh-TW' ? '分享格式' : 'Share as'}</span>
          {(['pdf', 'jpg'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setShareFormat(fmt)}
              className={`rounded-lg px-2.5 py-1 font-mono-astro font-bold uppercase transition ${
                shareFormat === fmt
                  ? 'bg-[#d4af63] text-[#060913]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Email & WhatsApp Local Dispatch */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Email */}
        <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/65 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-sky-300">
              <Mail className="h-3.5 w-3.5" />
              {locale === 'zh-TW' ? '透過 Email 寄送命書' : 'Deliver Report via Email'}
            </span>
            <span className="text-[10px] text-slate-400">
              {smtpReady
                ? locale === 'zh-TW'
                  ? '● 本機 SMTP 已連線（自動附檔）'
                  : '● Local SMTP Active'
                : locale === 'zh-TW'
                ? 'mailto: ＋ 本機下載模式'
                : 'mailto: + Local File Mode'}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder={locale === 'zh-TW' ? '收件人 Email（例：name@example.com）' : 'Recipient email (e.g. name@example.com)'}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
            />
            <button
              type="button"
              onClick={handleEmailShare}
              disabled={busy !== null}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/20 border border-sky-400/45 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/30 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {busy === 'email'
                ? '...'
                : locale === 'zh-TW'
                ? `寄送 ${shareFormat.toUpperCase()}`
                : `Send ${shareFormat.toUpperCase()}`}
            </button>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/65 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
              <MessageCircle className="h-3.5 w-3.5" />
              {locale === 'zh-TW' ? '透過 WhatsApp 傳送' : 'Share via WhatsApp'}
            </span>
            <span className="text-[10px] text-slate-400">
              {locale === 'zh-TW' ? '國碼＋號碼（可留空自選聯絡人）' : 'Country code + number (optional)'}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="tel"
              value={whatsappPhone}
              onChange={(e) => setWhatsappPhone(e.target.value)}
              placeholder={locale === 'zh-TW' ? '例：886912345678 或 85291234567' : 'e.g. 85291234567 or 14155551234'}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono-astro text-xs text-white outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              onClick={handleWhatsAppShare}
              disabled={busy !== null}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/45 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30 disabled:opacity-50"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {busy === 'wa'
                ? '...'
                : locale === 'zh-TW'
                ? `傳送 ${shareFormat.toUpperCase()}`
                : `WhatsApp ${shareFormat.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
    </div>
  );
}
