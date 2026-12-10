import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import type { EnquiryStatusType } from '@/lib/types';

export async function GET(request: Request) {
  const auth = await requireApiAdmin('enquiries:read');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') || 15)));
  const status = searchParams.get('status') || '';
  const city = searchParams.get('city') || '';
  const q = searchParams.get('q')?.trim() || '';
  const sort = searchParams.get('sort') || 'newest';

  const where: Prisma.EnquiryWhereInput = {};
  if (status && status !== 'ALL') {
    where.status = status as EnquiryStatusType;
  }
  if (city && city !== 'ALL') {
    where.city = { equals: city, mode: 'insensitive' };
  }
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { mobile: { contains: q, mode: 'insensitive' } },
      { city: { contains: q, mode: 'insensitive' } },
      { preferredBrand: { contains: q, mode: 'insensitive' } },
      { preferredModelOrCategory: { contains: q, mode: 'insensitive' } },
    ];
  }

  let orderBy: Prisma.EnquiryOrderByWithRelationInput = { createdAt: 'desc' };
  if (sort === 'oldest') orderBy = { createdAt: 'asc' };
  else if (sort === 'city') orderBy = { city: 'asc' };
  else if (sort === 'status') orderBy = { status: 'asc' };

  const [total, items] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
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
