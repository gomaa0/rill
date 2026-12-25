import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { isConfigured } from '@/lib/youtube/api';
import { runSync } from '@/lib/youtube/sync';

export const maxDuration = 60;
const digest = (s: string) => createHash('sha256').update(s).digest();

/** Called on a schedule. Needs "Authorization: Bearer CRON_SECRET". */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !timingSafeEqual(digest(request.headers.get('authorization') ?? ''), digest(`Bearer ${secret}`))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (!isConfigured()) return NextResponse.json({ error: 'YOUTUBE_API_KEY is not set' }, { status: 503 });
  try {
    return NextResponse.json(await runSync());
  } catch (error) {
    console.error('Sync failed', error);
    return NextResponse.json({ error: 'sync failed' }, { status: 500 });
  }
}
