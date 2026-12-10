'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Lock, AlertCircle } from 'lucide-react';
import { groupInterestSchema } from '@/lib/validators';
import { BUDGET_RANGES, CITIES, PURCHASE_TIMELINES, type AppLocale } from '@/lib/types';
import { z } from 'zod';

type InterestFormValues = z.input<typeof groupInterestSchema>;

export function GroupInterestForm({
  carGroupId,
  fuelTypes,
  transmissions,
  defaultCity,
}: {
  carGroupId: string;
  fuelTypes: string[];
  transmissions: string[];
  defaultCity: string;
}) {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InterestFormValues>({
    resolver: zodResolver(groupInterestSchema),
    defaultValues: {
      carGroupId,
      fullName: '',
      mobile: '',
      email: '',
      city: defaultCity || 'Ahmedabad',
      preferredVariant: '',
      budgetRange: '',
      purchaseTimeline: '',
      fuelPreference: fuelTypes[0] || '',
      transmissionPreference: transmissions[0] || '',
      hasExchange: false,
      exchangeDetails: '',
      financeRequired: false,
      notes: '',
      sourceLocale: locale,
      website: '',
    },
  });

  const hasExchange = watch('hasExchange');

  async function onSubmit(data: InterestFormValues) {
    setServerError(null);
    try {
      const res = await fetch('/api/group-interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, carGroupId, sourceLocale: locale }),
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
      <div className="rounded-xl bg-emerald-50 border border-emerald-500/30 p-6 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
        <h3 className="text-lg font-bold text-[#1F2124]">{t('joinSuccessTitle')}</h3>
        <p className="text-sm text-[#3A4148]">{t('joinSuccessMessage')}</p>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-lg border border-[#3A4148]/25 bg-white px-3 py-2 text-sm text-[#1F2124] focus:border-[#E10600] focus:outline-none';
  const labelClass = 'block text-xs font-semibold text-[#1F2124] mb-1';
  const errorClass = 'mt-1 text-xs font-medium text-[#E10600]';

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>
      <input type="hidden" {...register('carGroupId')} />

      {serverError && (
        <div role="alert" className="rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 p-3 flex items-center gap-2 text-xs text-[#E10600] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div>
        <label htmlFor="gi-fullName" className={labelClass}>{t('fullName')} *</label>
        <input id="gi-fullName" type="text" placeholder={t('fullNamePlaceholder')} className={inputClass} {...register('fullName')} />
        {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="gi-mobile" className={labelClass}>{t('mobile')} *</label>
          <input id="gi-mobile" type="tel" inputMode="numeric" placeholder={t('mobilePlaceholder')} className={inputClass} {...register('mobile')} />
          {errors.mobile && <p className={errorClass}>{errors.mobile.message}</p>}
        </div>
        <div>
          <label htmlFor="gi-email" className={labelClass}>{t('email')} *</label>
          <input id="gi-email" type="email" placeholder={t('emailPlaceholder')} className={inputClass} {...register('email')} />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="gi-city" className={labelClass}>{t('city')} *</label>
          <select id="gi-city" className={inputClass} {...register('city')}>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="gi-timeline" className={labelClass}>{t('purchaseTimeline')} *</label>
          <select id="gi-timeline" className={inputClass} {...register('purchaseTimeline')}>
            <option value="">{t('selectTimeline')}</option>
            {PURCHASE_TIMELINES.map((tl) => (
              <option key={tl} value={tl}>{tl}</option>
            ))}
          </select>
          {errors.purchaseTimeline && <p className={errorClass}>{errors.purchaseTimeline.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="gi-variant" className={labelClass}>{t('preferredVariant')}</label>
          <input id="gi-variant" type="text" placeholder={t('preferredVariantPlaceholder')} className={inputClass} {...register('preferredVariant')} />
        </div>
        <div>
          <label htmlFor="gi-budget" className={labelClass}>{t('budgetRange')}</label>
          <select id="gi-budget" className={inputClass} {...register('budgetRange')}>
            <option value="">{t('selectBudget')}</option>
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="gi-fuel" className={labelClass}>{t('fuelPreference')}</label>
          <select id="gi-fuel" className={inputClass} {...register('fuelPreference')}>
            <option value="">{t('selectFuel')}</option>
            {fuelTypes.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="gi-trans" className={labelClass}>{t('transmissionPreference')}</label>
          <select id="gi-trans" className={inputClass} {...register('transmissionPreference')}>
            <option value="">{t('selectTransmission')}</option>
            {transmissions.map((tr) => (
              <option key={tr} value={tr}>{tr}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2 text-xs text-[#1F2124] cursor-pointer">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#E10600]" {...register('hasExchange')} />
        <span>{t('hasExchange')}</span>
      </label>

      {hasExchange && (
        <input
          type="text"
          placeholder={t('exchangeDetailsPlaceholder')}
          className={inputClass}
          {...register('exchangeDetails')}
        />
      )}

      <label className="flex items-start gap-2 text-xs text-[#1F2124] cursor-pointer">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#E10600]" {...register('financeRequired')} />
        <span>{t('financeRequired')}</span>
      </label>

      <div>
        <label htmlFor="gi-notes" className={labelClass}>{t('notes')}</label>
        <textarea id="gi-notes" rows={2} placeholder={t('notesPlaceholder')} className={inputClass} {...register('notes')} />
      </div>

      <div className="rounded-lg bg-[#F7F7F5] border border-[#E6E8EA] p-3 space-y-2">
        <label className="flex items-start gap-2 text-xs text-[#1F2124] cursor-pointer">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#E10600] shrink-0" {...register('consentAccepted')} />
          <span>{t('consentLabel')} *</span>
        </label>
        {errors.consentAccepted && <p className={errorClass}>{errors.consentAccepted.message}</p>}
        <p className="flex items-center gap-1.5 text-[11px] text-[#3A4148]">
          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{t('privacyNote')}</span>
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-60 text-white font-bold text-sm py-3 px-6 transition-colors cursor-pointer"
      >
        {isSubmitting ? tCommon('loading') : t('submitJoin')}
      </button>
    </form>
  );
}
