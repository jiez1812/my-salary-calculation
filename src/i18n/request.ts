import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

// Strict type-safe locale validation
const ALLOWED_LOCALES = ['en', 'ms', 'zh', 'ta'] as const;
type AllowedLocale = typeof ALLOWED_LOCALES[number];

function isValidLocale(locale: string): locale is AllowedLocale {
  return ALLOWED_LOCALES.includes(locale as AllowedLocale);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;

  // Explicit whitelist check - no path injection possible
  const safeLocale: AllowedLocale = (locale && isValidLocale(locale))
    ? locale
    : routing.defaultLocale as AllowedLocale;

  return {
    locale: safeLocale,
    messages: (await import(`./locales/${safeLocale}.json`)).default
  };
});
