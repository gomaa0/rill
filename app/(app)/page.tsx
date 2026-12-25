import Link from 'next/link';
import { dict } from '@/lib/i18n';
import { getLocale } from '@/lib/session';

export default async function Home() {
  const t = dict(await getLocale()).home;
  return <><h1>{t.title}</h1><div className="empty"><p>{t.empty}</p><Link className="button primary" href="/channels">{t.action}</Link></div></>;
}
