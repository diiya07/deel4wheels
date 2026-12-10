'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, Trash2, Edit2, Star, X } from 'lucide-react';
import { ALLOWED_VEHICLE_CATEGORIES, GROUP_STATUSES, type LocalizedText } from '@/lib/types';

interface AdminGroupRecord {
  id: string;
  slug: string;
  brand: string;
  modelName: string;
  category: string;
  fuelTypes: string[];
  transmissions: string[];
  priceRangeMin: number;
  priceRangeMax: number;
  priceRangeLabel: string;
  city: string;
  status: string;
  isFeatured: boolean;
  isSample: boolean;
  showInterestCount: boolean;
  imageUrl: string | null;
  sortOrder: number;
  title: LocalizedText;
  shortSummary: LocalizedText;
  description: LocalizedText;
  whoShouldJoin: LocalizedText;
  benefits: LocalizedText;
  _count?: { interests: number };
}

const emptyLoc = (): LocalizedText => ({ en: '', hi: '', gu: '' });

export function GroupsClient({
  canWrite,
  canDelete,
}: {
  canWrite: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const tCats = useTranslations('categories');
  const tStatuses = useTranslations('groupStatuses');

  const [items, setItems] = useState<AdminGroupRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    slug: '',
    brand: '',
    modelName: '',
    category: 'COMPACT_SUV',
    fuelTypesText: 'Petrol, CNG',
    transmissionsText: 'Manual, Automatic (AT/CVT/DCT)',
    priceRangeMin: 800000,
    priceRangeMax: 1500000,
    priceRangeLabel: '₹8.0L – ₹15.0L',
    city: 'Ahmedabad',
    status: 'ACTIVE',
    isFeatured: false,
    isSample: false,
    showInterestCount: false,
    imageUrl: '/images/groups/compact-suv.svg',
    sortOrder: 10,
    title: emptyLoc(),
    shortSummary: emptyLoc(),
    description: emptyLoc(),
    whoShouldJoin: emptyLoc(),
    benefits: emptyLoc(),
  });

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/groups?page=${page}&pageSize=12`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  function openCreate() {
    setEditingId(null);
    setError(null);
    setForm({
      slug: '',
      brand: '',
      modelName: '',
      category: 'COMPACT_SUV',
      fuelTypesText: 'Petrol, CNG',
      transmissionsText: 'Manual, AMT',
      priceRangeMin: 800000,
      priceRangeMax: 1500000,
      priceRangeLabel: '₹8.0L – ₹15.0L',
      city: 'Ahmedabad',
      status: 'ACTIVE',
      isFeatured: false,
      isSample: false,
      showInterestCount: false,
      imageUrl: '/images/groups/compact-suv.svg',
      sortOrder: 10,
      title: emptyLoc(),
      shortSummary: emptyLoc(),
      description: emptyLoc(),
      whoShouldJoin: emptyLoc(),
      benefits: emptyLoc(),
    });
    setModalOpen(true);
  }

  function openEdit(g: AdminGroupRecord) {
    setEditingId(g.id);
    setError(null);
    setForm({
      slug: g.slug,
      brand: g.brand,
      modelName: g.modelName,
      category: g.category,
      fuelTypesText: g.fuelTypes.join(', '),
      transmissionsText: g.transmissions.join(', '),
      priceRangeMin: g.priceRangeMin,
      priceRangeMax: g.priceRangeMax,
      priceRangeLabel: g.priceRangeLabel,
      city: g.city,
      status: g.status,
      isFeatured: g.isFeatured,
      isSample: g.isSample,
      showInterestCount: g.showInterestCount,
      imageUrl: g.imageUrl || '/images/groups/compact-suv.svg',
      sortOrder: g.sortOrder,
      title: g.title,
      shortSummary: g.shortSummary,
      description: g.description,
      whoShouldJoin: g.whoShouldJoin,
      benefits: g.benefits,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      slug: form.slug,
      brand: form.brand,
      modelName: form.modelName,
      category: form.category,
      fuelTypes: form.fuelTypesText.split(',').map((s) => s.trim()).filter(Boolean),
      transmissions: form.transmissionsText.split(',').map((s) => s.trim()).filter(Boolean),
      priceRangeMin: Number(form.priceRangeMin),
      priceRangeMax: Number(form.priceRangeMax),
      priceRangeLabel: form.priceRangeLabel,
      city: form.city,
      status: form.status,
      isFeatured: form.isFeatured,
      isSample: form.isSample,
      showInterestCount: form.showInterestCount,
      imageUrl: form.imageUrl,
      sortOrder: Number(form.sortOrder),
      title: form.title,
      shortSummary: form.shortSummary,
      description: form.description,
      whoShouldJoin: form.whoShouldJoin,
      benefits: form.benefits,
    };

    try {
      const url = editingId ? `/api/admin/groups/${editingId}` : '/api/admin/groups';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Failed to save group');
        return;
      }
      setModalOpen(false);
      await fetchList();
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(id: string, patch: Record<string, unknown>) {
    await fetch(`/api/admin/groups/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    await fetchList();
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('confirmDeleteGroup'))) return;
    await fetch(`/api/admin/groups/${id}`, { method: 'DELETE' });
    await fetchList();
  }

  function renderLocInputs(
    label: string,
    val: LocalizedText,
    onChange: (next: LocalizedText) => void,
    multiline = false
  ) {
    return (
      <div className="space-y-2 rounded-xl bg-[#F7F7F5] p-3 border border-[#E6E8EA]">
        <div className="text-xs font-bold text-[#1F2124]">{label} (EN / HI / GU)</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {(['en', 'hi', 'gu'] as const).map((lang) =>
            multiline ? (
              <textarea
                key={lang}
                required
                rows={2}
                placeholder={`${label} (${lang.toUpperCase()})`}
                value={val[lang]}
                onChange={(e) => onChange({ ...val, [lang]: e.target.value })}
                className="w-full rounded-lg border border-[#3A4148]/25 bg-white px-2.5 py-1.5 text-xs"
              />
            ) : (
              <input
                key={lang}
                required
                placeholder={`${label} (${lang.toUpperCase()})`}
                value={val[lang]}
                onChange={(e) => onChange({ ...val, [lang]: e.target.value })}
                className="w-full rounded-lg border border-[#3A4148]/25 bg-white px-2.5 py-1.5 text-xs"
              />
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('groupsTitle')}</h1>
        {canWrite && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold px-4 py-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addNewGroup')}</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-[#E6E8EA] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F7F5] border-b border-[#E6E8EA] text-xs uppercase text-[#3A4148]">
              <tr>
                <th className="py-3 px-4">{t('brandLabel')} / {t('modelNameLabel')}</th>
                <th className="py-3 px-4">{t('categoryLabel')}</th>
                <th className="py-3 px-4">{t('cityLabel')}</th>
                <th className="py-3 px-4">{t('statusLabel')}</th>
                <th className="py-3 px-4">Interests</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center">{tCommon('loading')}</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center">{tCommon('noResults')}</td></tr>
              ) : (
                items.map((g) => (
                  <tr key={g.id} className="border-b border-[#E6E8EA]/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1F2124]">{g.brand} {g.modelName}</div>
                      <div className="text-xs text-[#3A4148]">{g.priceRangeLabel} • {g.slug}</div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">{tCats(g.category)}</td>
                    <td className="py-3 px-4 text-xs">{g.city}</td>
                    <td className="py-3 px-4">
                      {canWrite ? (
                        <select
                          value={g.status}
                          onChange={(e) => quickPatch(g.id, { status: e.target.value })}
                          className="rounded-lg border border-[#3A4148]/25 px-2 py-1 text-xs font-semibold"
                        >
                          {GROUP_STATUSES.map((st) => (
                            <option key={st} value={st}>{tStatuses(st)}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs font-semibold">{tStatuses(g.status)}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold">{g._count?.interests ?? 0}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {canWrite && (
                          <>
                            <button
                              type="button"
                              onClick={() => quickPatch(g.id, { isFeatured: !g.isFeatured })}
                              title={t('featuredLabel')}
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                g.isFeatured ? 'bg-[#FF7A00] text-white border-[#FF7A00]' : 'border-[#E6E8EA] text-[#3A4148]'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(g)}
                              className="p-1.5 rounded-lg border border-[#E6E8EA] hover:bg-[#1F2124] hover:text-white cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(g.id)}
                            className="p-1.5 rounded-lg border border-[#E10600]/30 text-[#E10600] hover:bg-[#E10600] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E8EA] pb-3">
              <h2 className="text-xl font-extrabold">{editingId ? t('editGroup') : t('addNewGroup')}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>

            {error && <div className="rounded-lg bg-[#E10600]/10 text-[#E10600] p-3 text-sm">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-xs font-bold mb-1">{t('slugLabel')} *</label>
                <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('brandLabel')} *</label>
                <input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('modelNameLabel')} *</label>
                <input required value={form.modelName} onChange={(e) => setForm({ ...form, modelName: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('categoryLabel')} *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs">
                  {ALLOWED_VEHICLE_CATEGORIES.map((c) => <option key={c} value={c}>{tCats(c)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('cityLabel')} *</label>
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('statusLabel')} *</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs">
                  {GROUP_STATUSES.map((s) => <option key={s} value={s}>{tStatuses(s)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('priceRangeLabel')} *</label>
                <input required value={form.priceRangeLabel} onChange={(e) => setForm({ ...form, priceRangeLabel: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('priceMinLabel')} *</label>
                <input type="number" required value={form.priceRangeMin} onChange={(e) => setForm({ ...form, priceRangeMin: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('priceMaxLabel')} *</label>
                <input type="number" required value={form.priceRangeMax} onChange={(e) => setForm({ ...form, priceRangeMax: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('fuelTypesLabel')} *</label>
                <input required value={form.fuelTypesText} onChange={(e) => setForm({ ...form, fuelTypesText: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('transmissionsLabel')} *</label>
                <input required value={form.transmissionsText} onChange={(e) => setForm({ ...form, transmissionsText: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('imageUrlLabel')}</label>
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs" />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-xs font-semibold">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> {t('featuredLabel')}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isSample} onChange={(e) => setForm({ ...form, isSample: e.target.checked })} /> {t('isSampleLabel')}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.showInterestCount} onChange={(e) => setForm({ ...form, showInterestCount: e.target.checked })} /> {t('showInterestCountLabel')}</label>
            </div>

            {renderLocInputs('Title', form.title, (v) => setForm({ ...form, title: v }))}
            {renderLocInputs('Short Summary', form.shortSummary, (v) => setForm({ ...form, shortSummary: v }), true)}
            {renderLocInputs('Description', form.description, (v) => setForm({ ...form, description: v }), true)}
            {renderLocInputs('Who Should Join', form.whoShouldJoin, (v) => setForm({ ...form, whoShouldJoin: v }), true)}
            {renderLocInputs('Benefits', form.benefits, (v) => setForm({ ...form, benefits: v }), true)}

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E6E8EA]">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-sm">{tCommon('cancel')}</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#E10600] text-white font-bold px-6 py-2 text-sm cursor-pointer">
                {saving ? tCommon('saving') : tCommon('save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
