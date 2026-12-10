import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';
import { UsersClient } from '@/components/admin/UsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const { admin, forbidden } = await requirePageAdmin('users:manage');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <UsersClient currentAdminId={admin.id} />
    </AdminShell>
  );
}
