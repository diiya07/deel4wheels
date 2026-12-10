import { requirePageAdmin } from '@/lib/admin-guard';
import { hasPermission } from '@/lib/auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { EnquiriesClient } from '@/components/admin/EnquiriesClient';

export const dynamic = 'force-dynamic';

export default async function AdminEnquiriesPage() {
  const { admin, forbidden } = await requirePageAdmin('enquiries:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <EnquiriesClient canExport={hasPermission(admin.role, 'enquiries:export')} />
    </AdminShell>
  );
}
