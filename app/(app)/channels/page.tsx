import type { Metadata } from 'next';
import { dict } from '@/lib/i18n';
import { getLocale } from '@/lib/session';
import { db } from '@/lib/supabase/server';

export const generateMetadata = async (): Promise<Metadata> => ({ title: dict(await getLocale()).channels.title });

export default async function Channels() {
  const [locale, supabase] = await Promise.all([getLocale(), db()]);
  const t = dict(locale).channels;
  const { data, error } = await supabase.from('channel_subscriptions')
    .select('id,profile_id,channel_id,channels(title,handle)').eq('tracked', true).is('removed_at', null).order('created_at');
  if (error) throw new Error(`Could not load channels: ${error.code}`);
  return (
    <>
      <h1>{t.title}</h1>
      {data.length === 0 ? <p className="empty">{t.empty}</p> : (
        <ul className="list">
          {data.map((s) => (
            <li className="row" key={s.id}>
              <span><b><bdi>{s.channels.title ?? s.channel_id}</bdi></b><small>{s.channels.title ? <bdi>{s.channels.handle}</bdi> : t.waiting}</small></span>
              {!s.profile_id && <small>{t.family}</small>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
