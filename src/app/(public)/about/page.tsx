import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { Ban, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { getSiteSettings } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('aboutPage');
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('aboutPage');
  const tCommon = await getTranslations('common');
  const settings = await getSiteSettings();
  const office = settings.office;

  const whatWeDo = [t('whatWeDo1'), t('whatWeDo2'), t('whatWeDo3'), t('whatWeDo4')];
  const whatWeDoNot = [t('whatWeDoNot1'), t('whatWeDoNot2'), t('whatWeDoNot3'), t('whatWeDoNot4')];

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('title')}</h1>
          <p className="text-lg text-[#E6E8EA]/85 max-w-3xl">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#F7F7F5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 sm:p-8 space-y-3 shadow-sm">
            <h2 className="text-2xl font-extrabold text-[#1F2124]">{t('missionTitle')}</h2>
            <p className="text-base text-[#3A4148] leading-relaxed">{t('missionBody')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-emerald-500/25 p-6 space-y-4">
              <h2 className="text-xl font-extrabold text-[#1F2124] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                <span>{t('whatWeDoTitle')}</span>
              </h2>
              <ul className="space-y-3">
                {whatWeDo.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#3A4148]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#1F2124] text-white p-6 space-y-4">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Ban className="w-5 h-5 text-[#E10600]" aria-hidden="true" />
                <span>{t('whatWeDoNotTitle')}</span>
              </h2>
              <ul className="space-y-3">
                {whatWeDoNot.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#E6E8EA]">
                    <Ban className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6E8EA] p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-extrabold text-[#1F2124]">{t('officeTitle')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#3A4148]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E10600] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-bold text-[#1F2124]">{pickLocalized(office.officeName, locale)}</div>
                  <div>{pickLocalized(office.address, locale)}</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
                  <a href={`tel:${office.phone.replace(/[^+\d]/g, '')}`} className="font-semibold text-[#1F2124] hover:text-[#E10600]">
                    {office.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
                  <a href={`mailto:${office.email}`} className="font-semibold text-[#1F2124] hover:text-[#E10600]">
                    {office.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#E10600]" aria-hidden="true" />
                  <span>{pickLocalized(office.timings, locale)}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/join" className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-6 py-3">
                {tCommon('joinGroup')}
              </Link>
              <Link href="/contact" className="rounded-xl border border-[#3A4148]/30 text-[#1F2124] font-bold text-sm px-6 py-3">
                {tCommon('contactUs')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
