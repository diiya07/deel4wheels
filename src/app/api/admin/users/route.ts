import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  generateSecureTempPassword,
  hashPassword,
  requireApiAdmin,
} from '@/lib/auth';
import { adminCreateSchema } from '@/lib/validators';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';

export async function GET() {
  const auth = await requireApiAdmin('users:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const users = await prisma.adminUser.findMany({
    orderBy: [{ createdAt: 'desc' }],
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

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin('users:manage');
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const parsed = adminCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const existing = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json({ error: 'An admin user with this email already exists' }, { status: 409 });
    }

    const tempPassword = generateSecureTempPassword(14);
    const passwordHash = await hashPassword(tempPassword);

    const created = await prisma.adminUser.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        mobile: parsed.data.mobile,
        role: parsed.data.role,
        notes: parsed.data.notes || null,
        passwordHash,
        mustChangePassword: true,
        isActive: true,
        createdById: auth.admin.id,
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
        createdAt: true,
      },
    });

    await writeAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: 'ADMIN_CREATED',
      entityType: 'AdminUser',
      entityId: created.id,
      summary: `Created admin ${created.email} with role ${created.role}`,
      metadata: { role: created.role },
      ipAddress: getClientIp(request),
    });

    // Temp password is returned ONCE in this creation response and never stored in plaintext
    return NextResponse.json({ user: created, temporaryPassword: tempPassword }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/users POST] Error:', err);
    return NextResponse.json({ error: 'Unable to create admin user' }, { status: 500 });
  }
}
