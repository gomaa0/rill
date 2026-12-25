import type { Metadata } from 'next';
import Link from 'next/link';
import { ago, dict } from '@/lib/i18n';
import { getLocale, requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/server';

export const generateMetadata = async (): Promise<Metadata> => ({ title: dict(await getLocale()).channels.title });

export default async function Channels() {
  const [locale, me, supabase] = await Promise.all([getLocale(), requireProfile(), db()]);
  const t = dict(locale).channels;
  const { data, error } = await supabase.rpc('my_channels', { p_profile: me.id });
  if (error) throw new Error(`Could not load channels: ${error.code}`);
  const now = new Date();
  const status = (c: (typeof data)[number]) => c.unavailable ? t.gone : c.failing ? t.failing : !c.last_ok_at ? t.waiting
    : c.newest_at ? `${t.newest} ${ago(locale, new Date(c.newest_at), now)}` : t.noVideos;
  return (
    <>
      <div className="setting"><h1>{t.title}</h1><Link className="button primary" href="/channels/add">{t.add}</Link></div>
      {data.length === 0 ? <p>{t.empty}</p> : (
        <ul className="list">
          {data.map((c) => (
            <li className="row" key={c.channel_id}>
              {/* Shown straight from YouTube, so no image proxy */}
              {c.avatar_url ? <img className="avatar" src={c.avatar_url} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" />
                : <span className="avatar" aria-hidden>{[...(c.title ?? '?')][0]}</span>}
              <span className="grow">
                <b><bdi>{c.title ?? c.channel_id}</bdi></b>
                <small className={c.failing || c.unavailable ? 'error' : undefined}>{status(c)}</small>
              </span>
              {c.shared && <small>{t.family}</small>}
            </li>
          ))}
        </ul>
      )}
      <p className="meta">{t.credit}</p>
    </>
  );
}
