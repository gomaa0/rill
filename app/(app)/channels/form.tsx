'use client';
import { useActionState, useState } from 'react';
import { dict, plural, type Locale } from '@/lib/i18n';
import { addChannels } from './actions';

export function AddChannelsForm({ locale }: { locale: Locale }) {
  const t = dict(locale).addChannels;
  const [state, action, pending] = useActionState(addChannels, {});
  const [text, setText] = useState('');
  const [who, setWho] = useState('me');
  const { result } = state;
  return (
    <>
      <form action={action} className="card">
        <label>{t.label}<textarea name="text" rows={6} dir="ltr" required value={text} onChange={(e) => setText(e.target.value)} placeholder={'https://www.youtube.com/@name\n@name'} /></label>
        <div className="file">
          <label className="button">{t.file}
            <input type="file" accept=".csv,.json,.txt" aria-describedby="file-help" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) setText(await file.text());
            }} />
          </label>
          <span id="file-help" className="meta">{t.fileHelp}</span>
        </div>
        <fieldset>
          <legend>{t.who}</legend>
          {(['me', 'family'] as const).map((v) => (
            <label key={v} className="choice"><input type="radio" name="for" value={v} checked={who === v} onChange={() => setWho(v)} />{t[v]}</label>
          ))}
        </fieldset>
        <span role="alert" className={state.error && 'error'}>{state.error && dict(locale).errors[state.error]}</span>
        <button className="primary" disabled={pending}>{pending ? t.working : t.submit}</button>
      </form>
      {result && !pending && (
        <section className="card" role="status">
          <h2>{result.added.length ? plural(locale, result.added.length, t.added) : t.nothingNew}</h2>
          {result.added.length > 0 && <p><bdi>{result.added.slice(0, 5).join(locale === 'ar' ? '، ' : ', ')}</bdi>{result.added.length > 5 && ' …'}</p>}
          {result.already > 0 && <p className="meta">{plural(locale, result.already, t.already)}</p>}
          {result.notFound.length > 0 && <>
            <p>{t.notFound}</p>
            <ul className="link">{result.notFound.slice(0, 20).map((n) => <li key={n}>{n}</li>)}</ul>
            <p className="meta">{t.notFoundHelp}</p>
          </>}
        </section>
      )}
    </>
  );
}
