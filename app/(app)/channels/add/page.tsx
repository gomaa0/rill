import type { Metadata } from 'next';
import Link from 'next/link';
import { dict } from '@/lib/i18n';
import { getLocale } from '@/lib/session';
import { AddChannelsForm } from '../form';

export const maxDuration = 60;
export const generateMetadata = async (): Promise<Metadata> => ({ title: dict(await getLocale()).addChannels.title });

export default async function AddChannels() {
  const locale = await getLocale();
  const t = dict(locale);
  return (
    <>
      <div>
        <nav className="crumbs" aria-label={t.channels.title}><Link href="/channels">{t.channels.title}</Link></nav>
        <h1>{t.addChannels.title}</h1>
        <p className="meta">{t.addChannels.intro}</p>
      </div>
      <AddChannelsForm locale={locale} />
    </>
  );
}
