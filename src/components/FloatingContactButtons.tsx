'use client';

import { useTranslations } from 'next-intl';
import { MessageCircle, Phone } from 'lucide-react';
import type { OfficeSettings } from '@/lib/types';

export function FloatingContactButtons({ office }: { office: OfficeSettings }) {
  const t = useTranslations('floating');
  const waDigits = office.whatsapp.replace(/\D/g, '');
  const telDigits = office.phone.replace(/[^+\d]/g, '');

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col gap-2.5">
      <a
        href={`https://wa.me/${waDigits}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('whatsappLabel')}
        title={t('whatsappLabel')}
        className="group flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-3 shadow-lg transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-xs font-bold">{t('whatsappLabel')}</span>
      </a>
      <a
        href={`tel:${telDigits}`}
        aria-label={t('callLabel')}
        title={t('callLabel')}
        className="group flex items-center gap-2 rounded-full bg-[#1F2124] hover:bg-[#3A4148] border border-[#E6E8EA]/20 text-white px-4 py-3 shadow-lg transition-transform hover:-translate-y-0.5"
      >
        <Phone className="w-5 h-5 text-[#FF7A00] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-xs font-bold">{t('callLabel')}</span>
      </a>
    </div>
  );
}
