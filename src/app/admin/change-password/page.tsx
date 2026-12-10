import { getTranslations } from 'next-intl/server';
import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';
import { ChangePasswordClient } from '@/components/admin/ChangePasswordClient';

export const dynamic = 'force-dynamic';

export default async function AdminChangePasswordPage() {
  const { admin } = await requirePageAdmin(undefined, { allowMustChangePassword: true });
  const t = await getTranslations('admin');

  return (
    <AdminShell admin={admin}>
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-extrabold text-[#1F2124]">{t('changePasswordTitle')}</h1>
        {admin.mustChangePassword && (
          <div className="rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00] p-4 text-sm font-semibold text-[#1F2124]">
            {t('mustChangePasswordBanner')}
          </div>
        )}
        <ChangePasswordClient />
      </div>
    </AdminShell>
  );
}
