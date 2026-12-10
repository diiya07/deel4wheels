import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Search } from 'lucide-react';
import { getPublicGroups } from '@/lib/settings-service';
import {
  ALLOWED_VEHICLE_CATEGORIES,
  CITIES,
  FUEL_OPTIONS,
  TRANSMISSION_OPTIONS,
} from '@/lib/types';
import { CarGroupCard } from '@/components/CarGroupCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('groupsPage');
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: '/groups' },
  };
}

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const category = typeof sp.category === 'string' ? sp.category : 'ALL';
  const fuel = typeof sp.fuel === 'string' ? sp.fuel : 'ALL';
  const budgetMax = typeof sp.budgetMax === 'string' && sp.budgetMax ? Number(sp.budgetMax) : 0;
  const transmission = typeof sp.transmission === 'string' ? sp.transmission : 'ALL';
  const status = typeof sp.status === 'string' ? sp.status : 'ALL';
  const city = typeof sp.city === 'string' ? sp.city : 'ALL';
  const q = typeof sp.q === 'string' ? sp.q : '';

  const t = await getTranslations('groupsPage');
  const tCommon = await getTranslations('common');
  const tCats = await getTranslations('categories');
  const tStatuses = await getTranslations('groupStatuses');

  const data = await getPublicGroups({
    page,
    pageSize: 6,
    category,
    fuel,
    budgetMax: budgetMax || undefined,
    transmission,
    status,
    city,
    q,
  });

  function buildPageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (category !== 'ALL') params.set('category', category);
    if (fuel !== 'ALL') params.set('fuel', fuel);
    if (budgetMax) params.set('budgetMax', String(budgetMax));
    if (transmission !== 'ALL') params.set('transmission', transmission);
    if (status !== 'ALL') params.set('status', status);
    if (city !== 'ALL') params.set('city', city);
    if (q) params.set('q', q);
    params.set('page', String(targetPage));
    return `/groups?${params.toString()}`;
  }

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('title')}</h1>
          <p className="text-base sm:text-lg text-[#E6E8EA]/85 max-w-3xl">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[#F7F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Server-side Filter Bar */}
          <form
            method="GET"
            action="/groups"
            className="rounded-2xl bg-white border border-[#E6E8EA] p-5 shadow-sm space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label htmlFor="f-q" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {tCommon('search')}
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#3A4148]/60 absolute left-3 top-2.5" aria-hidden="true" />
                  <input
                    id="f-q"
                    name="q"
                    defaultValue={q}
                    placeholder={t('searchPlaceholder')}
                    className="w-full rounded-lg border border-[#3A4148]/25 pl-9 pr-3 py-2 text-sm text-[#1F2124]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="f-category" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterCategory')}
                </label>
                <select
                  id="f-category"
                  name="category"
                  defaultValue={category}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="ALL">{t('allCategories')}</option>
                  {ALLOWED_VEHICLE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{tCats(c)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-fuel" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterFuel')}
                </label>
                <select
                  id="f-fuel"
                  name="fuel"
                  defaultValue={fuel}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="ALL">{t('allFuels')}</option>
                  {FUEL_OPTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-budget" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterBudget')}
                </label>
                <select
                  id="f-budget"
                  name="budgetMax"
                  defaultValue={budgetMax ? String(budgetMax) : ''}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="">{t('allBudgets')}</option>
                  <option value="1000000">{t('budgetUpTo10')}</option>
                  <option value="1500000">{t('budgetUpTo15')}</option>
                  <option value="2000000">{t('budgetUpTo20')}</option>
                  <option value="3000000">{t('budgetUpTo30')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="f-trans" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterTransmission')}
                </label>
                <select
                  id="f-trans"
                  name="transmission"
                  defaultValue={transmission}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="ALL">{t('allTransmissions')}</option>
                  {TRANSMISSION_OPTIONS.map((tr) => (
                    <option key={tr} value={tr}>{tr}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-status" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterStatus')}
                </label>
                <select
                  id="f-status"
                  name="status"
                  defaultValue={status}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="ALL">{t('allStatuses')}</option>
                  <option value="ACTIVE">{tStatuses('ACTIVE')}</option>
                  <option value="COMING_SOON">{tStatuses('COMING_SOON')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="f-city" className="block text-xs font-semibold text-[#3A4148] mb-1">
                  {t('filterCity')}
                </label>
                <select
                  id="f-city"
                  name="city"
                  defaultValue={city}
                  className="w-full rounded-lg border border-[#3A4148]/25 px-3 py-2 text-sm text-[#1F2124]"
                >
                  <option value="ALL">{t('allCities')}</option>
                  {CITIES.filter((c) => c !== 'Other City').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#1F2124] hover:bg-[#3A4148] text-white font-bold text-sm py-2 px-4 cursor-pointer"
                >
                  {tCommon('filter')}
                </button>
                <Link
                  href="/groups"
                  className="rounded-lg border border-[#3A4148]/25 hover:bg-[#F7F7F5] text-[#3A4148] font-semibold text-sm py-2 px-3"
                >
                  {tCommon('resetFilters')}
                </Link>
              </div>
            </div>
          </form>

          {data.items.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E6E8EA] p-10 text-center space-y-4">
              <h2 className="text-xl font-bold text-[#1F2124]">{t('emptyTitle')}</h2>
              <p className="text-sm text-[#3A4148] max-w-lg mx-auto">{t('emptyDesc')}</p>
              <Link
                href="/join"
                className="inline-flex items-center justify-center rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-3"
              >
                {t('customGroupCta')}
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.items.map((group) => (
                  <CarGroupCard key={group.id} group={group} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between gap-4 pt-4 border-t border-[#E6E8EA]"
                >
                  <p className="text-sm text-[#3A4148]">
                    {tCommon('pageOf', { page: data.page, total: data.totalPages })}
                  </p>
                  <div className="flex items-center gap-2">
                    {data.page > 1 && (
                      <Link
                        href={buildPageHref(data.page - 1)}
                        className="rounded-lg border border-[#3A4148]/25 bg-white px-4 py-2 text-sm font-semibold text-[#1F2124] hover:bg-[#E6E8EA]/40"
                      >
                        {tCommon('previous')}
                      </Link>
                    )}
                    {data.page < data.totalPages && (
                      <Link
                        href={buildPageHref(data.page + 1)}
                        className="rounded-lg bg-[#1F2124] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A4148]"
                      >
                        {tCommon('next')}
                      </Link>
                    )}
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
