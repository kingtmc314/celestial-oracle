import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

/**
 * Local-only Stateless SMTP Email Dispatcher.
 * - Never writes attachments, personal data, or recipient emails to disk or any cloud DB.
 * - Holds the attachment buffer strictly in ephemeral RAM during the SMTP transaction, then discards it.
 */
export async function GET() {
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  return NextResponse.json({
    smtpConfigured,
    mode: 'local-stateless-ram-only',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      to,
      subject,
      text,
      attachmentBase64,
      attachmentFilename,
      attachmentMimeType,
    } = body as {
      to?: string;
      subject?: string;
      text?: string;
      attachmentBase64?: string;
      attachmentFilename?: string;
      attachmentMimeType?: string;
    };

    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a valid recipient email address.' },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '465', 10);
    const secure = process.env.SMTP_SECURE !== 'false';
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || user;

    if (!host || !user || !pass) {
      return NextResponse.json(
        {
          ok: false,
          code: 'SMTP_NOT_CONFIGURED',
          error:
            'Local SMTP is not configured in .env.local. Copy .env.local.example to .env.local or use instant mailto: + local download.',
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const attachments =
      attachmentBase64 && attachmentFilename
        ? [
            {
              filename: attachmentFilename,
              content: Buffer.from(attachmentBase64, 'base64'),
              contentType: attachmentMimeType || 'application/octet-stream',
            },
          ]
        : [];

    await transporter.sendMail({
      from,
      to,
      subject: subject || 'Celestial Oracle · Personal Prediction Report',
      text: text || 'Your locally generated prediction report is attached.',
      attachments,
    });

    // Zero logging of recipient or content; buffer goes out of scope immediately
    return NextResponse.json({
      ok: true,
      message: 'Dispatched via local stateless SMTP. Zero files saved on disk or cloud.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP dispatch error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
