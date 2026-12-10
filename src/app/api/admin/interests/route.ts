import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import type { EnquiryStatusType } from '@/lib/types';

export async function GET(request: Request) {
  const auth = await requireApiAdmin('interests:read');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') || 15)));
  const status = searchParams.get('status') || '';
  const carGroupId = searchParams.get('carGroupId') || '';

  const where: Prisma.GroupInterestWhereInput = {};
  if (status && status !== 'ALL') {
    where.status = status as EnquiryStatusType;
  }
  if (carGroupId && carGroupId !== 'ALL') {
    where.carGroupId = carGroupId;
  }

  const [total, items] = await Promise.all([
    prisma.groupInterest.count({ where }),
    prisma.groupInterest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        carGroup: { select: { id: true, brand: true, modelName: true, slug: true } },
      },
    }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
