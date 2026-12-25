import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { signOut } from '@/app/actions';
import { WelcomeForm } from '@/components/forms';
import { Brand } from '@/components/icons';
import { LanguageSwitch } from '@/components/language';
import { dict } from '@/lib/i18n';
import { getLocale, getUser } from '@/lib/session';

export default async function Welcome() {
  const [locale, { email, profile }, store] = await Promise.all([getLocale(), getUser(), cookies()]);
  if (profile) redirect('/');
  const invited = store.has('invite');
  const t = dict(locale);
  return (
    <div className="entry">
      <header><Brand /></header>
      <main>
        <div><h1>{invited ? t.welcome.joinTitle : t.welcome.createTitle}</h1>{invited && <p className="meta">{t.welcome.joinIntro}</p>}</div>
        <WelcomeForm locale={locale} invited={invited} />
        <div className="setting">
          <span className="meta">{t.welcome.signedInAs} <bdi>{email}</bdi></span>
          <form action={signOut}><button className="plain">{t.common.signOut}</button></form>
        </div>
      </main>
      <footer><LanguageSwitch locale={locale} /></footer>
    </div>
  );
}
