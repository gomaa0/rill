import { execFileSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';

const DB = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'; // the local stack only
const MAIL = 'http://127.0.0.1:54324/api/v1';
export const sql = (q: string) => execFileSync('psql', [DB, '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-c', `set client_min_messages = warning; ${q}`], { encoding: 'utf8' }).trim();
export const clearMail = () => fetch(`${MAIL}/messages`, { method: 'DELETE' });

export async function reset() {
  sql(`truncate public.families, public.channels, private.api_usage, private.rate_limits cascade; delete from auth.users;
    update private.settings set owner_email = 'owner@rill.test', open_signup = false`);
  execFileSync('psql', [DB, '-X', '-q', '-f', 'supabase/seed.sql']);
  await clearMail();
}

export async function code(email: string) {
  let found = '';
  await expect.poll(async () => {
    const list = await (await fetch(`${MAIL}/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json();
    if (!list.messages?.length) return '';
    const mail = await (await fetch(`${MAIL}/message/${list.messages[0].ID}`)).json();
    return (found = mail.Text.match(/\b\d{6}\b/)?.[0] ?? '');
  }).toMatch(/^\d{6}$/);
  return found;
}

export async function signIn(page: Page, email: string) {
  await clearMail(); // an earlier code would already be used up
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Email me a code' }).click();
  await page.getByLabel('Code from the email').fill(await code(email));
  await page.getByRole('button', { name: 'Sign in' }).click();
}
