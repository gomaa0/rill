import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Inter, Inter_Tight } from 'next/font/google';
import { dirOf } from '@/lib/i18n';
import { getLocale, getTheme } from '@/lib/session';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const tight = Inter_Tight({ subsets: ['latin'], variable: '--font-tight' });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600', '700'], variable: '--font-arabic' });

export const metadata: Metadata = { title: { default: 'Rill', template: '%s · Rill' }, robots: { index: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1a0f1f' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <html lang={locale} dir={dirOf(locale)} data-theme={theme} className={`${inter.variable} ${tight.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
