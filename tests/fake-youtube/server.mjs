// A stand-in for the YouTube Data API, used only by the end-to-end tests. All content is invented.
import { createServer } from 'node:http';

const cid = (n) => `UC${String(n).padStart(22, '0')}`;
const uploads = (id) => id.replace(/^UC/, 'UU');
const channels = [
  { id: 'UCruPFdKtGG8Oz5dvha6WWgA', title: 'Test Seed Channel', handle: '@seed' },
  { id: cid(1), title: 'Test Kitchen', handle: '@testkitchen' },
  { id: cid(2), title: 'قناة الاختبار', handle: '@قناة' },
  { id: cid(3), title: 'Test Broken', handle: '@broken' }, // its uploads always fail
];
const day = 86_400_000;
const videos = channels.flatMap((c, i) => Array.from({ length: i === 1 ? 60 : 3 }, (_, n) => ({
  id: `v${i}${String(n).padStart(9, '0')}`, channel: c.id, title: `Test video ${n + 1} from ${c.title}`,
  at: new Date(Date.now() - (n + 1) * day).toISOString(), duration: n === 0 ? 'PT45S' : 'PT12M5S',
})));
let removed = new Set(), quota = false, calls = 0;
const parts = (c) => ({ id: c.id, snippet: { title: c.title, customUrl: c.handle, thumbnails: {} }, contentDetails: { relatedPlaylists: { uploads: uploads(c.id) } } });

createServer((req, res) => {
  const url = new URL(req.url, 'http://x'); const q = url.searchParams;
  const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (url.pathname === '/control') {
    if (q.has('publish')) videos.unshift({ id: q.get('publish'), channel: channels[0].id, title: 'Test new upload', at: new Date().toISOString(), duration: 'PT9M' });
    if (q.has('remove')) removed.add(q.get('remove'));
    if (q.has('quota')) quota = q.get('quota') === 'on';
    return send(200, { calls });
  }
  calls++;
  if (req.headers['x-goog-api-key'] !== 'test-key') return send(403, { error: { errors: [{ reason: 'forbidden' }] } });
  if (quota) return send(403, { error: { errors: [{ reason: 'quotaExceeded' }] } });
  const ids = q.get('id')?.split(',') ?? [];
  if (ids.length > 50) return send(400, { error: { errors: [{ reason: 'invalidFilters' }] } });
  if (url.pathname === '/channels') {
    return send(200, { items: channels.filter((c) => ids.includes(c.id) || c.handle === q.get('forHandle')).map(parts) });
  }
  if (url.pathname === '/videos') {
    return send(200, { items: videos.filter((v) => ids.includes(v.id) && !removed.has(v.id)).map((v) => ({
      id: v.id, snippet: { publishedAt: v.at, channelId: v.channel, title: v.title, thumbnails: {}, liveBroadcastContent: 'none' },
      contentDetails: { duration: v.duration }, status: { embeddable: true, madeForKids: false } })) });
  }
  if (url.pathname === '/playlistItems') {
    const list = q.get('playlistId'), start = Number(q.get('pageToken') ?? 0);
    if (list === uploads(cid(3))) return send(500, { error: { errors: [{ reason: 'backendError' }] } });
    const all = videos.filter((v) => uploads(v.channel) === list);
    return send(200, { items: all.slice(start, start + 50).map((v) => ({ contentDetails: { videoId: v.id } })), ...(all.length > start + 50 && { nextPageToken: String(start + 50) }) });
  }
  send(404, {});
}).listen(4010, '127.0.0.1');
