import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { joinEnquirySchema } from '@/lib/validators';
import { escapeHtml, sendOfficeNotificationEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`enquiry:${ip}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = joinEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.carGroupId) {
      const group = await prisma.carGroup.findUnique({
        where: { id: data.carGroupId },
        select: { id: true },
      });
      if (!group) {
        data.carGroupId = '';
      }
    }

    const created = await prisma.enquiry.create({
      data: {
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        city: data.city,
        preferredBrand: data.preferredBrand,
        preferredModelOrCategory: data.preferredModelOrCategory,
        budgetRange: data.budgetRange,
        purchaseTimeline: data.purchaseTimeline,
        fuelPreference: data.fuelPreference || null,
        transmissionPreference: data.transmissionPreference || null,
        hasExchange: data.hasExchange,
        exchangeDetails: data.hasExchange ? data.exchangeDetails || null : null,
        financeRequired: data.financeRequired,
        isCorporateOrGroupPurchase: data.isCorporateOrGroupPurchase,
        preferredContactMethod: data.preferredContactMethod || null,
        bestTimeToContact: data.bestTimeToContact || null,
        notes: data.notes || null,
        consentAccepted: data.consentAccepted,
        sourceLocale: data.sourceLocale,
        carGroupId: data.carGroupId || null,
      },
      select: { id: true },
    });

    try {
      await sendOfficeNotificationEmail({
        subject: `[Deal4Wheels] New Join Group Enquiry: ${data.preferredBrand} ${data.preferredModelOrCategory} (${data.city})`,
        replyTo: data.email,
        text: [
          `New Join a Group Enquiry (${created.id})`,
          `Name: ${data.fullName}`,
          `Mobile: ${data.mobile}`,
          `Email: ${data.email}`,
          `City: ${data.city}`,
          `Preferred Brand: ${data.preferredBrand}`,
          `Model / Category: ${data.preferredModelOrCategory}`,
          `Budget Range: ${data.budgetRange}`,
          `Timeline: ${data.purchaseTimeline}`,
          `Fuel: ${data.fuelPreference || '-'} | Transmission: ${data.transmissionPreference || '-'}`,
          `Exchange: ${data.hasExchange ? `Yes (${data.exchangeDetails || '-'})` : 'No'}`,
          `Finance Info Only: ${data.financeRequired ? 'Yes' : 'No'}`,
          `Corporate/Group Purchase: ${data.isCorporateOrGroupPurchase ? 'Yes' : 'No'}`,
          `Contact Method: ${data.preferredContactMethod || '-'} | Best Time: ${data.bestTimeToContact || '-'}`,
          `Notes: ${data.notes || '-'}`,
        ].join('\n'),
        html: `
          <h2>New Join a Group Enquiry</h2>
          <p><strong>Reference ID:</strong> ${escapeHtml(created.id)}</p>
          <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
            <tr><td><strong>Name</strong></td><td>${escapeHtml(data.fullName)}</td></tr>
            <tr><td><strong>Mobile</strong></td><td>${escapeHtml(data.mobile)}</td></tr>
            <tr><td><strong>Email</strong></td><td>${escapeHtml(data.email)}</td></tr>
            <tr><td><strong>City</strong></td><td>${escapeHtml(data.city)}</td></tr>
            <tr><td><strong>Brand</strong></td><td>${escapeHtml(data.preferredBrand)}</td></tr>
            <tr><td><strong>Model / Category</strong></td><td>${escapeHtml(data.preferredModelOrCategory)}</td></tr>
            <tr><td><strong>Budget Range</strong></td><td>${escapeHtml(data.budgetRange)}</td></tr>
            <tr><td><strong>Purchase Timeline</strong></td><td>${escapeHtml(data.purchaseTimeline)}</td></tr>
            <tr><td><strong>Fuel / Transmission</strong></td><td>${escapeHtml(data.fuelPreference || '-')} / ${escapeHtml(data.transmissionPreference || '-')}</td></tr>
            <tr><td><strong>Exchange</strong></td><td>${data.hasExchange ? `Yes (${escapeHtml(data.exchangeDetails || '-')})` : 'No'}</td></tr>
            <tr><td><strong>Finance (Info Only)</strong></td><td>${data.financeRequired ? 'Yes' : 'No'}</td></tr>
            <tr><td><strong>Corporate / Group</strong></td><td>${data.isCorporateOrGroupPurchase ? 'Yes' : 'No'}</td></tr>
            <tr><td><strong>Notes</strong></td><td>${escapeHtml(data.notes || '-')}</td></tr>
          </table>
        `,
      });
    } catch (mailErr) {
      console.error('[api/enquiries] Notification email failed:', mailErr);
    }

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error('[api/enquiries] Error:', err);
    return NextResponse.json({ error: 'Unable to submit enquiry' }, { status: 500 });
  }
}
