import { requirePageAdmin } from '@/lib/admin-guard';
import { hasPermission } from '@/lib/auth';
import { getSiteSettings } from '@/lib/settings-service';
import { AdminShell } from '@/components/admin/AdminShell';
import { SettingsClient } from '@/components/admin/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const { admin, forbidden } = await requirePageAdmin('settings:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  const initialSettings = await getSiteSettings();

  return (
    <AdminShell admin={admin}>
      <SettingsClient
        initialSettings={initialSettings}
        canEditPolicies={hasPermission(admin.role, 'settings:critical')}
      />
    </AdminShell>
  );
}
