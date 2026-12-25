import 'server-only';
import { db } from './supabase/server';

export async function getTopics() {
  const { data, error } = await (await db()).from('topics').select('id,parent_id,profile_id,name,name_ar,position').is('deleted_at', null);
  if (error) throw new Error(`Could not load topics: ${error.code}`);
  return data;
}
