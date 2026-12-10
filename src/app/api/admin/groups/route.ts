import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { carGroupInputSchema } from '@/lib/validators';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';
import type { GroupStatusType } from '@/lib/types';

export async function GET(request: Request) {
  const auth = await requireApiAdmin('groups:read');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') || 15)));
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q')?.trim() || '';

  const where: Prisma.CarGroupWhereInput = {};
  if (status && status !== 'ALL') {
    where.status = status as GroupStatusType;
  }
  if (q) {
    where.OR = [
      { brand: { contains: q, mode: 'insensitive' } },
      { modelName: { contains: q, mode: 'insensitive' } },
      { city: { contains: q, mode: 'insensitive' } },
      { slug: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.carGroup.count({ where }),
    prisma.carGroup.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { _count: { select: { interests: true } } },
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

export async function POST(request: Request) {
  const auth = await requireApiAdmin('groups:write');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = carGroupInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.carGroup.create({
      data: {
        slug: d.slug,
        brand: d.brand,
        modelName: d.modelName,
        category: d.category,
        fuelTypes: d.fuelTypes,
        transmissions: d.transmissions,
        priceRangeMin: d.priceRangeMin,
        priceRangeMax: d.priceRangeMax,
        priceRangeLabel: d.priceRangeLabel,
        city: d.city,
        status: d.status,
        isFeatured: d.isFeatured,
        isSample: d.isSample,
        showInterestCount: d.showInterestCount,
        imageUrl: d.imageUrl || null,
        sortOrder: d.sortOrder,
        title: d.title,
        shortSummary: d.shortSummary,
        description: d.description,
        whoShouldJoin: d.whoShouldJoin,
        benefits: d.benefits,
        statusNote: d.statusNote ?? undefined,
      },
    });

    await writeAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: 'GROUP_CREATED',
      entityType: 'CarGroup',
      entityId: created.id,
      summary: `Created car group ${created.brand} ${created.modelName} (${created.slug})`,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/groups POST] Error:', err);
    return NextResponse.json({ error: 'Unable to create group (check unique slug)' }, { status: 400 });
  }
}
