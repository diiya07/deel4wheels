import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, Fuel, MapPin, ShieldCheck, Users } from 'lucide-react';
import { pickLocalized, type AppLocale } from '@/lib/types';

export interface CarGroupCardData {
  id: string;
  slug: string;
  brand: string;
  modelName: string;
  category: string;
  fuelTypes: string[];
  transmissions: string[];
  priceRangeLabel: string;
  city: string;
  status: string;
  isSample: boolean;
  showInterestCount: boolean;
  interestCount: number | null;
  imageUrl: string | null;
  title: unknown;
  shortSummary: unknown;
}

export async function CarGroupCard({ group }: { group: CarGroupCardData }) {
  const locale = (await getLocale()) as AppLocale;
  const tCommon = await getTranslations('common');
  const tCats = await getTranslations('categories');
  const tStatuses = await getTranslations('groupStatuses');

  const title = pickLocalized(group.title, locale, `${group.brand} ${group.modelName}`);
  const summary = pickLocalized(group.shortSummary, locale, '');

  const statusColor =
    group.status === 'ACTIVE'
      ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
      : group.status === 'COMING_SOON'
      ? 'bg-[#FF7A00]/15 text-[#b55500] border-[#FF7A00]/30'
      : 'bg-[#3A4148]/15 text-[#3A4148] border-[#3A4148]/30';

  return (
    <article className="group flex flex-col rounded-2xl bg-white border border-[#E6E8EA] overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="relative aspect-[16/9] bg-[#1F2124] overflow-hidden">
        <img
          src={group.imageUrl || '/images/groups/compact-suv.svg'}
          alt={`${group.brand} ${group.modelName}`}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-full bg-[#1F2124]/85 backdrop-blur-sm text-white text-[11px] font-bold px-2.5 py-1 border border-white/15">
            {tCats(group.category)}
          </span>
          {group.isSample && (
            <span className="inline-flex items-center rounded-full bg-[#FF7A00] text-[#1F2124] text-[11px] font-extrabold px-2.5 py-1">
              {tCommon('sampleBadge')}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusColor}`}
            >
              {tStatuses(group.status)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3A4148]">
              <MapPin className="w-3.5 h-3.5 text-[#E10600]" aria-hidden="true" />
              {group.city}
            </span>
          </div>

          <h3 className="text-lg font-bold text-[#1F2124] leading-snug">
            {title}
          </h3>

          <p className="text-xs font-semibold uppercase tracking-wide text-[#3A4148]">
            {group.brand} • {group.modelName}
          </p>

          {summary && (
            <p className="text-sm text-[#3A4148] line-clamp-2 leading-relaxed">
              {summary}
            </p>
          )}
        </div>

        <div className="space-y-3 pt-3 border-t border-[#E6E8EA]">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-bold text-[#1F2124]">{group.priceRangeLabel}</span>
            <span className="inline-flex items-center gap-1 text-xs text-[#3A4148]">
              <Fuel className="w-3.5 h-3.5 text-[#FF7A00]" aria-hidden="true" />
              {group.fuelTypes.join(' / ')}
            </span>
          </div>

          {group.showInterestCount && group.interestCount !== null && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3A4148] bg-[#F7F7F5] rounded-lg px-2.5 py-1.5">
              <Users className="w-3.5 h-3.5 text-[#E10600]" aria-hidden="true" />
              <span>{tCommon('interestedCountLabel', { count: group.interestCount })}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-[#3A4148]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{tCommon('zeroFee')} • {tCommon('noObligation')}</span>
          </div>

          <Link
            href={`/groups/${group.slug}`}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E10600] hover:bg-[#c20500] text-white text-sm font-bold py-2.5 px-4 transition-colors"
          >
            {tCommon('joinThisGroup')}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
