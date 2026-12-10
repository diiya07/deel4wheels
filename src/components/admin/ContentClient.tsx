'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, Trash2 } from 'lucide-react';
import type { LocalizedText } from '@/lib/types';

interface FaqRow {
  id: string;
  slug: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
  showOnHome: boolean;
  question: LocalizedText;
  answer: LocalizedText;
}

interface TestimonialRow {
  id: string;
  authorName: string;
  city: string;
  vehicleInfo: string;
  quote: LocalizedText;
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export function ContentClient() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);

  const [newFaq, setNewFaq] = useState({
    slug: '',
    sortOrder: 20,
    showOnHome: false,
    question: { en: '', hi: '', gu: '' },
    answer: { en: '', hi: '', gu: '' },
  });

  const [newTesti, setNewTesti] = useState({
    authorName: '',
    city: '',
    vehicleInfo: '',
    isSample: false,
    quote: { en: '', hi: '', gu: '' },
  });

  const loadAll = useCallback(async () => {
    const [fRes, tRes] = await Promise.all([
      fetch('/api/admin/content/faqs'),
      fetch('/api/admin/content/testimonials'),
    ]);
    if (fRes.ok) {
      const fData = await fRes.json();
      setFaqs(fData.items || []);
    }
    if (tRes.ok) {
      const tData = await tRes.json();
      setTestimonials(tData.items || []);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/content/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newFaq, category: 'general', isPublished: true }),
    });
    if (res.ok) {
      setNewFaq({
        slug: '',
        sortOrder: 20,
        showOnHome: false,
        question: { en: '', hi: '', gu: '' },
        answer: { en: '', hi: '', gu: '' },
      });
      await loadAll();
    }
  }

  async function toggleFaq(faq: FaqRow, patch: Partial<FaqRow>) {
    await fetch(`/api/admin/content/faqs/${faq.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    await loadAll();
  }

  async function deleteFaq(id: string) {
    await fetch(`/api/admin/content/faqs/${id}`, { method: 'DELETE' });
    await loadAll();
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/content/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newTesti, isPublished: true, sortOrder: 10 }),
    });
    if (res.ok) {
      setNewTesti({
        authorName: '',
        city: '',
        vehicleInfo: '',
        isSample: false,
        quote: { en: '', hi: '', gu: '' },
      });
      await loadAll();
    }
  }

  async function deleteTestimonial(id: string) {
    await fetch(`/api/admin/content/testimonials/${id}`, { method: 'DELETE' });
    await loadAll();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('contentTitle')}</h1>

      {/* FAQs */}
      <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5 shadow-sm">
        <h2 className="text-xl font-extrabold">FAQs ({faqs.length})</h2>
        <div className="space-y-2.5">
          {faqs.map((f) => (
            <div key={f.id} className="rounded-xl bg-[#F7F7F5] border border-[#E6E8EA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#1F2124]">{f.question.en}</div>
                <div className="text-xs text-[#3A4148] line-clamp-1">{f.answer.en}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={f.showOnHome} onChange={(e) => toggleFaq(f, { showOnHome: e.target.checked })} />
                  Home
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={f.isPublished} onChange={(e) => toggleFaq(f, { isPublished: e.target.checked })} />
                  Published
                </label>
                <button type="button" onClick={() => deleteFaq(f.id)} className="text-[#E10600] p-1 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={addFaq} className="pt-4 border-t border-[#E6E8EA] space-y-3">
          <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#E10600]" /> {t('addFaq')}</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <input required placeholder="slug-id" value={newFaq.slug} onChange={(e) => setNewFaq({ ...newFaq, slug: e.target.value })} className="rounded-lg border px-3 py-2" />
            <input type="number" placeholder="Sort order" value={newFaq.sortOrder} onChange={(e) => setNewFaq({ ...newFaq, sortOrder: Number(e.target.value) })} className="rounded-lg border px-3 py-2" />
            <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={newFaq.showOnHome} onChange={(e) => setNewFaq({ ...newFaq, showOnHome: e.target.checked })} /> Show on Home</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <input required placeholder="Question (EN)" value={newFaq.question.en} onChange={(e) => setNewFaq({ ...newFaq, question: { ...newFaq.question, en: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <input required placeholder="Question (HI)" value={newFaq.question.hi} onChange={(e) => setNewFaq({ ...newFaq, question: { ...newFaq.question, hi: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <input required placeholder="Question (GU)" value={newFaq.question.gu} onChange={(e) => setNewFaq({ ...newFaq, question: { ...newFaq.question, gu: e.target.value } })} className="rounded-lg border px-3 py-2" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <textarea required rows={2} placeholder="Answer (EN)" value={newFaq.answer.en} onChange={(e) => setNewFaq({ ...newFaq, answer: { ...newFaq.answer, en: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <textarea required rows={2} placeholder="Answer (HI)" value={newFaq.answer.hi} onChange={(e) => setNewFaq({ ...newFaq, answer: { ...newFaq.answer, hi: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <textarea required rows={2} placeholder="Answer (GU)" value={newFaq.answer.gu} onChange={(e) => setNewFaq({ ...newFaq, answer: { ...newFaq.answer, gu: e.target.value } })} className="rounded-lg border px-3 py-2" />
          </div>
          <button type="submit" className="rounded-lg bg-[#1F2124] text-white font-bold text-xs px-5 py-2.5 cursor-pointer">
            {tCommon('create')}
          </button>
        </form>
      </div>

      {/* Testimonials */}
      <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5 shadow-sm">
        <h2 className="text-xl font-extrabold">Testimonials ({testimonials.length})</h2>
        <div className="space-y-2.5">
          {testimonials.map((item) => (
            <div key={item.id} className="rounded-xl bg-[#F7F7F5] border border-[#E6E8EA] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm">{item.authorName} • {item.city} ({item.vehicleInfo})</div>
                <div className="text-xs text-[#3A4148]">{item.quote.en}</div>
              </div>
              <button type="button" onClick={() => deleteTestimonial(item.id)} className="text-[#E10600] p-1 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={addTestimonial} className="pt-4 border-t border-[#E6E8EA] space-y-3">
          <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#E10600]" /> {t('addTestimonial')}</div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input required placeholder="Author Name" value={newTesti.authorName} onChange={(e) => setNewTesti({ ...newTesti, authorName: e.target.value })} className="rounded-lg border px-3 py-2" />
            <input required placeholder="City" value={newTesti.city} onChange={(e) => setNewTesti({ ...newTesti, city: e.target.value })} className="rounded-lg border px-3 py-2" />
            <input required placeholder="Vehicle Info" value={newTesti.vehicleInfo} onChange={(e) => setNewTesti({ ...newTesti, vehicleInfo: e.target.value })} className="rounded-lg border px-3 py-2" />
            <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={newTesti.isSample} onChange={(e) => setNewTesti({ ...newTesti, isSample: e.target.checked })} /> Sample Badge</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <textarea required rows={2} placeholder="Quote (EN)" value={newTesti.quote.en} onChange={(e) => setNewTesti({ ...newTesti, quote: { ...newTesti.quote, en: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <textarea required rows={2} placeholder="Quote (HI)" value={newTesti.quote.hi} onChange={(e) => setNewTesti({ ...newTesti, quote: { ...newTesti.quote, hi: e.target.value } })} className="rounded-lg border px-3 py-2" />
            <textarea required rows={2} placeholder="Quote (GU)" value={newTesti.quote.gu} onChange={(e) => setNewTesti({ ...newTesti, quote: { ...newTesti.quote, gu: e.target.value } })} className="rounded-lg border px-3 py-2" />
          </div>
          <button type="submit" className="rounded-lg bg-[#1F2124] text-white font-bold text-xs px-5 py-2.5 cursor-pointer">
            {tCommon('create')}
          </button>
        </form>
      </div>
    </div>
  );
}
