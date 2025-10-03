import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { ThemeProvider } from '../components/ThemeProvider';
import { ErrorBoundary } from '../components/ErrorBoundary';
import "../globals.css";

export const metadata: Metadata = {
  title: "Malaysia Salary Calculator 2024-2025",
  description: "Complete statutory deductions calculator for EPF, SOCSO, EIS, and income tax in Malaysia",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Type-safe locale validation
type Locale = 'en' | 'ms' | 'zh' | 'ta';

function isValidLocale(locale: string): locale is Locale {
  return ['en', 'ms', 'zh', 'ta'].includes(locale);
}

export default async function LocaleLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <ThemeProvider>
          <ErrorBoundary>
            <NextIntlClientProvider messages={messages}>
              {children}
            </NextIntlClientProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
