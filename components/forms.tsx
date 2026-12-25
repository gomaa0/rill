'use client';
import { useActionState, useState } from 'react';
import { createFamily, createInvite, joinFamily, renameFamily, renameProfile, setRole, signIn, type FormState } from '@/app/actions';
import { dict, type ErrorKey, type Locale } from '@/lib/i18n';

const Problem = ({ locale, error }: { locale: Locale; error?: ErrorKey }) =>
  <span role="alert" className={error && 'error'}>{error && dict(locale).errors[error]}</span>;

export function LoginForm({ locale }: { locale: Locale }) {
  const t = dict(locale).login;
  const [state, action, pending] = useActionState(signIn, {});
  if (!state.email) return (
    <form action={action} key="email">
      <label>{t.email}<input name="email" type="email" autoComplete="email" required autoFocus /></label>
      <Problem locale={locale} error={state.error} />
      <button className="primary" name="intent" value="send" disabled={pending}>{t.send}</button>
    </form>
  );
  return (
    <form action={action} key="code">
      <p>{t.sentTo} <bdi><b>{state.email}</b></bdi></p>
      <label>{t.code}<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12} autoFocus /></label>
      <Problem locale={locale} error={state.error} />
      <button className="primary" name="intent" value="verify" disabled={pending}>{t.verify}</button>
      <div className="setting">
        <button className="plain" name="intent" value="send" disabled={pending}>{t.resend}</button>
        <button className="plain" name="intent" value="restart" disabled={pending}>{t.other}</button>
      </div>
    </form>
  );
}

export function WelcomeForm({ locale, invited }: { locale: Locale; invited: boolean }) {
  const t = dict(locale).welcome;
  const [state, action, pending] = useActionState(invited ? joinFamily : createFamily, {});
  const [name, setName] = useState('');
  const [family, setFamily] = useState('');
  return (
    <form action={action}>
      <label>{t.name}<input name="name" autoComplete="given-name" maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} /></label>
      {!invited && <label>{t.family}<input name="family" maxLength={80} required value={family} onChange={(e) => setFamily(e.target.value)} /></label>}
      <Problem locale={locale} error={state.error} />
      <button className="primary" disabled={pending}>{invited ? t.join : t.create}</button>
    </form>
  );
}

export function RenameForm({ locale, what, value }: { locale: Locale; what: 'name' | 'family'; value: string }) {
  const t = dict(locale);
  const [state, action, pending] = useActionState(what === 'name' ? renameProfile : renameFamily, {} as FormState);
  const [text, setText] = useState(value);
  return (
    <form action={action} className="field">
      <label>{t.welcome[what]}<input name={what} maxLength={what === 'name' ? 60 : 80} required value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button disabled={pending || text.trim() === value}>{state.ok && text.trim() === value ? t.common.saved : t.common.save}</button>
      <Problem locale={locale} error={state.error} />
    </form>
  );
}

export function RoleForm({ locale, id, role }: { locale: Locale; id: string; role: string }) {
  const t = dict(locale).settings;
  const [state, action, pending] = useActionState(setRole, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button name="role" value={role === 'admin' ? 'member' : 'admin'} disabled={pending}>{role === 'admin' ? t.makeMember : t.makeAdmin}</button>
      <Problem locale={locale} error={state.error} />
    </form>
  );
}

export function InviteForm({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const [state, action, pending] = useActionState(createInvite, {});
  const [copied, setCopied] = useState('');
  const link = state.token ? `${window.location.origin}/invite/${state.token}` : '';
  return (
    <>
      <form action={action} className="field">
        <label>{t.settings.inviteEmail}<input name="email" type="email" autoComplete="off" required /></label>
        <button disabled={pending}>{t.settings.invite}</button>
        <Problem locale={locale} error={state.error} />
      </form>
      {link && (
        <div className="card" role="status">
          <p>{t.settings.inviteReady} <bdi><b>{state.email}</b></bdi></p>
          <p className="link">{link}</p>
          <button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(link), () => {})}>{copied === link ? t.common.copied : t.common.copy}</button>
        </div>
      )}
    </>
  );
}
