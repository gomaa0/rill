'use server';

import { createHash, randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isLocale, type ErrorKey } from '@/lib/i18n';
import { cleanCode, cleanEmail, cleanName } from '@/lib/input';
import { getLocale, prefCookie, requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/server';

export type FormState = { error?: ErrorKey; ok?: boolean };
export type LoginState = { email?: string; error?: ErrorKey };
export type InviteState = { error?: ErrorKey; token?: string; email?: string };

const authError = (status?: number, fallback: ErrorKey = 'generic'): ErrorKey => (status === 429 ? 'wait' : fallback);

export async function signIn(prev: LoginState, form: FormData): Promise<LoginState> {
  const supabase = await db();
  const intent = form.get('intent');
  if (intent === 'restart') return {};

  if (intent === 'verify' && prev.email) {
    const { error } = await supabase.auth.verifyOtp({ email: prev.email, token: cleanCode(String(form.get('code') ?? '')), type: 'email' });
    if (error) return { email: prev.email, error: authError(error.status, 'code') };
    const { data } = await supabase.rpc('my_profiles');
    if (data?.[0]) (await cookies()).set('locale', data[0].locale, prefCookie);
    redirect('/');
  }

  const email = prev.email ?? cleanEmail(form.get('email'));
  if (!email) return { error: 'email' };
  const { error } = await supabase.auth.signInWithOtp({ email });
  if (error) return { email: prev.email, error: authError(error.status) };
  return { email };
}

export async function signOut() {
  await (await db()).auth.signOut({ scope: 'local' });
  redirect('/login');
}

export async function setLocale(form: FormData) {
  const locale = form.get('locale');
  if (!isLocale(locale)) return;
  (await cookies()).set('locale', locale, prefCookie);
  const supabase = await db();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) await supabase.from('profiles').update({ locale }).eq('user_id', data.claims.sub);
  revalidatePath('/', 'layout');
}

export async function setTheme(form: FormData) {
  const theme = String(form.get('theme'));
  if (!['system', 'light', 'dark'].includes(theme)) return;
  (await cookies()).set('theme', theme, prefCookie);
  revalidatePath('/', 'layout');
}

export async function createFamily(_: FormState, form: FormData): Promise<FormState> {
  const display_name = cleanName(form.get('name'), 60);
  const family_name = cleanName(form.get('family'), 80);
  if (!display_name) return { error: 'name' };
  if (!family_name) return { error: 'family' };
  const { error } = await (await db()).rpc('create_family', { family_name, display_name, locale: await getLocale() });
  if (error) return { error: error.code === '42501' ? 'inviteOnly' : 'generic' };
  redirect('/');
}

export async function joinFamily(_: FormState, form: FormData): Promise<FormState> {
  const display_name = cleanName(form.get('name'), 60);
  if (!display_name) return { error: 'name' };
  const store = await cookies();
  const { error } = await (await db()).rpc('accept_invite', { token: store.get('invite')?.value ?? '', display_name, locale: await getLocale() });
  if (error) return { error: error.code === '42501' ? 'invite' : 'generic' };
  store.delete('invite');
  redirect('/');
}

export async function renameProfile(_: FormState, form: FormData): Promise<FormState> {
  const display_name = cleanName(form.get('name'), 60);
  if (!display_name) return { error: 'name' };
  const me = await requireProfile();
  const { error } = await (await db()).from('profiles').update({ display_name }).eq('id', me.id);
  if (error) return { error: 'generic' };
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function renameFamily(_: FormState, form: FormData): Promise<FormState> {
  const name = cleanName(form.get('family'), 80);
  if (!name) return { error: 'family' };
  const me = await requireProfile();
  // Access rules turn a non-admin's update into "no rows", so check that a row came back.
  const { data, error } = await (await db()).from('families').update({ name }).eq('id', me.family_id).select('id');
  if (error || !data.length) return { error: 'generic' };
  revalidatePath('/settings');
  return { ok: true };
}

export async function setRole(_: FormState, form: FormData): Promise<FormState> {
  const { error } = await (await db()).rpc('set_member_role', { target: String(form.get('id')), new_role: String(form.get('role')) });
  if (error) return { error: error.code === '23514' ? 'lastAdmin' : 'generic' };
  revalidatePath('/settings');
  return { ok: true };
}

export async function createInvite(_: InviteState, form: FormData): Promise<InviteState> {
  const email = cleanEmail(form.get('email'));
  if (!email) return { error: 'email' };
  const { family_id } = await requireProfile();
  const supabase = await db();
  // Only a hash is stored, so the link can be shown once and never read back from the database.
  const token = randomBytes(32).toString('base64url');
  const { error } = await supabase.from('family_invites')
    .insert({ family_id, email, token_hash: `\\x${createHash('sha256').update(token).digest('hex')}` });
  if (error) return { error: 'generic' };
  revalidatePath('/settings');
  return { token, email };
}

export async function cancelInvite(form: FormData) {
  await (await db()).from('family_invites').delete().eq('id', String(form.get('id'))).is('accepted_at', null);
  revalidatePath('/settings');
}
