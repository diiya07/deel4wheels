import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hasPermission, requireApiAdmin } from '@/lib/auth';
import { getSiteSettings } from '@/lib/settings-service';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';

const settingKeys = ['office', 'hero', 'banners', 'seo', 'policies', 'home_sections'] as const;

const patchSchema = z.object({
  key: z.enum(settingKeys),
  value: z.record(z.unknown()),
});

export async function GET() {
  const auth = await requireApiAdmin('settings:read');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAdmin('settings:write');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid setting payload' }, { status: 400 });
  }

  const { key, value } = parsed.data;
  if (key === 'policies' && !hasPermission(auth.admin.role, 'settings:critical')) {
    return NextResponse.json(
      { error: 'Only SUPER_ADMIN can update legal policies' },
      { status: 403 }
    );
  }

  const updated = await prisma.siteSetting.upsert({
    where: { key },
    update: {
      value: value as object,
      updatedById: auth.admin.id,
    },
    create: {
      key,
      value: value as object,
      updatedById: auth.admin.id,
    },
  });

  await writeAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: 'SETTINGS_UPDATED',
    entityType: 'SiteSetting',
    entityId: updated.id,
    summary: `Updated site setting section "${key}"`,
    metadata: { key },
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ ok: true, setting: updated });
}
