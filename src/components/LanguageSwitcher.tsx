'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';
import type { AppLocale } from '@/lib/types';

const LOCALE_LABELS: Record<AppLocale, { short: string; full: string }> = {
  en: { short: 'EN', full: 'English' },
  hi: { short: 'हिं', full: 'हिन्दी' },
  gu: { short: 'ગુ', full: 'ગુજરાતી' },
};

export function LanguageSwitcher({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('nav');
  const router = useRouter();
  const [switching, setSwitching] = useState(false);

  async function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === locale || switching) return;
    setSwitching(true);
    try {
      await fetch('/api/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  const baseBg =
    variant === 'dark'
      ? 'bg-[#3A4148]/70 text-[#F7F7F5] border-[#E6E8EA]/15'
      : 'bg-[#E6E8EA]/70 text-[#1F2124] border-[#3A4148]/15';

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-1 text-xs font-semibold ${baseBg}`}
      role="group"
      aria-label={t('language')}
    >
      <Globe className="w-3.5 h-3.5 mx-1 opacity-75 shrink-0" aria-hidden="true" />
      {(['en', 'hi', 'gu'] as AppLocale[]).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            disabled={switching}
            onClick={() => handleSelect(code)}
            aria-pressed={active}
            title={LOCALE_LABELS[code].full}
            className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
              active
                ? 'bg-[#E10600] text-white shadow-sm'
                : variant === 'dark'
                ? 'text-[#E6E8EA] hover:bg-[#1F2124]/60'
                : 'text-[#3A4148] hover:bg-white'
            }`}
          >
            {LOCALE_LABELS[code].short}
          </button>
        );
      })}
    </div>
  );
}
