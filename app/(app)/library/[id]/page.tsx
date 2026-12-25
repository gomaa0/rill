import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { TopicList } from '@/components/topic-list';
import { dict } from '@/lib/i18n';
import { getTopics } from '@/lib/queries';
import { getLocale } from '@/lib/session';
import { childrenOf, pathTo, topicName } from '@/lib/topics';

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, locale, all] = await Promise.all([params, getLocale(), getTopics()]);
  const path = pathTo(all, id);
  const topic = path.at(-1);
  if (!topic) notFound();
  const t = dict(locale).library;
  const children = childrenOf(all, id);
  return (
    <>
      <div>
        <nav className="crumbs" aria-label={t.title}>
          <Link href="/library">{t.title}</Link>
          {path.slice(0, -1).map((p) => <span key={p.id} style={{ display: 'contents' }}><Icon name="next" size={14} /><Link href={`/library/${p.id}`}>{topicName(p, locale)}</Link></span>)}
        </nav>
        <h1>{topicName(topic, locale)}</h1>
      </div>
      {children.length > 0 && <section style={{ display: 'grid', gap: 10 }}><h2>{t.subtopics}</h2><TopicList all={all} items={children} locale={locale} /></section>}
      <p className="meta">{t.emptyTopic}</p>
    </>
  );
}
