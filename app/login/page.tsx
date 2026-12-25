import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/forms';
import { Brand } from '@/components/icons';
import { LanguageSwitch } from '@/components/language';
import { dict } from '@/lib/i18n';
import { getLocale } from '@/lib/session';
import { db } from '@/lib/supabase/server';

export default async function Login() {
  const [locale, supabase] = await Promise.all([getLocale(), db()]);
  if ((await supabase.auth.getClaims()).data?.claims) redirect('/');
  const t = dict(locale).login;
  return (
    <div className="entry">
      <header><Brand /></header>
      <main>
        <div><h1>{t.title}</h1><p className="meta">{t.intro}</p></div>
        <LoginForm locale={locale} />
      </main>
      <footer><LanguageSwitch locale={locale} /></footer>
    </div>
  );
}
