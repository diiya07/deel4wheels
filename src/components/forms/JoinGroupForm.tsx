'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Info, Lock, AlertCircle } from 'lucide-react';
import { joinEnquirySchema } from '@/lib/validators';
import {
  BUDGET_RANGES,
  CITIES,
  FUEL_OPTIONS,
  PURCHASE_TIMELINES,
  TRANSMISSION_OPTIONS,
  type AppLocale,
} from '@/lib/types';
import { z } from 'zod';

type JoinFormValues = z.input<typeof joinEnquirySchema>;

export function JoinGroupForm({
  preselectedBrand = '',
  preselectedModel = '',
  preselectedGroupId = '',
}: {
  preselectedBrand?: string;
  preselectedModel?: string;
  preselectedGroupId?: string;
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
  } = useForm<JoinFormValues>({
    resolver: zodResolver(joinEnquirySchema),
    defaultValues: {
      fullName: '',
      mobile: '',
      email: '',
      city: 'Ahmedabad',
      preferredBrand: preselectedBrand,
      preferredModelOrCategory: preselectedModel,
      budgetRange: '',
      purchaseTimeline: '',
      fuelPreference: '',
      transmissionPreference: '',
      hasExchange: false,
      exchangeDetails: '',
      financeRequired: false,
      isCorporateOrGroupPurchase: false,
      preferredContactMethod: 'Phone / WhatsApp',
      bestTimeToContact: '10:00 AM – 6:00 PM',
      notes: '',
      carGroupId: preselectedGroupId,
      sourceLocale: locale,
      website: '',
    },
  });

  const hasExchange = watch('hasExchange');

  async function onSubmit(data: JoinFormValues) {
    setServerError(null);
    try {
      const res = await fetch('/api/enquiries', {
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
      <div className="rounded-2xl bg-white border border-emerald-500/30 p-8 text-center space-y-4 shadow-sm">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-600">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>
        <h3 className="text-2xl font-extrabold text-[#1F2124]">{t('joinSuccessTitle')}</h3>
        <p className="text-base text-[#3A4148]">{t('joinSuccessMessage')}</p>
        <p className="text-xs text-[#3A4148]/80 max-w-md mx-auto">{t('privacyNote')}</p>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-lg border border-[#3A4148]/25 bg-white px-3.5 py-2.5 text-sm text-[#1F2124] placeholder:text-[#3A4148]/50 focus:border-[#E10600] focus:outline-none';
  const labelClass = 'block text-sm font-semibold text-[#1F2124] mb-1.5';
  const errorClass = 'mt-1 text-xs font-medium text-[#E10600]';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl bg-white border border-[#E6E8EA] p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="rounded-xl bg-[#F7F7F5] border border-[#E6E8EA] p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-[#3A4148] leading-relaxed">{t('expressionNote')}</p>
      </div>

      {/* Honeypot field hidden from users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="join-website">Website</label>
        <input id="join-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      {serverError && (
        <div role="alert" className="rounded-lg bg-[#E10600]/10 border border-[#E10600]/30 p-3.5 flex items-center gap-2.5 text-sm text-[#E10600] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="fullName" className={labelClass}>
            {t('fullName')} <span className="text-[#E10600]">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            placeholder={t('fullNamePlaceholder')}
            className={inputClass}
            {...register('fullName')}
          />
          {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="mobile" className={labelClass}>
            {t('mobile')} <span className="text-[#E10600]">*</span>
          </label>
          <input
            id="mobile"
            type="tel"
            inputMode="numeric"
            placeholder={t('mobilePlaceholder')}
            className={inputClass}
            {...register('mobile')}
          />
          {errors.mobile && <p className={errorClass}>{errors.mobile.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            {t('email')} <span className="text-[#E10600]">*</span>
          </label>
          <input
            id="email"
            type="email"
            placeholder={t('emailPlaceholder')}
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="city" className={labelClass}>
            {t('city')} <span className="text-[#E10600]">*</span>
          </label>
          <select id="city" className={inputClass} {...register('city')}>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.city && <p className={errorClass}>{errors.city.message}</p>}
        </div>

        <div>
          <label htmlFor="preferredBrand" className={labelClass}>
            {t('preferredBrand')} <span className="text-[#E10600]">*</span>
          </label>
          <input
            id="preferredBrand"
            type="text"
            placeholder={t('preferredBrandPlaceholder')}
            className={inputClass}
            {...register('preferredBrand')}
          />
          {errors.preferredBrand && <p className={errorClass}>{errors.preferredBrand.message}</p>}
        </div>

        <div>
          <label htmlFor="preferredModelOrCategory" className={labelClass}>
            {t('preferredModelOrCategory')} <span className="text-[#E10600]">*</span>
          </label>
          <input
            id="preferredModelOrCategory"
            type="text"
            placeholder={t('preferredModelOrCategoryPlaceholder')}
            className={inputClass}
            {...register('preferredModelOrCategory')}
          />
          {errors.preferredModelOrCategory && (
            <p className={errorClass}>{errors.preferredModelOrCategory.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="budgetRange" className={labelClass}>
            {t('budgetRange')} <span className="text-[#E10600]">*</span>
          </label>
          <select id="budgetRange" className={inputClass} {...register('budgetRange')}>
            <option value="">{t('selectBudget')}</option>
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          {errors.budgetRange && <p className={errorClass}>{errors.budgetRange.message}</p>}
        </div>

        <div>
          <label htmlFor="purchaseTimeline" className={labelClass}>
            {t('purchaseTimeline')} <span className="text-[#E10600]">*</span>
          </label>
          <select id="purchaseTimeline" className={inputClass} {...register('purchaseTimeline')}>
            <option value="">{t('selectTimeline')}</option>
            {PURCHASE_TIMELINES.map((tl) => (
              <option key={tl} value={tl}>{tl}</option>
            ))}
          </select>
          {errors.purchaseTimeline && <p className={errorClass}>{errors.purchaseTimeline.message}</p>}
        </div>

        <div>
          <label htmlFor="fuelPreference" className={labelClass}>
            {t('fuelPreference')} <span className="text-xs font-normal text-[#3A4148]">({tCommon('optionalField')})</span>
          </label>
          <select id="fuelPreference" className={inputClass} {...register('fuelPreference')}>
            <option value="">{t('selectFuel')}</option>
            {FUEL_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="transmissionPreference" className={labelClass}>
            {t('transmissionPreference')} <span className="text-xs font-normal text-[#3A4148]">({tCommon('optionalField')})</span>
          </label>
          <select id="transmissionPreference" className={inputClass} {...register('transmissionPreference')}>
            <option value="">{t('selectTransmission')}</option>
            {TRANSMISSION_OPTIONS.map((tr) => (
              <option key={tr} value={tr}>{tr}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="preferredContactMethod" className={labelClass}>
            {t('preferredContactMethod')} <span className="text-xs font-normal text-[#3A4148]">({tCommon('optionalField')})</span>
          </label>
          <select id="preferredContactMethod" className={inputClass} {...register('preferredContactMethod')}>
            <option value="Phone / WhatsApp">Phone / WhatsApp</option>
            <option value="WhatsApp Only">WhatsApp Only</option>
            <option value="Phone Call">Phone Call</option>
            <option value="Email">Email</option>
          </select>
        </div>

        <div>
          <label htmlFor="bestTimeToContact" className={labelClass}>
            {t('bestTimeToContact')} <span className="text-xs font-normal text-[#3A4148]">({tCommon('optionalField')})</span>
          </label>
          <input
            id="bestTimeToContact"
            type="text"
            className={inputClass}
            {...register('bestTimeToContact')}
          />
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-[#E6E8EA]">
        <label className="flex items-start gap-2.5 text-sm text-[#1F2124] cursor-pointer">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#E10600]" {...register('hasExchange')} />
          <span>{t('hasExchange')}</span>
        </label>

        {hasExchange && (
          <div>
            <label htmlFor="exchangeDetails" className={labelClass}>{t('exchangeDetails')}</label>
            <input
              id="exchangeDetails"
              type="text"
              placeholder={t('exchangeDetailsPlaceholder')}
              className={inputClass}
              {...register('exchangeDetails')}
            />
          </div>
        )}

        <label className="flex items-start gap-2.5 text-sm text-[#1F2124] cursor-pointer">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#E10600]" {...register('financeRequired')} />
          <span>{t('financeRequired')}</span>
        </label>

        <label className="flex items-start gap-2.5 text-sm text-[#1F2124] cursor-pointer">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[#E10600]" {...register('isCorporateOrGroupPurchase')} />
          <span>{t('isCorporateOrGroupPurchase')}</span>
        </label>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          {t('notes')} <span className="text-xs font-normal text-[#3A4148]">({tCommon('optionalField')})</span>
        </label>
        <textarea
          id="notes"
          rows={3}
          placeholder={t('notesPlaceholder')}
          className={inputClass}
          {...register('notes')}
        />
      </div>

      <div className="rounded-xl bg-[#F7F7F5] border border-[#E6E8EA] p-4 space-y-3">
        <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1F2124] cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-[#E10600] shrink-0"
            {...register('consentAccepted')}
          />
          <span>
            {t('consentLabel')} <span className="text-[#E10600]">*</span>
          </span>
        </label>
        {errors.consentAccepted && <p className={errorClass}>{errors.consentAccepted.message}</p>}

        <div className="flex items-center gap-2 text-xs text-[#3A4148]">
          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{t('privacyNote')}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-[#E10600] hover:bg-[#c20500] disabled:opacity-60 text-white font-bold text-sm sm:text-base px-8 py-3.5 shadow-sm transition-colors cursor-pointer"
      >
        {isSubmitting ? tCommon('loading') : t('submitJoin')}
      </button>
    </form>
  );
}
