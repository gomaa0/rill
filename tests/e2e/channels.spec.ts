import { expect, test } from '@playwright/test';
import { reset, signIn, sql } from './helpers';

const FAKE = 'http://127.0.0.1:4010/control';
const SEED = 'UCruPFdKtGG8Oz5dvha6WWgA';
const KITCHEN = `UC${'1'.padStart(22, '0')}`;
const sync = (secret = 'test-cron-secret') => fetch('http://localhost:3000/api/cron/sync', { headers: { authorization: `Bearer ${secret}` } });
const due = () => sql('update private.channel_sync set next_check_at = now()');

test.beforeAll(reset);

test('channels are added, checked for videos, and kept up to date', async ({ page }) => {
  await page.goto('/login');
  await signIn(page, 'owner@rill.test');
  await page.getByLabel('Your name').fill('Owner');
  await page.getByLabel('Family name').fill('Test family');
  await page.getByRole('button', { name: 'Create family' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();

  // Only the scheduler can start a sync
  expect((await sync('wrong')).status).toBe(401);
  expect(await (await sync()).json()).toEqual({ checked: 1, failed: 0, added: 3, quotaReached: false });
  await page.goto('/channels');
  await expect(page.getByText('Test Seed Channel')).toBeVisible();
  await expect(page.getByText('Newest video yesterday')).toBeVisible();

  // Text without links is explained; what was typed stays
  await page.getByRole('link', { name: 'Add channels' }).click();
  const box = page.getByLabel('Links or @handles');
  await box.fill('hello');
  await page.getByRole('button', { name: 'Add channels' }).click();
  await expect(page.getByText('No YouTube links or @handles found')).toBeVisible();
  await expect(box).toHaveValue('hello');

  // Mixed input: a video link, an Arabic handle, a broken channel, one already followed, one unknown, one unsupported
  await box.fill(`https://youtu.be/v1000000000\n@قناة\n@broken\n${SEED}\n@nobodyhere\nhttps://www.youtube.com/c/Old`);
  await page.getByRole('button', { name: 'Add channels' }).click();
  await expect(page.getByText('3 channels added')).toBeVisible();
  await expect(page.getByText('1 was already on your list')).toBeVisible();
  await expect(page.locator('ul.link li')).toHaveText(['https://www.youtube.com/c/Old', '@nobodyhere']);

  // The first videos arrive without waiting for the schedule; one broken channel doesn't stop the rest
  await expect.poll(() => sql(`select count(*) from videos where channel_id = '${KITCHEN}'`)).toBe('50');
  await expect.poll(() => sql('select count(*) from private.channel_sync where failures = 1')).toBe('1');
  await page.goto('/channels');
  await expect(page.getByText('The last check failed; Rill will try again')).toBeVisible();

  // Adding the same again changes nothing
  await page.goto('/channels/add');
  await box.fill('@testkitchen');
  await page.getByRole('button', { name: 'Add channels' }).click();
  await expect(page.getByText('No new channels added')).toBeVisible();

  // A new upload is picked up; nothing is stored twice
  const before = Number(sql('select count(*) from videos'));
  await fetch(`${FAKE}?publish=vnew0000001`);
  due();
  expect(await (await sync()).json()).toMatchObject({ failed: 1, quotaReached: false });
  expect(sql(`select title from videos where id = 'vnew0000001'`)).toBe('Test new upload');
  // The check after the first one also reaches back for older uploads only while catching up
  expect(Number(sql('select count(*) from videos'))).toBe(before + 1);

  // A video that YouTube no longer returns loses its details at the next refresh
  await fetch(`${FAKE}?remove=v0000000001`);
  sql(`update videos set fetched_at = now() - interval '26 days' where id in ('v0000000001', 'v0000000002')`);
  await sync();
  expect(sql(`select id, title = '', unavailable_at is not null from videos where id in ('v0000000001', 'v0000000002') order by id`)).toBe('v0000000001|t|t\nv0000000002|f|f');

  // Out of quota: YouTube's answer and our own ceiling both stop the run without blaming channels
  await fetch(`${FAKE}?quota=on`);
  sql('update private.channel_sync set failures = 0');
  due();
  expect(await (await sync()).json()).toMatchObject({ checked: 0, failed: 0, quotaReached: true });
  await page.goto('/channels/add');
  await box.fill('@another');
  await page.getByRole('button', { name: 'Add channels' }).click();
  await expect(page.getByText('Today’s YouTube allowance is used up')).toBeVisible();
  await fetch(`${FAKE}?quota=off`);
  sql(`update private.api_usage set used = 9999`);
  due();
  const { calls } = await (await fetch(FAKE)).json();
  expect(await (await sync()).json()).toMatchObject({ checked: 0, quotaReached: true });
  expect((await (await fetch(FAKE)).json()).calls).toBe(calls);
});

test('a file import can follow channels for the whole family', async ({ page }) => {
  sql('truncate private.api_usage; delete from channel_subscriptions');
  await page.goto('/login');
  await signIn(page, 'owner@rill.test');
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await page.goto('/channels/add');
  await page.getByLabel('Choose a file').setInputFiles({ name: 'subscriptions.csv', mimeType: 'text/csv',
    buffer: Buffer.from(`Channel Id,Channel Url,Channel Title\n${KITCHEN},http://www.youtube.com/channel/${KITCHEN},Test Kitchen\n`) });
  await page.getByLabel('The whole family').check();
  await page.getByRole('button', { name: 'Add channels' }).click();
  await expect(page.getByText('1 channel added')).toBeVisible();
  expect(sql('select channel_id, profile_id is null from channel_subscriptions')).toBe(`${KITCHEN}|t`);
});
