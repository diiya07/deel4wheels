import nodemailer from 'nodemailer';

export interface OfficeEmailPayload {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export async function sendOfficeNotificationEmail(
  payload: OfficeEmailPayload
): Promise<{ sent: boolean; mode: 'smtp' | 'console' | 'skipped' }> {
  const recipient = process.env.OFFICE_NOTIFICATION_EMAIL?.trim();
  if (!recipient) {
    console.warn('[mail] OFFICE_NOTIFICATION_EMAIL not configured; skipping email send.');
    return { sent: false, mode: 'skipped' };
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || 'Deal4Wheels <no-reply@deal4wheels.in>';

  if (!host) {
    console.info('[mail:dev-preview]', {
      to: recipient,
      from,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
    });
    return { sent: true, mode: 'console' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });

  await transporter.sendMail({
    from,
    to: recipient,
    replyTo: payload.replyTo,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  });

  return { sent: true, mode: 'smtp' };
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
