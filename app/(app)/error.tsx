'use client';
import { dict } from '@/lib/i18n';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = dict(document.documentElement.lang === 'ar' ? 'ar' : 'en').errors;
  return <div className="empty"><h1>{t.pageTitle}</h1><p>{t.generic}</p><button className="primary" onClick={reset}>{t.retry}</button></div>;
}
