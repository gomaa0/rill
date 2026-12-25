'use server';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import type { ErrorKey } from '@/lib/i18n';
import { requireProfile } from '@/lib/session';
import { admin, must } from '@/lib/supabase/admin';
import { isConfigured, QuotaError } from '@/lib/youtube/api';
import { IMPORT_LIMIT, importChannels, type ImportResult } from '@/lib/youtube/import';
import { parseText } from '@/lib/youtube/links';
import { runSync } from '@/lib/youtube/sync';

export type ImportState = { error?: ErrorKey; result?: ImportResult };

export async function addChannels(_: ImportState, form: FormData): Promise<ImportState> {
  const me = await requireProfile();
  const text = String(form.get('text') ?? '');
  if (text.length > 500_000 || parseText(text).refs.length > IMPORT_LIMIT) return { error: 'tooMany' };
  if (!isConfigured()) return { error: 'notConnected' };
  try {
    if (!must(await admin().rpc('allow_action', { p_key: `import:${me.id}`, p_max: 20 }))) return { error: 'busy' };
    const result = await importChannels(text, me, form.get('for') === 'family');
    if (!result) return { error: 'noLinks' };
    // Fetch the first videos once the reply is sent, instead of making the person wait.
    if (result.added.length) after(() => runSync().catch((error) => console.error('First sync failed', error)));
    revalidatePath('/channels');
    return { result };
  } catch (error) {
    if (error instanceof QuotaError) return { error: 'quota' };
    console.error('Import failed', error);
    return { error: 'youtube' };
  }
}
