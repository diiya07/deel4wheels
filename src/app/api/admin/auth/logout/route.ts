import { NextResponse } from 'next/server';
import { clearAdminSessionCookie, getAdminSession } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const admin = await getAdminSession();
  await clearAdminSessionCookie();

  if (admin) {
    await writeAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'ADMIN_LOGOUT',
      entityType: 'AdminUser',
      entityId: admin.id,
      summary: `Admin ${admin.email} signed out`,
      ipAddress: getClientIp(request),
    });
  }

  return NextResponse.json({ ok: true });
}
