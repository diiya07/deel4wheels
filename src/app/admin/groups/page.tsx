import { requirePageAdmin } from '@/lib/admin-guard';
import { hasPermission } from '@/lib/auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { GroupsClient } from '@/components/admin/GroupsClient';

export const dynamic = 'force-dynamic';

export default async function AdminGroupsPage() {
  const { admin, forbidden } = await requirePageAdmin('groups:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <GroupsClient
        canWrite={hasPermission(admin.role, 'groups:write')}
        canDelete={hasPermission(admin.role, 'groups:delete')}
      />
    </AdminShell>
  );
}
