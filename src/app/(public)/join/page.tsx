import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { JoinGroupForm } from '@/components/forms/JoinGroupForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('forms');
  return {
    title: t('joinPageTitle'),
    description: t('joinPageSubtitle'),
    alternates: { canonical: '/join' },
  };
}

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const brand = typeof sp.brand === 'string' ? sp.brand : '';
  const model = typeof sp.model === 'string' ? sp.model : '';
  const groupId = typeof sp.groupId === 'string' ? sp.groupId : '';
  const t = await getTranslations('forms');

  return (
    <div>
      <section className="bg-[#1F2124] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold">{t('joinPageTitle')}</h1>
          <p className="text-base sm:text-lg text-[#E6E8EA]/85">{t('joinPageSubtitle')}</p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[#F7F7F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <JoinGroupForm
            preselectedBrand={brand}
            preselectedModel={model}
            preselectedGroupId={groupId}
          />
        </div>
      </section>
    </div>
  );
}
