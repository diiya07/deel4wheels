import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Ban, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('howItWorksPage');
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: '/how-it-works' },
  };
}

export default async function HowItWorksPage() {
  const t = await getTranslations('howItWorksPage');
  const tHome = await getTranslations('home');
  const tCommon = await getTranslations('common');

  const steps = [
    { title: tHome('step1Title'), desc: tHome('step1Desc') },
    { title: tHome('step2Title'), desc: tHome('step2Desc') },
    { title: tHome('step3Title'), desc: tHome('step3Desc') },
    { title: tHome('step4Title'), desc: tHome('step4Desc') },
    { title: tHome('step5Title'), desc: tHome('step5Desc') },
  ];

  const notProvided = [
    t('notProvided1'),
    t('notProvided2'),
    t('notProvided3'),
    t('notProvided4'),
    t('notProvided5'),
    t('notProvided6'),
  ];

  const timeline = [
    { title: t('timeline1Title'), desc: t('timeline1Desc') },
    { title: t('timeline2Title'), desc: t('timeline2Desc') },
    { title: t('timeline3Title'), desc: t('timeline3Desc') },
    { title: t('timeline4Title'), desc: t('timeline4Desc') },
  ];

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('title')}</h1>
          <p className="text-lg text-[#E6E8EA]/85 max-w-3xl">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-14 bg-[#F7F7F5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Facilitator statement */}
          <div className="rounded-2xl bg-white border-l-4 border-[#E10600] p-6 sm:p-8 shadow-sm space-y-3">
            <div className="flex items-center gap-2.5 text-[#E10600] font-bold text-sm uppercase tracking-wider">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <span>{t('statementTitle')}</span>
            </div>
            <p className="text-base text-[#1F2124] leading-relaxed">{t('statementBody')}</p>
          </div>

          {/* 5 Steps */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {steps.map((s) => (
              <div key={s.title} className="rounded-xl bg-white border border-[#E6E8EA] p-5 space-y-2">
                <CheckCircle2 className="w-5 h-5 text-[#FF7A00]" aria-hidden="true" />
                <h2 className="font-bold text-sm text-[#1F2124]">{s.title}</h2>
                <p className="text-xs text-[#3A4148] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Services NOT provided */}
          <div className="rounded-2xl bg-[#1F2124] text-white p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold flex items-center gap-2.5">
                <Ban className="w-6 h-6 text-[#E10600]" aria-hidden="true" />
                <span>{t('notProvidedTitle')}</span>
              </h2>
              <p className="text-sm text-[#E6E8EA]/80">{t('notProvidedSubtitle')}</p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {notProvided.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl bg-[#2B2F34] px-4 py-3 text-sm text-[#E6E8EA]"
                >
                  <Ban className="w-4 h-4 text-[#FF7A00] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Timeline */}
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2124]">{t('timelineTitle')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {timeline.map((item, idx) => (
                <div key={item.title} className="rounded-xl bg-white border border-[#E6E8EA] p-5 flex gap-4">
                  <div className="w-9 h-9 rounded-full bg-[#E10600] text-white font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-base text-[#1F2124]">{item.title}</h3>
                    <p className="text-sm text-[#3A4148]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="rounded-2xl bg-[#3A4148] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="text-2xl font-extrabold">{t('ctaTitle')}</h2>
              <p className="text-sm text-[#E6E8EA]">{t('ctaDesc')}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E10600] hover:bg-[#c20500] text-white font-bold text-sm px-6 py-3"
              >
                {tCommon('joinGroup')}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/groups"
                className="inline-flex items-center gap-2 rounded-xl bg-white text-[#1F2124] font-bold text-sm px-6 py-3"
              >
                {tCommon('viewAllGroups')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
