import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { DEFAULT_LOCALE, LOCALES, type AppLocale } from '@/lib/types';

export const LOCALE_COOKIE_NAME = 'd4w_locale';

export function isValidLocale(val: string | undefined | null): val is AppLocale {
  return typeof val === 'string' && (LOCALES as readonly string[]).includes(val);
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: AppLocale = isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
    onError(error) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[next-intl:${locale}]`, error.message);
      }
    },
    getMessageFallback({ namespace, key }) {
      const fullKey = namespace ? `${namespace}.${key}` : key;
      return `[MISSING:${locale}:${fullKey}]`;
    },
  };
});
