import { getLocale } from 'next-intl/server';
import { getSiteSettings } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import { PublicHeader } from '@/components/PublicHeader';
import { PublicFooter } from '@/components/PublicFooter';
import { FloatingContactButtons } from '@/components/FloatingContactButtons';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await getLocale()) as AppLocale;
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'https://deal4wheels.in';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'Deal4Wheels',
        url: siteUrl,
        logo: `${siteUrl}/brand/logo-icon.png`,
        sameAs: Object.values(settings.office.socialLinks).filter(Boolean),
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: settings.office.phone,
          email: settings.office.email,
          contactType: 'customer service',
          availableLanguage: ['English', 'Hindi', 'Gujarati'],
        },
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${siteUrl}/#localbusiness`,
        name: pickLocalized(settings.office.officeName, locale, 'Deal4Wheels'),
        url: siteUrl,
        image: `${siteUrl}/brand/og-share.png`,
        telephone: settings.office.phone,
        email: settings.office.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: pickLocalized(settings.office.address, locale),
          addressLocality: settings.office.city,
          addressRegion: settings.office.state,
          addressCountry: 'IN',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader office={settings.office} banner={settings.banners} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PublicFooter office={settings.office} />
      <FloatingContactButtons office={settings.office} />
    </>
  );
}
