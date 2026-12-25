import 'server-only';
import { admin, must, type Admin } from '@/lib/supabase/admin';
import { channelRow, pool, QuotaError, videoRow, youtube, type ApiChannel, type YouTube } from './api';

const DAILY = 10_000; // YouTube's default allowance for everything except search
const SYNC_CEILING = 8_500; // leaves room for people adding things
const PEOPLE_CEILING = 9_800;
const DAY = 86_400_000;

export const youtubeFor = (who: 'sync' | 'people', db: Admin) => youtube(async (units) =>
  must(await db.rpc('take_quota', { p_bucket: 'general', p_units: units, p_ceiling: Math.min(DAILY, who === 'sync' ? SYNC_CEILING : PEOPLE_CEILING) })) === true);

export async function saveChannels(db: Admin, channels: ApiChannel[]) {
  if (channels.length) must(await db.from('channels').upsert(channels.map((c) => channelRow(c, new Date().toISOString()))));
}

/** Fetches and stores videos. Ones YouTube no longer returns lose their details, as its policy requires. */
async function loadVideos(db: Admin, yt: YouTube, ids: string[], refreshing: boolean) {
  if (!ids.length) return 0;
  const now = new Date().toISOString();
  const rows = (await yt.videos(ids)).map((v) => videoRow(v, now));
  // A video can move to a channel we haven't met.
  must(await db.from('channels').upsert([...new Set(rows.map((r) => r.channel_id))].map((id) => ({ id })), { ignoreDuplicates: true }));
  if (rows.length) must(await db.from('videos').upsert(rows));
  const returned = new Set(rows.map((r) => r.id));
  const gone = ids.filter((id) => !returned.has(id));
  if (refreshing && gone.length) must(await db.from('videos').update({ title: '', description: null, thumbnail_url: null, fetched_at: now, unavailable_at: now }).in('id', gone));
  return rows.length;
}

async function refreshChannels(db: Admin, yt: YouTube) {
  const old = new Date(Date.now() - 25 * DAY).toISOString();
  const stale = must(await db.from('channels').select('id').or(`fetched_at.is.null,fetched_at.lt.${old}`).order('fetched_at', { nullsFirst: true }).limit(200))!.map((c) => c.id);
  if (!stale.length) return;
  const found = await yt.channels(stale);
  await saveChannels(db, found);
  const gone = stale.filter((id) => !found.some((c) => c.id === id));
  const now = new Date().toISOString();
  if (gone.length) must(await db.from('channels').update({ title: null, handle: null, avatar_url: null, fetched_at: now, unavailable_at: now }).in('id', gone));
}

/** Ids on a channel's uploads list that aren't stored yet. */
async function newUploads(db: Admin, yt: YouTube, playlist: string, checkedBefore: boolean) {
  const fresh: string[] = [];
  let token: string | undefined;
  for (let page = 0; page < 5; page++) {
    const { ids, next } = await yt.uploads(playlist, token);
    const unknown = ids.length ? must(await db.rpc('unknown_videos', { p_ids: ids })) : [];
    fresh.push(...unknown!);
    // Keep going only while catching up: the first check takes the latest 50.
    if (!checkedBefore || !next || unknown!.length < ids.length) break;
    token = next;
  }
  return fresh;
}

export type SyncReport = { checked: number; failed: number; added: number; quotaReached: boolean };

/** One run: channel details, due channels, then old details. Safe to run at the same time as another. */
export async function runSync(limit = 100): Promise<SyncReport> {
  const db = admin();
  const yt = youtubeFor('sync', db);
  const report: SyncReport = { checked: 0, failed: 0, added: 0, quotaReached: false };
  try {
    await refreshChannels(db, yt);
    const due = must(await db.rpc('claim_channels', { p_limit: limit }))!;
    const failed: Record<string, string> = {};
    let outOfQuota = false;
    const found = await pool(due, 8, async (channel) => {
      try {
        return outOfQuota ? null : { id: channel.channel_id, videos: await newUploads(db, yt, channel.uploads_playlist_id, channel.checked_before) };
      } catch (error) {
        if (error instanceof QuotaError) outOfQuota = true; // not the channel's fault: it comes back in 15 minutes
        else failed[channel.channel_id] = String(error instanceof Error ? error.message : error).slice(0, 200);
        return null;
      }
    });
    const good = found.filter((f) => f !== null);
    report.failed = Object.keys(failed).length;
    if (report.failed) must(await db.rpc('finish_channels', { p_ok: [], p_failed: failed }));
    report.added = await loadVideos(db, yt, [...new Set(good.flatMap((g) => g.videos))], false);
    if (good.length) must(await db.rpc('finish_channels', { p_ok: good.map((g) => g.id) }));
    report.checked = good.length;
    if (outOfQuota) throw new QuotaError('Daily YouTube allowance reached');
    await loadVideos(db, yt, must(await db.rpc('stale_videos', { p_limit: 200 }))!, true);
  } catch (error) {
    if (!(error instanceof QuotaError)) throw error;
    report.quotaReached = true;
  }
  return report;
}
