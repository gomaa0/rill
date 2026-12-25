import type { Metadata } from 'next';
import { cancelInvite, setTheme, signOut } from '@/app/actions';
import { InviteForm, RenameForm, RoleForm } from '@/components/forms';
import { LanguageSwitch } from '@/components/language';
import { dict } from '@/lib/i18n';
import { getLocale, getTheme, requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/server';

export const generateMetadata = async (): Promise<Metadata> => ({ title: dict(await getLocale()).nav.settings });

export default async function Settings() {
  const [locale, theme, me, supabase] = await Promise.all([getLocale(), getTheme(), requireProfile(), db()]);
  const admin = me.role === 'admin';
  const [family, members, invites] = await Promise.all([
    supabase.from('families').select('name').eq('id', me.family_id).single(),
    supabase.from('profiles').select('id,display_name,role').eq('family_id', me.family_id).order('created_at'),
    supabase.from('family_invites').select('id,email,expires_at').is('accepted_at', null).order('created_at'),
  ]);
  const failed = family.error ?? members.error ?? invites.error;
  if (failed) throw new Error(`Could not load settings: ${failed.code}`);
  const all = dict(locale), t = all.settings;
  const now = new Date();
  return (
    <>
      <h1>{all.nav.settings}</h1>
      <section className="card" aria-labelledby="you">
        <h2 id="you">{t.you}</h2>
        <RenameForm locale={locale} what="name" value={me.display_name} />
        <div className="setting"><span>{all.common.language}</span><LanguageSwitch locale={locale} /></div>
        <div className="setting"><span>{t.theme}</span>
          <form action={setTheme} className="segmented inline" role="group" aria-label={t.theme}>
            {(['system', 'light', 'dark'] as const).map((v) => <button key={v} name="theme" value={v} aria-pressed={theme === v}>{t[v]}</button>)}
          </form>
        </div>
        <p className="meta">{t.privacy}</p>
      </section>
      <section className="card" aria-labelledby="family">
        <h2 id="family">{t.familyHeading}</h2>
        {admin ? <RenameForm locale={locale} what="family" value={family.data!.name} /> : <p>{family.data!.name}</p>}
        <ul className="list" aria-label={t.members}>
          {members.data!.map((m) => (
            <li className="row" key={m.id}>
              <span className="avatar" aria-hidden>{[...m.display_name][0]}</span>
              <span className="grow"><b><bdi>{m.display_name}</bdi></b><small>{m.role === 'admin' ? t.admin : t.member}{m.id === me.id && ` · ${t.youTag}`}</small></span>
              {admin && m.id !== me.id && <RoleForm locale={locale} id={m.id} role={m.role} />}
            </li>
          ))}
        </ul>
        {admin && <>
          <h2>{t.invites}</h2>
          <InviteForm locale={locale} />
          {invites.data!.length > 0 && <ul className="list">
            {invites.data!.map((i) => (
              <li className="row" key={i.id}>
                <span><b><bdi>{i.email}</bdi></b><small>{new Date(i.expires_at) > now ? t.pending : t.expired}</small></span>
                <form action={cancelInvite}><button name="id" value={i.id}>{t.removeInvite}</button></form>
              </li>
            ))}
          </ul>}
        </>}
      </section>
      <form action={signOut} style={{ justifyItems: 'start' }}><button>{all.common.signOut}</button></form>
    </>
  );
}
