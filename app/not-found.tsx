import Link from 'next/link';
import { dict } from '@/lib/i18n';
import { getLocale } from '@/lib/session';

export default async function NotFound() {
  const t = dict(await getLocale()).errors;
  return <main className="entry"><div className="empty"><h1>{t.notFound}</h1><Link className="button primary" href="/">{t.goHome}</Link></div></main>;
}
