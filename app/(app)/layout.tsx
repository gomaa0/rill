import Link from 'next/link';
import { Nav } from '@/components/nav';
import { dict } from '@/lib/i18n';
import { getLocale, requireProfile } from '@/lib/session';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [locale, me] = await Promise.all([getLocale(), requireProfile()]);
  const t = dict(locale).nav;
  return (
    <div className="shell">
      <header className="top">
        <Link href="/settings" aria-label={t.settings}><span className="avatar" aria-hidden>{[...me.display_name][0]}</span></Link>
        <b>Rill</b>
      </header>
      <main className="content">{children}</main>
      <Nav t={t} />
    </div>
  );
}
