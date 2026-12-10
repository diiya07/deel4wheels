import { requirePageAdmin } from '@/lib/admin-guard';
import { prisma } from '@/lib/prisma';
import { AdminShell } from '@/components/admin/AdminShell';
import { InterestsClient } from '@/components/admin/InterestsClient';

export const dynamic = 'force-dynamic';

export default async function AdminInterestsPage() {
  const { admin, forbidden } = await requirePageAdmin('interests:read');
  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  const groups = await prisma.carGroup.findMany({
    orderBy: [{ sortOrder: 'asc' }],
    select: { id: true, brand: true, modelName: true },
  });

  return (
    <AdminShell admin={admin}>
      <InterestsClient groups={groups} />
    </AdminShell>
  );
}
