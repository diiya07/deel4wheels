import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  hashPassword,
  requireApiAdmin,
  setAdminSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { changePasswordSchema } from '@/lib/validators';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { writeAuditLog } from '@/lib/audit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`admin-pw:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const auth = await requireApiAdmin(undefined, { allowMustChangePassword: true });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { id: auth.admin.id } });
    if (!user) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    const currentMatches = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
    if (!currentMatches) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
    }

    const isSameAsCurrent = await verifyPassword(parsed.data.newPassword, user.passwordHash);
    if (isSameAsCurrent) {
      return NextResponse.json(
        { error: 'New password must be different from your current password' },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    const updated = await prisma.adminUser.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
        tokenVersion: { increment: 1 },
      },
    });

    // Re-issue cookie with incremented tokenVersion so current session stays valid while old sessions are invalidated
    await setAdminSessionCookie({
      userId: updated.id,
      email: updated.email,
      role: updated.role,
      tokenVersion: updated.tokenVersion,
    });

    await writeAuditLog({
      actorId: updated.id,
      actorEmail: updated.email,
      actorRole: updated.role,
      action: 'ADMIN_PASSWORD_CHANGED',
      entityType: 'AdminUser',
      entityId: updated.id,
      summary: `Admin ${updated.email} changed password and invalidated prior sessions`,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/admin/auth/change-password] Error:', err);
    return NextResponse.json({ error: 'Unable to update password' }, { status: 500 });
  }
}
