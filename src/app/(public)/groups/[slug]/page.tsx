import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowLeft, Lock, ShieldAlert, Users } from 'lucide-react';
import { getGroupBySlug } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import { GroupInterestForm } from '@/components/forms/GroupInterestForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as AppLocale;
  const group = await getGroupBySlug(slug);
  if (!group) return { title: 'Group Not Found' };

  return {
    title: pickLocalized(group.title, locale, `${group.brand} ${group.modelName}`),
    description: pickLocalized(group.shortSummary, locale, ''),
    alternates: { canonical: `/groups/${slug}` },
  };
}

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = (await getLocale()) as AppLocale;
  const group = await getGroupBySlug(slug);
  if (!group) {
    notFound();
  }

  const t = await getTranslations('groupDetail');
  const tCommon = await getTranslations('common');
  const tCats = await getTranslations('categories');
  const tStatuses = await getTranslations('groupStatuses');

  const title = pickLocalized(group.title, locale, `${group.brand} ${group.modelName}`);
  const description = pickLocalized(group.description, locale, '');
  const whoShouldJoin = pickLocalized(group.whoShouldJoin, locale, '');
  const benefits = pickLocalized(group.benefits, locale, '');

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/groups"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E6E8EA] hover:text-[#FF7A00]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('backToGroups')}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#3A4148] text-white text-xs font-bold px-3 py-1">
              {tCats(group.category)}
            </span>
            <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1">
              {tStatuses(group.status)}
            </span>
            {group.isSample && (
              <span className="rounded-full bg-[#FF7A00] text-[#1F2124] text-xs font-extrabold px-3 py-1">
                {tCommon('sampleBadge')}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{title}</h1>
          <p className="text-sm sm:text-base text-[#E6E8EA]/80">
            {group.brand} • {group.modelName} • {group.priceRangeLabel}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left details column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-[#E6E8EA] bg-[#1F2124] aspect-[16/9]">
              <img
                src={group.imageUrl || '/images/groups/compact-suv.svg'}
                alt={`${group.brand} ${group.modelName}`}
                className="w-full h-full object-cover"
              />
            </div>

            {group.showInterestCount && group.interestCount !== null && (
              <div className="rounded-xl bg-white border border-[#E6E8EA] px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-[#1F2124]">
                <Users className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
                <span>{tCommon('interestedCountLabel', { count: group.interestCount })}</span>
              </div>
            )}

            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-5">
              <div className="space-y-2">
                <h2 className="text-xl font-extrabold text-[#1F2124]">{t('overviewTitle')}</h2>
                <p className="text-sm sm:text-base text-[#3A4148] leading-relaxed">{description}</p>
              </div>

              <div className="space-y-2 pt-4 border-t border-[#E6E8EA]">
                <h3 className="text-lg font-bold text-[#1F2124]">{t('whoShouldJoinTitle')}</h3>
                <p className="text-sm text-[#3A4148] leading-relaxed">{whoShouldJoin}</p>
              </div>

              <div className="space-y-2 pt-4 border-t border-[#E6E8EA]">
                <h3 className="text-lg font-bold text-[#1F2124]">{t('benefitsTitle')}</h3>
                <p className="text-sm text-[#3A4148] leading-relaxed">{benefits}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#1F2124]">{t('specsTitle')}</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('brandLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.brand}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('modelLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.modelName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('categoryLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{tCats(group.category)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('priceLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.priceRangeLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('fuelLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.fuelTypes.join(', ')}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('transmissionLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.transmissions.join(', ')}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#3A4148]">{t('cityLabel')}</dt>
                  <dd className="font-bold text-[#1F2124] mt-0.5">{group.city}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right join form column */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 shadow-sm space-y-5 lg:sticky lg:top-24">
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-[#1F2124]">{t('formTitle')}</h2>
                <p className="text-xs sm:text-sm text-[#3A4148]">{t('formSubtitle')}</p>
              </div>

              <div className="rounded-xl bg-[#1F2124] text-white p-3.5 flex items-start gap-2.5 text-xs">
                <Lock className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('privacyNotice')}</span>
              </div>

              <GroupInterestForm
                carGroupId={group.id}
                fuelTypes={group.fuelTypes}
                transmissions={group.transmissions}
                defaultCity={group.city}
              />

              <div className="flex items-start gap-2 text-[11px] text-[#3A4148] pt-2 border-t border-[#E6E8EA]">
                <ShieldAlert className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('disclaimerNotice')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
