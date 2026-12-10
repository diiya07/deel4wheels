import { redirect } from 'next/navigation';
import { getAdminSession, hasPermission, type AdminPermission, type AuthenticatedAdmin } from '@/lib/auth';

export async function requirePageAdmin(
  permission?: AdminPermission,
  options?: { allowMustChangePassword?: boolean }
): Promise<{ admin: AuthenticatedAdmin; forbidden: boolean }> {
  const admin = await getAdminSession();
  if (!admin) {
    redirect('/admin/login');
  }
  if (admin.mustChangePassword && !options?.allowMustChangePassword) {
    redirect('/admin/change-password');
  }
  if (permission && !hasPermission(admin.role, permission)) {
    return { admin, forbidden: true };
  }
  return { admin, forbidden: false };
}
