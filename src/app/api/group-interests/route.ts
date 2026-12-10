import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { groupInterestSchema } from '@/lib/validators';
import { escapeHtml, sendOfficeNotificationEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`group-interest:${ip}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = groupInterestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const group = await prisma.carGroup.findUnique({
      where: { id: data.carGroupId },
      select: { id: true, slug: true, brand: true, modelName: true, status: true },
    });

    if (!group || (group.status !== 'ACTIVE' && group.status !== 'COMING_SOON')) {
      return NextResponse.json(
        { error: 'Selected car group is not currently accepting expressions of interest.' },
        { status: 400 }
      );
    }

    const created = await prisma.groupInterest.create({
      data: {
        carGroupId: group.id,
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        city: data.city,
        preferredVariant: data.preferredVariant || null,
        budgetRange: data.budgetRange || null,
        purchaseTimeline: data.purchaseTimeline,
        fuelPreference: data.fuelPreference || null,
        transmissionPreference: data.transmissionPreference || null,
        hasExchange: data.hasExchange,
        exchangeDetails: data.hasExchange ? data.exchangeDetails || null : null,
        financeRequired: data.financeRequired,
        notes: data.notes || null,
        consentAccepted: data.consentAccepted,
        sourceLocale: data.sourceLocale,
      },
      select: { id: true },
    });

    try {
      await sendOfficeNotificationEmail({
        subject: `[Deal4Wheels] Group Interest: ${group.brand} ${group.modelName} (${data.city})`,
        replyTo: data.email,
        text: [
          `New Group Interest (${created.id})`,
          `Group: ${group.brand} ${group.modelName} (${group.slug})`,
          `Name: ${data.fullName}`,
          `Mobile: ${data.mobile}`,
          `Email: ${data.email}`,
          `City: ${data.city}`,
          `Preferred Variant: ${data.preferredVariant || '-'}`,
          `Budget: ${data.budgetRange || '-'}`,
          `Timeline: ${data.purchaseTimeline}`,
          `Notes: ${data.notes || '-'}`,
        ].join('\n'),
        html: `
          <h2>New Group Interest Submission</h2>
          <p><strong>Group:</strong> ${escapeHtml(group.brand)} ${escapeHtml(group.modelName)}</p>
          <p><strong>Name:</strong> ${escapeHtml(data.fullName)}</p>
          <p><strong>Mobile:</strong> ${escapeHtml(data.mobile)}</p>
          <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
          <p><strong>City:</strong> ${escapeHtml(data.city)}</p>
          <p><strong>Preferred Variant:</strong> ${escapeHtml(data.preferredVariant || '-')}</p>
          <p><strong>Timeline:</strong> ${escapeHtml(data.purchaseTimeline)}</p>
          <p><strong>Notes:</strong> ${escapeHtml(data.notes || '-')}</p>
        `,
      });
    } catch (mailErr) {
      console.error('[api/group-interests] Notification email failed:', mailErr);
    }

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error('[api/group-interests] Error:', err);
    return NextResponse.json({ error: 'Unable to submit group interest' }, { status: 500 });
  }
}
