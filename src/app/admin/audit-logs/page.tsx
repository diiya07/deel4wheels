import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';
import { AuditLogsClient } from '@/components/admin/AuditLogsClient';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogsPage() {
  const { admin, forbidden } = await requirePageAdmin('audit:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <AuditLogsClient />
    </AdminShell>
  );
}
