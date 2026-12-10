import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { setAdminSessionCookie, verifyPassword } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { writeAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipRate = checkRateLimit(`admin-login-ip:${ip}`, 15, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait 15 minutes.' },
      { status: 429, headers: { 'Retry-After': String(ipRate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const userRate = checkRateLimit(`admin-login-user:${email}:${ip}`, 8, 15 * 60 * 1000);
    if (!userRate.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts for this account. Please wait 15 minutes.' },
        { status: 429, headers: { 'Retry-After': String(userRate.retryAfterSeconds) } }
      );
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      await writeAuditLog({
        actorEmail: email,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'AdminUser',
        summary: `Failed admin login attempt for unknown email ${email}`,
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (!admin.isActive) {
      await writeAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: 'ADMIN_LOGIN_DISABLED',
        entityType: 'AdminUser',
        entityId: admin.id,
        summary: `Disabled admin ${admin.email} attempted sign-in`,
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Account is disabled' }, { status: 403 });
    }

    const ok = await verifyPassword(password, admin.passwordHash);
    if (!ok) {
      await writeAuditLog({
        actorId: admin.id,
        actorEmail: admin.email,
        actorRole: admin.role,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'AdminUser',
        entityId: admin.id,
        summary: `Invalid password attempt for ${admin.email}`,
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    await setAdminSessionCookie({
      userId: admin.id,
      email: admin.email,
      role: admin.role,
      tokenVersion: admin.tokenVersion,
    });

    await writeAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'ADMIN_LOGIN_SUCCESS',
      entityType: 'AdminUser',
      entityId: admin.id,
      summary: `Admin ${admin.email} signed in`,
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      mustChangePassword: admin.mustChangePassword,
      role: admin.role,
    });
  } catch (err) {
    console.error('[api/admin/auth/login] Error:', err);
    return NextResponse.json({ error: 'Unable to sign in' }, { status: 500 });
  }
}
