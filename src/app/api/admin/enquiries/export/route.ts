import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';
import type { EnquiryStatusType } from '@/lib/types';

function csvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  // Protect CSV formulas from spreadsheet injection
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const auth = await requireApiAdmin('enquiries:export');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';
  const where: Prisma.EnquiryWhereInput = {};
  if (status && status !== 'ALL') {
    where.status = status as EnquiryStatusType;
  }

  const rows = await prisma.enquiry.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 5000,
  });

  const headers = [
    'ID',
    'CreatedAt',
    'Status',
    'FullName',
    'Mobile',
    'Email',
    'City',
    'PreferredBrand',
    'ModelOrCategory',
    'BudgetRange',
    'PurchaseTimeline',
    'FuelPreference',
    'TransmissionPreference',
    'HasExchange',
    'ExchangeDetails',
    'FinanceRequired',
    'CorporateOrGroup',
    'ContactMethod',
    'BestTime',
    'Notes',
    'InternalNotes',
  ];

  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.createdAt.toISOString(),
        r.status,
        r.fullName,
        r.mobile,
        r.email,
        r.city,
        r.preferredBrand,
        r.preferredModelOrCategory,
        r.budgetRange,
        r.purchaseTimeline,
        r.fuelPreference,
        r.transmissionPreference,
        r.hasExchange,
        r.exchangeDetails,
        r.financeRequired,
        r.isCorporateOrGroupPurchase,
        r.preferredContactMethod,
        r.bestTimeToContact,
        r.notes,
        r.internalNotes,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];

  await writeAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: 'ENQUIRIES_EXPORTED_CSV',
    entityType: 'Enquiry',
    summary: `Exported ${rows.length} enquiries to CSV`,
    ipAddress: getClientIp(request),
  });

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="deal4wheels-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
