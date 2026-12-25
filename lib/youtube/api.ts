/** The only place that talks to YouTube: the official Data API v3, with every call counted against the daily quota. */
export class QuotaError extends Error {}
export class YouTubeError extends Error {
  constructor(readonly status: number, readonly reason: string) { super(`YouTube ${status}: ${reason}`); }
}

type Thumbs = Record<string, { url?: string } | undefined>;
export type ApiChannel = {
  id: string; snippet: { title: string; customUrl?: string; thumbnails?: Thumbs };
  contentDetails?: { relatedPlaylists?: { uploads?: string } };
};
export type ApiVideo = {
  id: string;
  snippet: { publishedAt: string; channelId: string; title: string; description?: string; thumbnails?: Thumbs; liveBroadcastContent?: string };
  contentDetails?: { duration?: string }; status?: { embeddable?: boolean; madeForKids?: boolean };
  liveStreamingDetails?: { actualEndTime?: string };
};
type Page<T> = { items?: T[]; nextPageToken?: string };

export type TakeQuota = (units: number) => Promise<boolean>;
export const isConfigured = () => Boolean(process.env.YOUTUBE_API_KEY);

export function youtube(takeQuota: TakeQuota) {
  const base = process.env.YOUTUBE_API_URL || 'https://youtube.googleapis.com/youtube/v3';

  async function get<T>(path: string, params: Record<string, string>): Promise<Page<T>> {
    for (let attempt = 0; ; attempt++) {
      if (!(await takeQuota(1))) throw new QuotaError('Daily YouTube allowance reached');
      let response: Response;
      try {
        response = await fetch(`${base}/${path}?${new URLSearchParams(params)}`, {
          headers: { 'X-Goog-Api-Key': process.env.YOUTUBE_API_KEY ?? '' }, cache: 'no-store', signal: AbortSignal.timeout(10_000),
        });
      } catch (error) {
        if (attempt < 1) continue;
        throw new YouTubeError(0, error instanceof Error ? error.name : 'network');
      }
      if (response.ok) return response.json();
      const body = await response.json().catch(() => null);
      const reason: string = body?.error?.errors?.[0]?.reason ?? body?.error?.status ?? 'unknown';
      if (/quotaExceeded|dailyLimitExceeded/.test(reason)) throw new QuotaError(reason);
      if (response.status < 500 || attempt >= 1) throw new YouTubeError(response.status, reason);
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  const inBatches = async <T>(ids: string[], load: (batch: string[]) => Promise<Page<T>>) => {
    const batches = Array.from({ length: Math.ceil(ids.length / 50) }, (_, i) => ids.slice(i * 50, i * 50 + 50));
    return (await pool(batches, 4, load)).flatMap((page) => page.items ?? []);
  };
  const channelParts = 'snippet,contentDetails';

  return {
    channels: (ids: string[]) => inBatches<ApiChannel>(ids, (b) => get('channels', { part: channelParts, id: b.join(','), maxResults: '50' })),
    channelBy: async (filter: 'forHandle' | 'forUsername', value: string) =>
      (await get<ApiChannel>('channels', { part: channelParts, [filter]: value })).items?.[0] ?? null,
    videos: (ids: string[]) => inBatches<ApiVideo>(ids, (b) => get('videos', { part: 'snippet,contentDetails,status,liveStreamingDetails', id: b.join(','), maxResults: '50' })),
    /** Video ids on one page of a channel's uploads, newest first. */
    uploads: async (playlistId: string, pageToken?: string) => {
      const page = await get<{ contentDetails?: { videoId?: string } }>('playlistItems',
        { part: 'contentDetails', playlistId, maxResults: '50', ...(pageToken && { pageToken }) });
      return { ids: (page.items ?? []).flatMap((i) => i.contentDetails?.videoId ?? []), next: page.nextPageToken };
    },
  };
}
export type YouTube = ReturnType<typeof youtube>;

/** Runs work over a list, a few at a time, keeping the order of results. */
export async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; results[i] = await work(items[i]!); }
  }));
  return results;
}

const thumb = (t?: Thumbs) => (t?.medium ?? t?.high ?? t?.default)?.url ?? null;

export function seconds(iso?: string): number | null {
  const m = iso?.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return null;
  const [d, h, min, s] = m.slice(1).map((n) => Number(n ?? 0)) as [number, number, number, number];
  return d * 86400 + h * 3600 + min * 60 + s || null; // zero means "still live"
}

export const channelRow = (c: ApiChannel, now: string) => ({
  id: c.id, title: c.snippet.title, handle: c.snippet.customUrl?.startsWith('@') ? c.snippet.customUrl : null,
  avatar_url: thumb(c.snippet.thumbnails), uploads_playlist_id: c.contentDetails?.relatedPlaylists?.uploads ?? null,
  fetched_at: now, unavailable_at: null,
});

export function videoRow(v: ApiVideo, now: string) {
  const duration_s = seconds(v.contentDetails?.duration);
  const status = v.snippet.liveBroadcastContent;
  const streamed = status === 'live' || Boolean(v.liveStreamingDetails?.actualEndTime);
  // YouTube doesn't say which videos are Shorts. Up to 3 minutes is a guess, and stored as one.
  const short = !streamed && status !== 'upcoming' && duration_s !== null && duration_s <= 180;
  return {
    id: v.id, channel_id: v.snippet.channelId, title: v.snippet.title, description: v.snippet.description || null,
    thumbnail_url: thumb(v.snippet.thumbnails), published_at: v.snippet.publishedAt,
    duration_s: status === 'live' || status === 'upcoming' ? null : duration_s,
    format: status === 'upcoming' ? 'upcoming' : streamed ? 'live' : short ? 'short' : 'video', format_is_guess: short,
    embeddable: v.status?.embeddable ?? false, made_for_kids: v.status?.madeForKids ?? null,
    fetched_at: now, unavailable_at: null,
  };
}
