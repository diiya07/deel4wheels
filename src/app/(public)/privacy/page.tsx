import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { getSiteSettings } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legalPage');
  return {
    title: t('privacyTitle'),
    alternates: { canonical: '/privacy' },
  };
}

export default async function PrivacyPage() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('legalPage');
  const settings = await getSiteSettings();
  const content = pickLocalized(settings.policies.privacyPolicy, locale);

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{t('privacyTitle')}</h1>
          <p className="text-sm text-[#E6E8EA]/75">
            {t('lastUpdated', { date: settings.policies.lastUpdated })}
          </p>
        </div>
      </section>

      <section className="py-12 bg-[#F7F7F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 sm:p-10 shadow-sm whitespace-pre-line text-sm sm:text-base text-[#3A4148] leading-relaxed">
            {content}
          </div>
        </div>
      </section>
    </div>
  );
}
