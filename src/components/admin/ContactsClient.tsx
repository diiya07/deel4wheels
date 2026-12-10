'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CONTACT_STATUSES } from '@/lib/types';

interface ContactRow {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string | null;
  subject: string;
  message: string;
  status: string;
  internalNotes: string | null;
  createdAt: string;
}

export function ContactsClient() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const tStatuses = useTranslations('contactStatuses');

  const [items, setItems] = useState<ContactRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/contacts?page=${page}&pageSize=15&status=${statusFilter}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  async function updateRow(id: string, status: string, internalNotes: string | null) {
    await fetch(`/api/admin/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, internalNotes }),
    });
    await fetchList();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('contactsTitle')}</h1>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-lg border border-[#3A4148]/25 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">{tCommon('all')}</option>
          {CONTACT_STATUSES.map((s) => (
            <option key={s} value={s}>{tStatuses(s)}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm">{tCommon('loading')}</div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-sm">{tCommon('noResults')}</div>
        ) : (
          items.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white border border-[#E6E8EA] p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-base text-[#1F2124]">{c.subject}</h2>
                  <p className="text-xs text-[#3A4148]">
                    {c.fullName} • {c.mobile} • {c.email} {c.city ? `• ${c.city}` : ''}
                  </p>
                </div>
                <select
                  value={c.status}
                  onChange={(e) => updateRow(c.id, e.target.value, c.internalNotes)}
                  className="rounded-lg border border-[#3A4148]/25 px-2.5 py-1 text-xs font-semibold"
                >
                  {CONTACT_STATUSES.map((s) => (
                    <option key={s} value={s}>{tStatuses(s)}</option>
                  ))}
                </select>
              </div>

              <p className="text-sm text-[#3A4148] bg-[#F7F7F5] rounded-xl p-3">{c.message}</p>

              <input
                defaultValue={c.internalNotes || ''}
                onBlur={(e) => {
                  if (e.target.value !== (c.internalNotes || '')) {
                    updateRow(c.id, c.status, e.target.value);
                  }
                }}
                placeholder={`${t('internalNotesLabel')} (blur to save)`}
                className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-1.5 text-xs"
              />
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#3A4148]">
        <span>{tCommon('pageOf', { page, total: totalPages })}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-40">{tCommon('previous')}</button>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-40">{tCommon('next')}</button>
        </div>
      </div>
    </div>
  );
}
