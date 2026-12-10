import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { contactMessageSchema } from '@/lib/validators';
import { escapeHtml, sendOfficeNotificationEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many messages. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const created = await prisma.contactMessage.create({
      data: {
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        city: data.city || null,
        subject: data.subject,
        message: data.message,
        sourceLocale: data.sourceLocale,
      },
      select: { id: true },
    });

    try {
      await sendOfficeNotificationEmail({
        subject: `[Deal4Wheels] Contact Message: ${data.subject}`,
        replyTo: data.email,
        text: [
          `New Contact Message (${created.id})`,
          `Name: ${data.fullName}`,
          `Mobile: ${data.mobile}`,
          `Email: ${data.email}`,
          `City: ${data.city || '-'}`,
          `Subject: ${data.subject}`,
          `Message: ${data.message}`,
        ].join('\n'),
        html: `
          <h2>New Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(data.fullName)}</p>
          <p><strong>Mobile:</strong> ${escapeHtml(data.mobile)}</p>
          <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
          <p><strong>City:</strong> ${escapeHtml(data.city || '-')}</p>
          <p><strong>Subject:</strong> ${escapeHtml(data.subject)}</p>
          <p><strong>Message:</strong><br/>${escapeHtml(data.message).replaceAll('\n', '<br/>')}</p>
        `,
      });
    } catch (mailErr) {
      console.error('[api/contact] Notification email failed:', mailErr);
    }

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error('[api/contact] Error:', err);
    return NextResponse.json({ error: 'Unable to send message' }, { status: 500 });
  }
}
