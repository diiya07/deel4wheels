import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';
import { ContentClient } from '@/components/admin/ContentClient';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const { admin, forbidden } = await requirePageAdmin('content:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <ContentClient />
    </AdminShell>
  );
}
