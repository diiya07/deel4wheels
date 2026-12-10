import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireApiAdmin } from '@/lib/auth';
import { carGroupInputSchema } from '@/lib/validators';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin('groups:write');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = carGroupInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.carGroup.update({
      where: { id },
      data: {
        ...(d.slug !== undefined ? { slug: d.slug } : {}),
        ...(d.brand !== undefined ? { brand: d.brand } : {}),
        ...(d.modelName !== undefined ? { modelName: d.modelName } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.fuelTypes !== undefined ? { fuelTypes: d.fuelTypes } : {}),
        ...(d.transmissions !== undefined ? { transmissions: d.transmissions } : {}),
        ...(d.priceRangeMin !== undefined ? { priceRangeMin: d.priceRangeMin } : {}),
        ...(d.priceRangeMax !== undefined ? { priceRangeMax: d.priceRangeMax } : {}),
        ...(d.priceRangeLabel !== undefined ? { priceRangeLabel: d.priceRangeLabel } : {}),
        ...(d.city !== undefined ? { city: d.city } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
        ...(d.isSample !== undefined ? { isSample: d.isSample } : {}),
        ...(d.showInterestCount !== undefined ? { showInterestCount: d.showInterestCount } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl || null } : {}),
        ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.shortSummary !== undefined ? { shortSummary: d.shortSummary } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.whoShouldJoin !== undefined ? { whoShouldJoin: d.whoShouldJoin } : {}),
        ...(d.benefits !== undefined ? { benefits: d.benefits } : {}),
        ...(d.statusNote !== undefined ? { statusNote: d.statusNote ?? undefined } : {}),
      },
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[api/admin/groups PATCH] Error:', err);
    return NextResponse.json({ error: 'Unable to update group' }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin('groups:delete');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const existing = await prisma.carGroup.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  }

  await prisma.carGroup.delete({ where: { id } });

  await writeAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: 'GROUP_DELETED',
    entityType: 'CarGroup',
    entityId: id,
    summary: `Deleted car group ${existing.brand} ${existing.modelName} (${existing.slug})`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
