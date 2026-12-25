import 'server-only';
import { createClient, type PostgrestError } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

/** Skips the access rules, so use it only for YouTube data and limits, never to read someone's library. */
export const admin = () => createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
export type Admin = ReturnType<typeof admin>;

export function must<T>({ data, error }: { data: T; error: PostgrestError | null }) {
  if (error) throw new Error(`Database: ${error.code} ${error.message}`);
  return data;
}
