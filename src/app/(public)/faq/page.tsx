import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { getPublishedFaqs } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import { FaqAccordion } from '@/components/FaqAccordion';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('faqPage');
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: '/faq' },
  };
}

export default async function FaqPage() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('faqPage');
  const tCommon = await getTranslations('common');
  const faqs = await getPublishedFaqs(false);

  const items = faqs.map((f) => ({
    id: f.id,
    question: pickLocalized(f.question, locale),
    answer: pickLocalized(f.answer, locale),
  }));

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="bg-[#1F2124] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('title')}</h1>
          <p className="text-base sm:text-lg text-[#E6E8EA]/85">{t('subtitle')}</p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#F7F7F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <FaqAccordion items={items} />

          <div className="rounded-2xl bg-[#1F2124] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-xl font-extrabold">{t('stillQuestions')}</h2>
              <p className="text-sm text-[#E6E8EA]/80">{t('stillQuestionsDesc')}</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link href="/contact" className="rounded-xl bg-[#E10600] text-white font-bold text-sm px-5 py-3">
                {tCommon('contactUs')}
              </Link>
              <Link href="/join" className="rounded-xl bg-white text-[#1F2124] font-bold text-sm px-5 py-3">
                {tCommon('joinGroup')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
