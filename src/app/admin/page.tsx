import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import { requirePageAdmin } from '@/lib/admin-guard';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const { admin, forbidden } = await requirePageAdmin('dashboard:read');
  const t = await getTranslations('admin');
  const tEnqStatuses = await getTranslations('enquiryStatuses');
  const tGroupStatuses = await getTranslations('groupStatuses');

  if (forbidden) {
    return (
      <AdminShell admin={admin} forbidden>
        <div />
      </AdminShell>
    );
  }

  const [
    totalEnquiries,
    newEnquiries,
    enquiriesByStatus,
    activeGroups,
    totalInterests,
    newContacts,
    recentEnquiries,
    groupsWithCounts,
  ] = await Promise.all([
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: 'NEW' } }),
    prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.carGroup.count({ where: { status: 'ACTIVE' } }),
    prisma.groupInterest.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.carGroup.findMany({
      orderBy: [{ sortOrder: 'asc' }],
      take: 8,
      include: { _count: { select: { interests: true } } },
    }),
  ]);

  const cards = [
    { label: t('statTotalEnquiries'), value: totalEnquiries },
    { label: t('statNewEnquiries'), value: newEnquiries },
    { label: t('statActiveGroups'), value: activeGroups },
    { label: t('statGroupInterests'), value: totalInterests },
    { label: t('statNewContacts'), value: newContacts },
  ];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('dashboardTitle')}</h1>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="rounded-2xl bg-white border border-[#E6E8EA] p-5 shadow-sm">
              <div className="text-xs font-semibold text-[#3A4148]">{c.label}</div>
              <div className="text-3xl font-extrabold text-[#1F2124] mt-2">{c.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#1F2124]">{t('enquiriesByStatus')}</h2>
            <div className="grid grid-cols-2 gap-3">
              {enquiriesByStatus.map((row) => (
                <div key={row.status} className="rounded-xl bg-[#F7F7F5] px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#3A4148]">{tEnqStatuses(row.status)}</span>
                  <span className="text-base font-extrabold text-[#1F2124]">{row._count._all}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-[#1F2124]">{t('groupInterestBreakdown')}</h2>
            <div className="space-y-2.5">
              {groupsWithCounts.map((g) => (
                <div key={g.id} className="flex items-center justify-between gap-2 text-sm border-b border-[#E6E8EA]/60 pb-2">
                  <div>
                    <div className="font-bold text-[#1F2124]">{g.brand} {g.modelName}</div>
                    <div className="text-xs text-[#3A4148]">{tGroupStatuses(g.status)} • {g.city}</div>
                  </div>
                  <span className="rounded-full bg-[#1F2124] text-white text-xs font-bold px-3 py-1">
                    {g._count.interests}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#1F2124]">{t('recentEnquiries')}</h2>
            <Link href="/admin/enquiries" className="text-sm font-bold text-[#E10600] hover:underline">
              {t('navEnquiries')} →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">City</th>
                  <th className="py-2.5 pr-4">Vehicle</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((e) => (
                  <tr key={e.id} className="border-b border-[#E6E8EA]/50">
                    <td className="py-2.5 pr-4 font-semibold text-[#1F2124]">{e.fullName}</td>
                    <td className="py-2.5 pr-4 text-[#3A4148]">{e.city}</td>
                    <td className="py-2.5 pr-4 text-[#3A4148]">{e.preferredBrand} {e.preferredModelOrCategory}</td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-[#F7F7F5] border border-[#E6E8EA] px-2.5 py-0.5 text-xs font-semibold">
                        {tEnqStatuses(e.status)}
                      </span>
                    </td>
                    <td className="py-2.5 text-xs text-[#3A4148]">{e.createdAt.toISOString().slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
