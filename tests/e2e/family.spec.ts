import { expect, test } from '@playwright/test';
import { clearMail, code, reset, signIn, sql } from './helpers';

test.beforeAll(reset);

test('a family is created, joined by invite, and closed to everyone else', async ({ page, browser }) => {
  // Signed-out visitors only reach sign-in
  await page.goto('/settings');
  await expect(page).toHaveURL(/\/login$/);

  // A wrong code is explained and doesn't lose the email
  await page.getByLabel('Email').fill('owner@rill.test');
  await page.getByRole('button', { name: 'Email me a code' }).click();
  await page.getByLabel('Code from the email').fill('000000');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('That code is wrong or has expired')).toBeVisible();
  await page.getByLabel('Code from the email').fill(await code('owner@rill.test'));
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Owner sets up the family
  await expect(page).toHaveURL(/\/welcome$/);
  await page.getByLabel('Your name').fill('Owner');
  await page.getByLabel('Family name').fill('Test family');
  await page.getByRole('button', { name: 'Create family' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();

  // Starter topics open level by level; the seed channel is there
  await page.getByRole('link', { name: 'Library' }).click();
  await page.getByRole('link', { name: /^Tech/ }).click();
  await page.getByRole('link', { name: /^Artificial Intelligence/ }).click();
  await expect(page.getByRole('link', { name: /^RAG/ })).toBeVisible();
  await page.getByRole('link', { name: 'Channels' }).click();
  await expect(page.getByText('UCruPFdKtGG8Oz5dvha6WWgA')).toBeVisible();

  // Owner invites a member
  await page.goto('/settings');
  await page.getByLabel('Email of the person to invite').fill('member@rill.test');
  await page.getByRole('button', { name: 'Create invite link' }).click();
  const link = await page.locator('.link').innerText();

  // The link is useless to anyone else
  const strangerPage = await (await browser.newContext()).newPage();
  await strangerPage.goto(link);
  await signIn(strangerPage, 'stranger@rill.test');
  await strangerPage.getByLabel('Your name').fill('Stranger');
  await strangerPage.getByRole('button', { name: 'Join family' }).click();
  await expect(strangerPage.getByText('This invite doesn’t work for this account')).toBeVisible();
  await strangerPage.context().clearCookies({ name: 'invite' });
  await strangerPage.goto('/welcome');
  await strangerPage.getByLabel('Your name').fill('Stranger');
  await strangerPage.getByLabel('Family name').fill('Other family');
  await strangerPage.getByRole('button', { name: 'Create family' }).click();
  await expect(strangerPage.getByText('Rill is invite-only')).toBeVisible();

  // The invited member joins and sees the family, without admin controls
  const memberPage = await (await browser.newContext()).newPage();
  await memberPage.goto(link);
  await expect(memberPage).toHaveURL(/\/login$/);
  await signIn(memberPage, 'member@rill.test');
  await memberPage.getByLabel('Your name').fill('Member');
  await memberPage.getByRole('button', { name: 'Join family' }).click();
  await expect(memberPage.getByRole('heading', { name: 'Home' })).toBeVisible();
  await memberPage.goto('/settings');
  await expect(memberPage.getByText('Test family')).toBeVisible();
  await expect(memberPage.getByRole('button', { name: 'Create invite link' })).toHaveCount(0);

  // Promoting works, and the invite is no longer pending
  await page.goto('/settings');
  await expect(page.getByText('Waiting to join')).toHaveCount(0);
  await page.getByRole('button', { name: 'Make admin' }).click();
  await expect(page.getByRole('button', { name: 'Make member' })).toBeVisible();

  // Arabic flips the layout and follows the person to another device
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'الإعدادات' })).toBeVisible();
  await page.getByRole('button', { name: 'تسجيل الخروج' }).click();
  await expect(page).toHaveURL(/\/login$/);
  const secondDevice = await (await browser.newContext()).newPage();
  await secondDevice.goto('/login');
  await clearMail();
  await signIn(secondDevice, 'owner@rill.test');
  await expect(secondDevice.locator('html')).toHaveAttribute('dir', 'rtl');
});

for (const width of [360, 1300]) test(`nothing overflows sideways at ${width}px`, async ({ page }) => {
  sql(`delete from auth.users where email = 'wide@rill.test'`);
  sql(`insert into public.family_invites (family_id, email, token_hash) select id, 'wide@rill.test', sha256('${'w'.repeat(43)}') from public.families on conflict (token_hash) do update set accepted_at = null`);
  await clearMail();
  await page.setViewportSize({ width, height: 844 });
  await page.goto(`/invite/${'w'.repeat(43)}`);
  await signIn(page, 'wide@rill.test');
  await page.getByLabel('Your name').fill('A very long name that keeps going and going for a while');
  await page.getByRole('button', { name: 'Join family' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  for (const path of ['/', '/library', '/channels', '/channels/add', '/settings']) for (const lang of ['English', 'العربية']) {
    await page.goto('/settings');
    await page.getByRole('button', { name: lang }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang === 'English' ? 'en' : 'ar');
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} ${lang}`).toBeLessThanOrEqual(0);
  }
});
