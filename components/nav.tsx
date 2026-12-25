'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Dict } from '@/lib/i18n';
import { Brand, Icon } from './icons';

export function Nav({ t }: { t: Dict['nav'] }) {
  const path = usePathname();
  const items = [['/', 'home'], ['/library', 'library'], ['/channels', 'channels'], ['/settings', 'settings']] as const;
  return (
    <nav className="nav" aria-label={t.main}>
      <Brand className="wide" />
      {items.map(([href, key]) => (
        <Link key={key} href={href} className={key === 'settings' ? 'wide last' : undefined}
          aria-current={(href === '/' ? path === '/' : path.startsWith(href)) ? 'page' : undefined}>
          <Icon name={key} />{t[key]}
        </Link>
      ))}
    </nav>
  );
}
