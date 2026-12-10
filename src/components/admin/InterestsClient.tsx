'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ENQUIRY_STATUSES } from '@/lib/types';

interface InterestRow {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  preferredVariant: string | null;
  purchaseTimeline: string;
  status: string;
  internalNotes: string | null;
  createdAt: string;
  carGroup: { id: string; brand: string; modelName: string };
}

export function InterestsClient({
  groups,
}: {
  groups: { id: string; brand: string; modelName: string }[];
}) {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const tStatuses = useTranslations('enquiryStatuses');

  const [items, setItems] = useState<InterestRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '15',
        status: statusFilter,
        carGroupId: groupFilter,
      });
      const res = await fetch(`/api/admin/interests?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, groupFilter]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  async function updateRow(id: string, status: string, internalNotes: string | null) {
    await fetch(`/api/admin/interests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, internalNotes }),
    });
    await fetchList();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('interestsTitle')}</h1>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={groupFilter}
          onChange={(e) => {
            setPage(1);
            setGroupFilter(e.target.value);
          }}
          className="rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
        >
          <option value="ALL">{tCommon('all')}</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.brand} {g.modelName}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
        >
          <option value="ALL">{tCommon('all')}</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{tStatuses(s)}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F7F5] border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
              <tr>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Car Group</th>
                <th className="py-3 px-4">City / Timeline</th>
                <th className="py-3 px-4">{t('statusLabel')}</th>
                <th className="py-3 px-4">{t('internalNotesLabel')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="py-8 text-center">{tCommon('loading')}</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center">{tCommon('noResults')}</td></tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id} className="border-b border-[#E6E8EA]/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1F2124]">{row.fullName}</div>
                      <div className="text-xs text-[#3A4148]">{row.mobile} • {row.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{row.carGroup.brand} {row.carGroup.modelName}</div>
                      <div className="text-xs text-[#3A4148]">{row.preferredVariant || '-'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">{row.city}<br />{row.purchaseTimeline}</td>
                    <td className="py-3 px-4">
                      <select
                        value={row.status}
                        onChange={(e) => updateRow(row.id, e.target.value, row.internalNotes)}
                        className="rounded-lg border border-[#3A4148]/25 px-2 py-1 text-xs font-semibold"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>{tStatuses(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        defaultValue={row.internalNotes || ''}
                        onBlur={(e) => {
                          if (e.target.value !== (row.internalNotes || '')) {
                            updateRow(row.id, row.status, e.target.value);
                          }
                        }}
                        placeholder="Add note & blur to save"
                        className="w-full min-w-[180px] rounded-lg border border-[#3A4148]/25 px-2.5 py-1 text-xs"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#E6E8EA] flex items-center justify-between text-xs text-[#3A4148]">
          <span>{tCommon('pageOf', { page, total: totalPages })}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-3 py-1 disabled:opacity-40">{tCommon('previous')}</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1 disabled:opacity-40">{tCommon('next')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
