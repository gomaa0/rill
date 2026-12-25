export type Ref = { kind: 'channel' | 'video' | 'handle' | 'username'; value: string };
export type Parsed = { refs: Ref[]; unsupported: string[] };

const CHANNEL = /^UC[\w-]{22}$/;
const VIDEO = /^[\w-]{11}$/;
const HANDLE = /^@[\p{L}\p{N}\p{M}_.·-]{3,30}$/u; // handles can be Arabic, too

const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/** Reads one YouTube link. Null when it isn't a video or a channel we can look up. */
export function parseLink(raw: string): Ref | null {
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { return null; }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  const [first = '', second = ''] = url.pathname.split('/').filter(Boolean).map(decode);
  const video = (id: string | null): Ref | null => (id && VIDEO.test(id) ? { kind: 'video', value: id } : null);

  if (host === 'youtu.be') return video(first);
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null;
  if (first === 'watch') return video(url.searchParams.get('v'));
  if (['shorts', 'live', 'embed', 'v'].includes(first)) return video(second);
  if (first === 'channel') return CHANNEL.test(second) ? { kind: 'channel', value: second } : null;
  if (first === 'user') return second ? { kind: 'username', value: second } : null;
  if (HANDLE.test(first)) return { kind: 'handle', value: first.toLowerCase() };
  return null; // includes /c/Name links, which the API has no lookup for
}

/** Finds every channel and video in pasted text, a CSV (such as Google Takeout's) or JSON. */
export function parseText(text: string): Parsed {
  const refs = new Map<string, Ref>();
  const unsupported = new Set<string>();
  for (const record of records(text)) {
    let found = false;
    const add = (ref: Ref) => { found = true; refs.set(`${ref.kind}:${ref.value}`, ref); };
    const rest = record.replace(/(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube(?:-nocookie)?\.com|youtu\.be)\/[^\s"'<>,;]*/gi, (link) => {
      const ref = parseLink(link);
      if (ref) add(ref); else unsupported.add(link);
      return ' ';
    });
    for (const id of rest.match(/(?<![\w-])UC[\w-]{22}(?![\w-])/g) ?? []) add({ kind: 'channel', value: id });
    // A title can mention someone's handle, so handles only count when nothing more exact is there.
    if (!found) for (const word of rest.split(/[\s"',;]+/)) if (HANDLE.test(word)) add({ kind: 'handle', value: word.toLowerCase() });
  }
  return { refs: [...refs.values()], unsupported: [...unsupported] };
}

/** One string per CSV row, line of text or JSON object. */
function records(text: string): string[] {
  let json: unknown;
  try { json = JSON.parse(text); } catch { return text.split(/\r?\n/); }
  const out: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === 'string') out.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') {
      const fields = Object.values(value);
      out.push(fields.filter((f) => typeof f === 'string').join('\n'));
      fields.filter((f) => f && typeof f === 'object').forEach(walk);
    }
  };
  walk(json);
  return out;
}
