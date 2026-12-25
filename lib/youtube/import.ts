import 'server-only';
import { admin, must } from '@/lib/supabase/admin';
import { db } from '@/lib/supabase/server';
import { pool, type ApiChannel } from './api';
import { parseText } from './links';
import { saveChannels, youtubeFor } from './sync';

export const IMPORT_LIMIT = 500;
export type ImportResult = { added: string[]; already: number; notFound: string[] };

/** Looks up every channel in the text and tracks it, for one person or the family. Null when nothing was recognised. */
export async function importChannels(text: string, me: { id: string; family_id: string }, shared: boolean): Promise<ImportResult | null> {
  const { refs, unsupported } = parseText(text);
  if (!refs.length && !unsupported.length) return null;
  const store = admin();
  const yt = youtubeFor('people', store);
  const of = (kind: string) => refs.filter((r) => r.kind === kind).map((r) => r.value);

  const videoIds = of('video');
  const videos = videoIds.length ? await yt.videos(videoIds) : [];
  const ids = [...new Set([...of('channel'), ...videos.map((v) => v.snippet.channelId)])];
  const names = refs.filter((r) => r.kind === 'handle' || r.kind === 'username');
  const [byId, byName] = await Promise.all([
    yt.channels(ids),
    pool(names, 6, async (n) => ({ n, channel: await yt.channelBy(n.kind === 'handle' ? 'forHandle' : 'forUsername', n.value) })),
  ]);
  const channels = new Map<string, ApiChannel>();
  for (const c of [...byId, ...byName.flatMap((b) => b.channel ?? [])]) channels.set(c.id, c);
  const notFound = [
    ...unsupported,
    ...of('channel').filter((id) => !channels.has(id)),
    ...videoIds.filter((id) => !videos.some((v) => v.id === id)).map((id) => `youtu.be/${id}`),
    ...byName.filter((b) => !b.channel).map((b) => b.n.value),
  ];
  await saveChannels(store, [...channels.values()]);

  // From here on, act as the person, so the database's access rules apply.
  const mine = await db();
  const found = [...channels.keys()];
  const rows = found.length ? must(await mine.from('channel_subscriptions').select('id,channel_id,profile_id,tracked,removed_at').in('channel_id', found))! : [];
  const own = new Map(rows.filter((r) => r.profile_id === me.id).map((r) => [r.channel_id, r]));
  const family = new Map(rows.filter((r) => !r.profile_id).map((r) => [r.channel_id, r]));
  const active = (r?: { tracked: boolean; removed_at: string | null }) => Boolean(r?.tracked && !r.removed_at);

  const insert: { family_id: string; profile_id: string | null; channel_id: string }[] = [];
  const revive: string[] = [];
  const added: string[] = [];
  for (const id of found) {
    const target = shared ? family.get(id) : own.get(id);
    // Already followed: directly, or for a personal add, through the family.
    if (active(target) || (!shared && !target && active(family.get(id)))) continue;
    if (target) revive.push(target.id); else insert.push({ family_id: me.family_id, profile_id: shared ? null : me.id, channel_id: id });
    added.push(channels.get(id)!.snippet.title);
  }
  if (insert.length) must(await mine.from('channel_subscriptions').insert(insert));
  if (revive.length) must(await mine.from('channel_subscriptions').update({ tracked: true, removed_at: null }).in('id', revive));
  return { added, already: found.length - added.length, notFound };
}
