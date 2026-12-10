'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Download, Search, Eye, X } from 'lucide-react';
import { CITIES, ENQUIRY_STATUSES } from '@/lib/types';

interface EnquiryRecord {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  preferredBrand: string;
  preferredModelOrCategory: string;
  budgetRange: string;
  purchaseTimeline: string;
  fuelPreference: string | null;
  transmissionPreference: string | null;
  hasExchange: boolean;
  exchangeDetails: string | null;
  financeRequired: boolean;
  isCorporateOrGroupPurchase: boolean;
  preferredContactMethod: string | null;
  bestTimeToContact: string | null;
  notes: string | null;
  status: string;
  internalNotes: string | null;
  sourceLocale: string;
  createdAt: string;
}

export function EnquiriesClient({ canExport }: { canExport: boolean }) {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const tStatuses = useTranslations('enquiryStatuses');
  const tForms = useTranslations('forms');

  const [items, setItems] = useState<EnquiryRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '15',
        status: statusFilter,
        city: cityFilter,
        sort,
      });
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, cityFilter, sort, q]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  function openDetail(item: EnquiryRecord) {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes || '');
  }

  async function saveUpdate() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus, internalNotes: editNotes }),
      });
      if (res.ok) {
        setSelected(null);
        await fetchList();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('enquiriesTitle')}</h1>
        {canExport && (
          <a
            href={`/api/admin/enquiries/export?status=${encodeURIComponent(statusFilter)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F2124] hover:bg-[#3A4148] text-white text-sm font-bold px-4 py-2.5"
          >
            <Download className="w-4 h-4 text-[#FF7A00]" />
            <span>{t('exportCsv')}</span>
          </a>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#3A4148]/60 absolute left-3 top-3" />
          <input
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder={t('searchEnquiries')}
            className="w-full rounded-lg border border-[#3A4148]/25 pl-9 pr-3 py-2 text-sm"
          />
        </div>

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

        <select
          value={cityFilter}
          onChange={(e) => {
            setPage(1);
            setCityFilter(e.target.value);
          }}
          className="rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
        >
          <option value="ALL">{tCommon('all')}</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
          className="rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
        >
          <option value="newest">{t('sortNewest')}</option>
          <option value="oldest">{t('sortOldest')}</option>
          <option value="city">{t('sortCity')}</option>
          <option value="status">{t('sortStatus')}</option>
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F7F5] border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
              <tr>
                <th className="py-3 px-4">{tForms('fullName')}</th>
                <th className="py-3 px-4">{tForms('mobile')}</th>
                <th className="py-3 px-4">{tForms('city')}</th>
                <th className="py-3 px-4">{t('brandLabel')} / {t('modelNameLabel')}</th>
                <th className="py-3 px-4">{tForms('budgetRange')}</th>
                <th className="py-3 px-4">{t('statusLabel')}</th>
                <th className="py-3 px-4 text-right">{tCommon('viewDetails')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#3A4148]">
                    {tCommon('loading')}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#3A4148]">
                    {tCommon('noResults')}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-[#E6E8EA]/60 hover:bg-[#F7F7F5]/60">
                    <td className="py-3 px-4 font-semibold text-[#1F2124]">
                      <div>{item.fullName}</div>
                      <div className="text-xs text-[#3A4148] font-normal">{item.email}</div>
                    </td>
                    <td className="py-3 px-4">{item.mobile}</td>
                    <td className="py-3 px-4">{item.city}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{item.preferredBrand}</div>
                      <div className="text-xs text-[#3A4148]">{item.preferredModelOrCategory}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">{item.budgetRange}<br />{item.purchaseTimeline}</td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-[#F7F7F5] border border-[#E6E8EA] px-2.5 py-0.5 text-xs font-semibold">
                        {tStatuses(item.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#3A4148]/25 px-3 py-1.5 text-xs font-bold hover:bg-[#1F2124] hover:text-white cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{tCommon('viewDetails')}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-[#E6E8EA] flex items-center justify-between text-xs text-[#3A4148]">
          <span>
            {tCommon('pageOf', { page, total: totalPages })} ({total})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#3A4148]/25 px-3 py-1.5 disabled:opacity-40 cursor-pointer"
            >
              {tCommon('previous')}
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#3A4148]/25 px-3 py-1.5 disabled:opacity-40 cursor-pointer"
            >
              {tCommon('next')}
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E8EA] pb-3">
              <h2 className="text-xl font-extrabold text-[#1F2124]">{t('enquiryDetails')}</h2>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-[#F7F7F5]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="font-semibold">{tForms('fullName')}:</span> {selected.fullName}</div>
              <div><span className="font-semibold">{tForms('mobile')}:</span> {selected.mobile}</div>
              <div><span className="font-semibold">{tForms('email')}:</span> {selected.email}</div>
              <div><span className="font-semibold">{tForms('city')}:</span> {selected.city}</div>
              <div><span className="font-semibold">{tForms('preferredBrand')}:</span> {selected.preferredBrand}</div>
              <div><span className="font-semibold">{tForms('preferredModelOrCategory')}:</span> {selected.preferredModelOrCategory}</div>
              <div><span className="font-semibold">{tForms('budgetRange')}:</span> {selected.budgetRange}</div>
              <div><span className="font-semibold">{tForms('purchaseTimeline')}:</span> {selected.purchaseTimeline}</div>
              <div><span className="font-semibold">{tForms('fuelPreference')}:</span> {selected.fuelPreference || '-'}</div>
              <div><span className="font-semibold">{tForms('transmissionPreference')}:</span> {selected.transmissionPreference || '-'}</div>
              <div><span className="font-semibold">Exchange:</span> {selected.hasExchange ? `${tCommon('yes')} (${selected.exchangeDetails || '-'})` : tCommon('no')}</div>
              <div><span className="font-semibold">Finance (Info):</span> {selected.financeRequired ? tCommon('yes') : tCommon('no')}</div>
              <div><span className="font-semibold">Corporate/Group:</span> {selected.isCorporateOrGroupPurchase ? tCommon('yes') : tCommon('no')}</div>
              <div><span className="font-semibold">Contact:</span> {selected.preferredContactMethod || '-'} ({selected.bestTimeToContact || '-'})</div>
            </div>

            {selected.notes && (
              <div className="rounded-xl bg-[#F7F7F5] p-3 text-sm">
                <div className="font-semibold text-xs text-[#3A4148] mb-1">{tForms('notes')}</div>
                <div>{selected.notes}</div>
              </div>
            )}

            <div className="space-y-3 pt-3 border-t border-[#E6E8EA]">
              <div>
                <label className="block text-xs font-bold text-[#1F2124] mb-1">{t('statusLabel')}</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
                >
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{tStatuses(s)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1F2124] mb-1">{t('internalNotesLabel')}</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-[#3A4148]/25 px-4 py-2 text-sm font-semibold"
                >
                  {tCommon('cancel')}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={saveUpdate}
                  className="rounded-lg bg-[#E10600] text-white px-5 py-2 text-sm font-bold cursor-pointer"
                >
                  {saving ? tCommon('saving') : t('updateStatus')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
