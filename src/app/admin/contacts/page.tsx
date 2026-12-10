import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';
import { ContactsClient } from '@/components/admin/ContactsClient';

export const dynamic = 'force-dynamic';

export default async function AdminContactsPage() {
  const { admin, forbidden } = await requirePageAdmin('contacts:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  return (
    <AdminShell admin={admin}>
      <ContactsClient />
    </AdminShell>
  );
}
