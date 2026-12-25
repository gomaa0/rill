import Link from 'next/link';
import { subtopicCount, type Locale } from '@/lib/i18n';
import { childrenOf, topicName, type Topic } from '@/lib/topics';
import { Icon } from './icons';

export const TopicList = ({ all, items, locale }: { all: Topic[]; items: Topic[]; locale: Locale }) => (
  <ul className="list">
    {items.map((topic) => (
      <li key={topic.id}>
        <Link className="row" href={`/library/${topic.id}`}>
          <span><b dir="auto" style={{ textAlign: locale === 'ar' ? 'right' : 'left' }}>{topicName(topic, locale)}</b><small>{subtopicCount(locale, childrenOf(all, topic.id).length)}</small></span>
          <Icon name="next" size={18} />
        </Link>
      </li>
    ))}
  </ul>
);
