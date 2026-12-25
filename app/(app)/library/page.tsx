import type { Metadata } from 'next';
import { TopicList } from '@/components/topic-list';
import { dict } from '@/lib/i18n';
import { getTopics } from '@/lib/queries';
import { getLocale } from '@/lib/session';
import { childrenOf } from '@/lib/topics';

export const generateMetadata = async (): Promise<Metadata> => ({ title: dict(await getLocale()).library.title });

export default async function Library() {
  const [locale, all] = await Promise.all([getLocale(), getTopics()]);
  const t = dict(locale).library;
  const top = childrenOf(all, null);
  const groups = [[t.familyTopics, top.filter((x) => !x.profile_id)], [t.myTopics, top.filter((x) => x.profile_id)]] as const;
  return (
    <>
      <h1>{t.title}</h1>
      {groups.map(([name, items]) => items.length > 0 && (
        <section key={name} style={{ display: 'grid', gap: 10 }}><h2>{name}</h2><TopicList all={all} items={items} locale={locale} /></section>
      ))}
    </>
  );
}
