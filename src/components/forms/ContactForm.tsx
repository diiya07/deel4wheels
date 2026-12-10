'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { contactMessageSchema } from '@/lib/validators';
import type { AppLocale } from '@/lib/types';
import { z } from 'zod';

type ContactValues = z.input<typeof contactMessageSchema>;

export function ContactForm() {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      fullName: '',
      mobile: '',
      email: '',
      city: '',
      subject: '',
      message: '',
      sourceLocale: locale,
      website: '',
    },
  });

  async function onSubmit(data: ContactValues) {
    setServerError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, sourceLocale: locale }),
      });

      if (res.status === 429) {
        setServerError(t('rateLimitError'));
        return;
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setServerError(json.error || t('serverError'));
        return;
      }
      setSubmitted(true);
      reset();
    } catch {
      setServerError(t('serverError'));
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-500/30 p-8 text-center space-y-3">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" aria-hidden="true" />
        <h3 className="text-xl font-bold text-[#1F2124]">{t('contactSuccessTitle')}</h3>
        <p className="text-sm text-[#3A4148]">{t('contactSuccessMessage')}</p>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-lg border border-[#3A4148]/25 bg-white px-3.5 py-2.5 text-sm text-[#1F2124] focus:border-[#E10600] focus:outline-none';
  const labelClass = 'block text-sm font-semibold text-[#1F2124] mb-1.5';
  const errorClass = 'mt-1 text-xs font-medium text-[#E10600]';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      {serverError && (
        <div role="alert" className="rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 p-3 flex items-center gap-2 text-sm text-[#E10600]">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-fullName" className={labelClass}>{t('fullName')} *</label>
          <input id="c-fullName" type="text" placeholder={t('fullNamePlaceholder')} className={inputClass} {...register('fullName')} />
          {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
        </div>
        <div>
          <label htmlFor="c-mobile" className={labelClass}>{t('mobile')} *</label>
          <input id="c-mobile" type="tel" inputMode="numeric" placeholder={t('mobilePlaceholder')} className={inputClass} {...register('mobile')} />
          {errors.mobile && <p className={errorClass}>{errors.mobile.message}</p>}
        </div>
        <div>
          <label htmlFor="c-email" className={labelClass}>{t('email')} *</label>
          <input id="c-email" type="email" placeholder={t('emailPlaceholder')} className={inputClass} {...register('email')} />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="c-city" className={labelClass}>{t('city')}</label>
          <input id="c-city" type="text" placeholder={t('cityPlaceholder')} className={inputClass} {...register('city')} />
        </div>
      </div>

      <div>
        <label htmlFor="c-subject" className={labelClass}>{t('subject')} *</label>
        <input id="c-subject" type="text" placeholder={t('subjectPlaceholder')} className={inputClass} {...register('subject')} />
        {errors.subject && <p className={errorClass}>{errors.subject.message}</p>}
      </div>

      <div>
        <label htmlFor="c-message" className={labelClass}>{t('message')} *</label>
        <textarea id="c-message" rows={4} placeholder={t('messagePlaceholder')} className={inputClass} {...register('message')} />
        {errors.message && <p className={errorClass}>{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-60 text-white font-bold text-sm px-7 py-3 transition-colors cursor-pointer"
      >
        {isSubmitting ? tCommon('loading') : t('submitContact')}
      </button>
    </form>
  );
}
