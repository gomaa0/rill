import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { isLocale, type Locale } from './i18n';
import { db } from './supabase/server';

export const getLocale = cache(async (): Promise<Locale> => {
  const saved = (await cookies()).get('locale')?.value;
  return isLocale(saved) ? saved : 'en';
});

export const getTheme = cache(async () => {
  const saved = (await cookies()).get('theme')?.value;
  return saved === 'light' || saved === 'dark' ? saved : 'system';
});

const year = 60 * 60 * 24 * 365;
export const prefCookie = { path: '/', maxAge: year, sameSite: 'lax' as const, httpOnly: true, secure: process.env.NODE_ENV === 'production' };

/** The signed-in person, with their profile if they've joined a family. */
export const getUser = cache(async () => {
  const supabase = await db();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect('/login');
  const { data: profiles, error } = await supabase.rpc('my_profiles');
  if (error) throw new Error(`Could not load the profile: ${error.code}`);
  return { email: String(data.claims.email ?? ''), profile: profiles[0] ?? null };
});

export async function requireProfile() {
  const { profile } = await getUser();
  if (!profile) redirect('/welcome');
  return profile;
}
