import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireApiAdmin('dashboard:read');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    totalEnquiries,
    newEnquiries,
    enquiriesByStatus,
    activeGroups,
    totalInterests,
    newContacts,
    recentEnquiries,
    groupsWithCounts,
  ] = await Promise.all([
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: 'NEW' } }),
    prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.carGroup.count({ where: { status: 'ACTIVE' } }),
    prisma.groupInterest.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        fullName: true,
        city: true,
        preferredBrand: true,
        preferredModelOrCategory: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.carGroup.findMany({
      orderBy: [{ sortOrder: 'asc' }],
      take: 10,
      select: {
        id: true,
        brand: true,
        modelName: true,
        status: true,
        _count: { select: { interests: true } },
      },
    }),
  ]);

  return NextResponse.json({
    totals: {
      totalEnquiries,
      newEnquiries,
      activeGroups,
      totalInterests,
      newContacts,
    },
    enquiriesByStatus: enquiriesByStatus.map((row) => ({
      status: row.status,
      count: row._count._all,
    })),
    recentEnquiries,
    groupInterestCounts: groupsWithCounts.map((g) => ({
      id: g.id,
      label: `${g.brand} ${g.modelName}`,
      status: g.status,
      count: g._count.interests,
    })),
  });
}
