import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  generateSecureTempPassword,
  hashPassword,
  requireApiAdmin,
} from '@/lib/auth';
import { adminUpdateSchema } from '@/lib/validators';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin('users:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
  }

  const body = await request.json();
  const parsed = adminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  // Enforce: nobody can change their own role or deactivate themselves
  if (id === auth.admin.id) {
    if (data.role !== undefined && data.role !== target.role) {
      return NextResponse.json(
        { error: 'Security rule: You cannot change your own role.' },
        { status: 403 }
      );
    }
    if (data.isActive === false) {
      return NextResponse.json(
        { error: 'Security rule: You cannot deactivate your own account.' },
        { status: 403 }
      );
    }
  }

  let temporaryPassword: string | undefined;
  let newPasswordHash: string | undefined;
  let bumpTokenVersion = false;

  if (data.resetPassword) {
    temporaryPassword = generateSecureTempPassword(14);
    newPasswordHash = await hashPassword(temporaryPassword);
    bumpTokenVersion = true;
  }

  if (data.role !== undefined && data.role !== target.role) {
    bumpTokenVersion = true;
  }
  if (data.isActive === false) {
    bumpTokenVersion = true;
  }

  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
      ...(newPasswordHash
        ? { passwordHash: newPasswordHash, mustChangePassword: true }
        : {}),
      ...(bumpTokenVersion ? { tokenVersion: { increment: 1 } } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      mustChangePassword: true,
      isActive: true,
      notes: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  if (data.role !== undefined && data.role !== target.role) {
    await writeAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: 'ADMIN_ROLE_CHANGED',
      entityType: 'AdminUser',
      entityId: id,
      summary: `Changed role of ${target.email} from ${target.role} to ${data.role}`,
      metadata: { from: target.role, to: data.role },
      ipAddress: ip,
    });
  }

  if (data.resetPassword) {
    await writeAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: 'ADMIN_TEMP_PASSWORD_ISSUED',
      entityType: 'AdminUser',
      entityId: id,
      summary: `Issued one-time temporary password for ${target.email} and invalidated old sessions`,
      ipAddress: ip,
    });
  }

  if (data.isActive !== undefined && data.isActive !== target.isActive) {
    await writeAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: data.isActive ? 'ADMIN_ACTIVATED' : 'ADMIN_DEACTIVATED',
      entityType: 'AdminUser',
      entityId: id,
      summary: `${data.isActive ? 'Activated' : 'Deactivated'} admin ${target.email}`,
      ipAddress: ip,
    });
  }

  return NextResponse.json({
    user: updated,
    ...(temporaryPassword ? { temporaryPassword } : {}),
  });
}
