'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { AllSiteSettings, LocalizedText } from '@/lib/types';

type TabKey = 'office' | 'hero' | 'home_sections' | 'policies' | 'seo';

export function SettingsClient({
  initialSettings,
  canEditPolicies,
}: {
  initialSettings: AllSiteSettings;
  canEditPolicies: boolean;
}) {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const [settings, setSettings] = useState<AllSiteSettings>(initialSettings);
  const [tab, setTab] = useState<TabKey>('office');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function saveSection(key: keyof AllSiteSettings, value: unknown) {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Failed to save settings' });
        return;
      }
      setMessage({ type: 'ok', text: `Saved "${key}" settings. Live on public site.` });
    } finally {
      setSaving(false);
    }
  }

  function LocEditor({
    label,
    value,
    onChange,
    multiline = false,
  }: {
    label: string;
    value: LocalizedText;
    onChange: (next: LocalizedText) => void;
    multiline?: boolean;
  }) {
    return (
      <div className="space-y-2 rounded-xl bg-[#F7F7F5] border border-[#E6E8EA] p-3.5">
        <div className="text-xs font-bold text-[#1F2124]">{label} (EN / HI / GU)</div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {(['en', 'hi', 'gu'] as const).map((lang) =>
            multiline ? (
              <textarea
                key={lang}
                rows={4}
                value={value[lang]}
                onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                placeholder={lang.toUpperCase()}
                className="w-full rounded-lg border border-[#3A4148]/25 bg-white px-3 py-2 text-xs"
              />
            ) : (
              <input
                key={lang}
                value={value[lang]}
                onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                placeholder={lang.toUpperCase()}
                className="w-full rounded-lg border border-[#3A4148]/25 bg-white px-3 py-2 text-xs"
              />
            )
          )}
        </div>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'office', label: t('tabOffice') },
    { key: 'hero', label: t('tabHero') },
    { key: 'home_sections', label: t('tabHomeSections') },
    ...(canEditPolicies ? [{ key: 'policies' as TabKey, label: t('tabPolicies') }] : []),
    { key: 'seo', label: t('tabSeo') },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('settingsTitle')}</h1>
        <p className="text-sm text-[#3A4148] mt-1">{t('settingsSubtitle')}</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E6E8EA] pb-3">
        {tabs.map((tb) => (
          <button
            key={tb.key}
            type="button"
            onClick={() => {
              setMessage(null);
              setTab(tb.key);
            }}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === tb.key
                ? 'bg-[#1F2124] text-white'
                : 'bg-white border border-[#E6E8EA] text-[#3A4148]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {message && (
        <div
          className={`rounded-xl p-3.5 flex items-center gap-2 text-sm font-medium ${
            message.type === 'ok'
              ? 'bg-emerald-50 border border-emerald-500/30 text-emerald-700'
              : 'bg-[#E10600]/10 border border-[#E10600]/30 text-[#E10600]'
          }`}
        >
          {message.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {tab === 'office' && (
        <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5 shadow-sm">
          <LocEditor
            label="Office Name"
            value={settings.office.officeName}
            onChange={(v) => setSettings({ ...settings, office: { ...settings.office, officeName: v } })}
          />
          <LocEditor
            label="Office Address"
            value={settings.office.address}
            onChange={(v) => setSettings({ ...settings, office: { ...settings.office, address: v } })}
            multiline
          />
          <LocEditor
            label="Office Timings"
            value={settings.office.timings}
            onChange={(v) => setSettings({ ...settings, office: { ...settings.office, timings: v } })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold mb-1">Phone</label>
              <input value={settings.office.phone} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, phone: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">WhatsApp</label>
              <input value={settings.office.whatsapp} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, whatsapp: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Email</label>
              <input value={settings.office.email} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, email: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input value={settings.office.city} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, city: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">State</label>
              <input value={settings.office.state} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, state: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Free Map Embed URL</label>
              <input value={settings.office.mapEmbedUrl} onChange={(e) => setSettings({ ...settings, office: { ...settings.office, mapEmbedUrl: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('office', settings.office)}
            className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
          >
            {saving ? tCommon('saving') : tCommon('save')}
          </button>
        </div>
      )}

      {tab === 'hero' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4 shadow-sm">
            <h2 className="font-extrabold text-lg">Hero Section</h2>
            <LocEditor label="Badge Text" value={settings.hero.badgeText} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, badgeText: v } })} />
            <LocEditor label="Headline" value={settings.hero.headline} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, headline: v } })} />
            <LocEditor label="Subheading" value={settings.hero.subheading} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, subheading: v } })} />
            <LocEditor label="Primary CTA" value={settings.hero.primaryCta} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, primaryCta: v } })} />
            <LocEditor label="Secondary CTA" value={settings.hero.secondaryCta} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, secondaryCta: v } })} />
            <LocEditor label="Disclaimer Line" value={settings.hero.disclaimerLine} onChange={(v) => setSettings({ ...settings, hero: { ...settings.hero, disclaimerLine: v } })} />
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSection('hero', settings.hero)}
              className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
            >
              {saving ? tCommon('saving') : tCommon('save')}
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg">Top Announcement Banner</h2>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={settings.banners.enabled}
                  onChange={(e) => setSettings({ ...settings, banners: { ...settings.banners, enabled: e.target.checked } })}
                />
                Enabled
              </label>
            </div>
            <LocEditor label="Banner Text" value={settings.banners.text} onChange={(v) => setSettings({ ...settings, banners: { ...settings.banners, text: v } })} />
            <LocEditor label="Banner Link Label" value={settings.banners.linkLabel} onChange={(v) => setSettings({ ...settings, banners: { ...settings.banners, linkLabel: v } })} />
            <div>
              <label className="block text-xs font-bold mb-1">Banner Link Path</label>
              <input value={settings.banners.linkHref} onChange={(e) => setSettings({ ...settings, banners: { ...settings.banners, linkHref: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSection('banners', settings.banners)}
              className="rounded-xl bg-[#1F2124] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
            >
              {saving ? tCommon('saving') : tCommon('save')}
            </button>
          </div>
        </div>
      )}

      {tab === 'home_sections' && (
        <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4 shadow-sm">
          <LocEditor label="Why Section Title" value={settings.home_sections.whyTitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, whyTitle: v } })} />
          <LocEditor label="Why Section Subtitle" value={settings.home_sections.whySubtitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, whySubtitle: v } })} />
          <LocEditor label="Trust Section Title" value={settings.home_sections.trustTitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, trustTitle: v } })} />
          <LocEditor label="Trust Section Subtitle" value={settings.home_sections.trustSubtitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, trustSubtitle: v } })} />
          <LocEditor label="Final CTA Title" value={settings.home_sections.finalCtaTitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, finalCtaTitle: v } })} />
          <LocEditor label="Final CTA Subtitle" value={settings.home_sections.finalCtaSubtitle} onChange={(v) => setSettings({ ...settings, home_sections: { ...settings.home_sections, finalCtaSubtitle: v } })} />
          <div className="flex flex-wrap gap-6 text-sm font-semibold">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={settings.home_sections.showTestimonials} onChange={(e) => setSettings({ ...settings, home_sections: { ...settings.home_sections, showTestimonials: e.target.checked } })} />
              Show Testimonials on Home
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={settings.home_sections.showAnimatedCounters} onChange={(e) => setSettings({ ...settings, home_sections: { ...settings.home_sections, showAnimatedCounters: e.target.checked } })} />
              Show Animated Counters
            </label>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('home_sections', settings.home_sections)}
            className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
          >
            {saving ? tCommon('saving') : tCommon('save')}
          </button>
        </div>
      )}

      {tab === 'policies' && canEditPolicies && (
        <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5 shadow-sm">
          <div>
            <label className="block text-xs font-bold mb-1">Last Updated Date (YYYY-MM-DD)</label>
            <input value={settings.policies.lastUpdated} onChange={(e) => setSettings({ ...settings, policies: { ...settings.policies, lastUpdated: e.target.value } })} className="rounded-lg border px-3 py-2 text-sm" />
          </div>
          <LocEditor label="Privacy Policy" value={settings.policies.privacyPolicy} onChange={(v) => setSettings({ ...settings, policies: { ...settings.policies, privacyPolicy: v } })} multiline />
          <LocEditor label="Terms of Use" value={settings.policies.termsOfUse} onChange={(v) => setSettings({ ...settings, policies: { ...settings.policies, termsOfUse: v } })} multiline />
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('policies', settings.policies)}
            className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
          >
            {saving ? tCommon('saving') : tCommon('save')}
          </button>
        </div>
      )}

      {tab === 'seo' && (
        <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4 shadow-sm">
          <LocEditor label="Site Title" value={settings.seo.siteTitle} onChange={(v) => setSettings({ ...settings, seo: { ...settings.seo, siteTitle: v } })} />
          <LocEditor label="Site Description" value={settings.seo.siteDescription} onChange={(v) => setSettings({ ...settings, seo: { ...settings.seo, siteDescription: v } })} multiline />
          <LocEditor label="Meta Keywords" value={settings.seo.keywords} onChange={(v) => setSettings({ ...settings, seo: { ...settings.seo, keywords: v } })} />
          <div>
            <label className="block text-xs font-bold mb-1">Open Graph Image Path</label>
            <input value={settings.seo.ogImage} onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, ogImage: e.target.value } })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection('seo', settings.seo)}
            className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
          >
            {saving ? tCommon('saving') : tCommon('save')}
          </button>
        </div>
      )}
    </div>
  );
}
