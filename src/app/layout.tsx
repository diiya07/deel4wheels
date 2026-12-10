import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari, Noto_Sans_Gujarati } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { getSiteSettings } from '@/lib/settings-service';
import { pickLocalized, type AppLocale } from '@/lib/types';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-gujarati',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as AppLocale;
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'https://deal4wheels.in';
  const title = pickLocalized(settings.seo.siteTitle, locale, 'Deal4Wheels');
  const description = pickLocalized(settings.seo.siteDescription, locale, 'Deal4Wheels');
  const keywords = pickLocalized(settings.seo.keywords, locale, '');

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: '%s | Deal4Wheels',
    },
    description,
    keywords,
    alternates: {
      canonical: '/',
    },
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180' }],
    },
    openGraph: {
      type: 'website',
      url: siteUrl,
      siteName: 'Deal4Wheels',
      title,
      description,
      images: [
        {
          url: settings.seo.ogImage || '/brand/og-share.png',
          width: 1200,
          height: 630,
          alt: 'Deal4Wheels — Drive home a better deal.',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [settings.seo.ogImage || '/brand/og-share.png'],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${plusJakarta.variable} ${notoDevanagari.variable} ${notoGujarati.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#1F2124]">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
