import { describe, expect, it } from 'vitest';
import { ago } from '@/lib/i18n';
import { channelRow, pool, seconds, videoRow, type ApiVideo } from '@/lib/youtube/api';
import { parseLink, parseText } from '@/lib/youtube/links';

const UC = 'UCruPFdKtGG8Oz5dvha6WWgA';

describe('links', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&list=PL1', 'video', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'video', 'dQw4w9WgXcQ'],
    ['m.youtube.com/shorts/dQw4w9WgXcQ', 'video', 'dQw4w9WgXcQ'],
    ['https://youtube.com/live/dQw4w9WgXcQ?feature=share', 'video', 'dQw4w9WgXcQ'],
    [`https://www.youtube.com/channel/${UC}/videos`, 'channel', UC],
    ['https://www.youtube.com/@Some.Name/shorts', 'handle', '@some.name'],
    ['https://www.youtube.com/@%D9%82%D9%86%D8%A7%D8%A9', 'handle', '@قناة'],
    ['https://www.youtube.com/user/oldname', 'username', 'oldname'],
  ])('%s', (link, kind, value) => expect(parseLink(link)).toEqual({ kind, value }));

  it.each(['https://www.youtube.com/c/Name', 'https://www.youtube.com/watch?v=short', 'https://evilyoutube.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com.evil.test/@name', 'https://www.youtube.com/', 'not a link'])('refuses %s', (link) => expect(parseLink(link)).toBeNull());
});

describe('pasted text and files', () => {
  it('reads a Google Takeout CSV once per channel, ignoring handles in titles', () => {
    expect(parseText(`Channel Id,Channel Url,Channel Title\n${UC},http://www.youtube.com/channel/${UC},Fans of @someone`)).toEqual({ refs: [{ kind: 'channel', value: UC }], unsupported: [] });
  });
  it('reads JSON', () => {
    expect(parseText(JSON.stringify({ channels: [{ id: UC, title: 'x' }, { handle: '@abc' }, '@def'] })).refs.map((r) => r.value).sort()).toEqual(['@abc', '@def', UC].sort());
  });
  it('reads mixed lines, drops repeats, and reports links it can’t use', () => {
    const { refs, unsupported } = parseText('see https://youtu.be/dQw4w9WgXcQ and youtube.com/watch?v=dQw4w9WgXcQ\n@one, @ONE @two\nhttps://www.youtube.com/c/Old\nme@example.com');
    expect(refs.map((r) => r.value)).toEqual(['dQw4w9WgXcQ', '@one', '@two']);
    expect(unsupported).toEqual(['https://www.youtube.com/c/Old']);
  });
});

describe('YouTube details', () => {
  const video = (over: Partial<ApiVideo> & { live?: string; length?: string }): ApiVideo => ({
    id: 'dQw4w9WgXcQ', snippet: { publishedAt: '2026-01-01T00:00:00Z', channelId: UC, title: 't', liveBroadcastContent: over.live ?? 'none' },
    contentDetails: { duration: over.length ?? 'PT10M' }, ...over });
  it('reads durations', () => {
    expect(['PT45S', 'PT1H2M3S', 'P1DT1S', 'P0D', undefined, 'x'].map(seconds)).toEqual([45, 3723, 86401, null, null, null]);
  });
  it('tells formats apart, marking Shorts as a guess', () => {
    const kind = (v: ApiVideo) => { const r = videoRow(v, 'now'); return [r.format, r.format_is_guess, r.duration_s]; };
    expect(kind(video({}))).toEqual(['video', false, 600]);
    expect(kind(video({ length: 'PT3M' }))).toEqual(['short', true, 180]);
    expect(kind(video({ live: 'live', length: 'P0D' }))).toEqual(['live', false, null]);
    expect(kind(video({ live: 'upcoming', length: 'P0D' }))).toEqual(['upcoming', false, null]);
    expect(kind(video({ length: 'PT2M', liveStreamingDetails: { actualEndTime: 'x' } }))).toEqual(['live', false, 120]);
  });
  it('assumes a video can’t be embedded unless YouTube says so', () => expect(videoRow(video({}), 'now').embeddable).toBe(false));
  it('ignores old custom names that aren’t handles', () => expect(channelRow({ id: UC, snippet: { title: 'x', customUrl: 'oldname' } }, 'now').handle).toBeNull());
  it('keeps order when working in parallel', async () => {
    expect(await pool([30, 10, 20], 2, async (n) => { await new Promise((r) => setTimeout(r, n)); return n; })).toEqual([30, 10, 20]);
  });
});

it('writes relative times with 0-9 digits', () => {
  const now = new Date('2026-01-10T12:00:00Z'), then = new Date('2026-01-10T08:30:00Z');
  expect(ago('en', then, now)).toBe('3 hours ago');
  expect(ago('ar', then, now)).toMatch(/3/);
});
